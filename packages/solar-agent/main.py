"""
Solar Trading Agent - Main Server
FastAPI server exposing trading APIs for dashboard integration
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict
import datetime
import httpx

from simulator.smart_meter import (
    get_current_state, 
    simulate_day, 
    DEMO_HOUSEHOLDS,
    Household
)
from forecaster.model import forecast_next_2hours, forecast_all_households
from trading.matching import match_trades, trades_to_dict
from trading.oracle import calculate_market_price
from trading.reputation import (
    get_leaderboard, 
    update_reputation, 
    calculate_forecast_accuracy
)

app = FastAPI(
    title="Solar Trading Agent",
    description="P2P Solar Trading with Cortensor Inference Receipts",
    version="1.0.0"
)

# CORS for dashboard
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

import os

# Inference Receipts Service URL
RECEIPTS_URL = os.getenv("RECEIPTS_URL", "http://localhost:3000")

# In-memory state (reset on restart)
current_households = [
    {
        "household_id": h.household_id,
        "name": h.name,
        "solar_capacity_kw": h.solar_capacity_kw,
        "base_consumption_kw": h.base_consumption_kw,
        "reputation": h.reputation,
    }
    for h in DEMO_HOUSEHOLDS
]

trade_history: List[Dict] = []
forecast_history: List[Dict] = []

# --- API Models ---

class ForecastRequest(BaseModel):
    household_id: str
    current_hour: Optional[int] = None

class TradeRequest(BaseModel):
    hour: Optional[int] = None

class ReceiptResponse(BaseModel):
    success: bool
    receipt: Optional[Dict] = None
    error: Optional[str] = None

# --- API Endpoints ---

@app.get("/")
def root():
    return {
        "name": "Solar Trading Agent",
        "version": "1.0.0",
        "endpoints": {
            "GET /households": "Current household state",
            "GET /forecast/{household_id}": "Get forecast for household",
            "GET /forecasts": "Get all forecasts",
            "POST /trades": "Execute trading round",
            "GET /trades": "Get trade history",
            "GET /leaderboard": "Reputation leaderboard",
            "GET /market-price": "Current market price",
            "GET /simulate-day": "24-hour simulation data",
        }
    }

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "solar-trading-agent",
        "timestamp": datetime.datetime.now().isoformat(),
    }

@app.get("/households")
def get_households(hour: Optional[int] = None):
    """Get current state of all households"""
    state = get_current_state(hour=hour)
    
    # Merge with reputation data
    for h in state["households"]:
        for stored in current_households:
            if h["household_id"] == stored["household_id"]:
                h["reputation"] = stored["reputation"]
                break
    
    return state

@app.get("/forecast/{household_id}")
async def get_forecast(household_id: str, hour: Optional[int] = None, validate: bool = True):
    """Get solar forecast for a household, optionally validated via Receipts"""
    if hour is None:
        hour = datetime.datetime.now().hour
    
    # Find household
    household = next((h for h in current_households if h["household_id"] == household_id), None)
    if not household:
        raise HTTPException(status_code=404, detail=f"Household {household_id} not found")
    
    # Generate forecast
    forecast = forecast_next_2hours(
        household_id=household_id,
        solar_capacity_kw=household["solar_capacity_kw"],
        current_hour=hour
    )
    
    # Optionally validate via Inference Receipts
    if validate:
        try:
            receipt = await validate_forecast(forecast)
            forecast["receipt"] = receipt
            forecast["validated"] = True
            forecast["trust_score"] = receipt.get("trust", {}).get("pouw_score", 0) if receipt else 0
        except Exception as e:
            forecast["receipt"] = None
            forecast["validated"] = False
            forecast["validation_error"] = str(e)
    
    # Store in history
    forecast_history.append({
        **forecast,
        "timestamp": datetime.datetime.now().isoformat()
    })
    
    return forecast

@app.get("/forecasts")
async def get_all_forecasts(hour: Optional[int] = None, validate: bool = True):
    """Get forecasts for all households"""
    if hour is None:
        hour = datetime.datetime.now().hour
    
    forecasts = []
    for h in current_households:
        forecast = await get_forecast(h["household_id"], hour, validate)
        forecasts.append(forecast)
    
    return {
        "hour": hour,
        "forecasts": forecasts,
        "count": len(forecasts),
    }

@app.post("/trades")
def execute_trades(hour: Optional[int] = None):
    """Execute a trading round"""
    state = get_current_state(hour=hour)
    
    # Merge reputation
    for h in state["households"]:
        for stored in current_households:
            if h["household_id"] == stored["household_id"]:
                h["reputation"] = stored["reputation"]
                break
    
    # Get market price
    supply = sum(h["net_kw"] for h in state["households"] if h["net_kw"] > 0)
    demand = abs(sum(h["net_kw"] for h in state["households"] if h["net_kw"] < 0))
    market = calculate_market_price(supply, demand, hour)
    
    # Match trades
    trades = match_trades(state["households"], base_price=market["price_per_kwh"])
    trade_dicts = trades_to_dict(trades)
    
    # Store in history
    trade_history.extend(trade_dicts)
    
    return {
        "hour": hour or datetime.datetime.now().hour,
        "market_price": market,
        "trades": trade_dicts,
        "count": len(trade_dicts),
        "total_traded_kw": sum(t["quantity_kw"] for t in trade_dicts),
        "total_value_inr": sum(t["total_value"] for t in trade_dicts),
    }

@app.get("/trades")
def get_trades(limit: int = 20):
    """Get trade history"""
    return {
        "trades": trade_history[-limit:],
        "total_count": len(trade_history),
    }

@app.get("/leaderboard")
def get_reputation_leaderboard():
    """Get reputation leaderboard"""
    return {
        "leaderboard": get_leaderboard(current_households),
        "timestamp": datetime.datetime.now().isoformat(),
    }

@app.get("/market-price")
def get_market_price(hour: Optional[int] = None):
    """Get current market price"""
    state = get_current_state(hour=hour)
    supply = sum(h["net_kw"] for h in state["households"] if h["net_kw"] > 0)
    demand = abs(sum(h["net_kw"] for h in state["households"] if h["net_kw"] < 0))
    return calculate_market_price(supply, demand, hour)

@app.get("/simulate-day")
def simulate_full_day():
    """Get 24-hour simulation data"""
    households = [
        Household(h["household_id"], h["name"], h["solar_capacity_kw"], 
                  h["base_consumption_kw"], h["reputation"])
        for h in current_households
    ]
    daily_data = simulate_day(households)
    
    return {
        "hours": list(range(24)),
        "data": daily_data,
    }

# --- Helper Functions ---

async def validate_forecast(forecast: Dict) -> Optional[Dict]:
    """Submit forecast to Inference Receipts for validation"""
    prompt = f"Forecast solar production for {forecast['household_id']}, " \
             f"next 2 hours from hour {forecast['current_hour']}"
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                f"{RECEIPTS_URL}/validate",
                json={
                    "prompt": prompt,
                    "task_type": "solar_forecast",
                    "redundancy": 3
                }
            )
            
            if response.status_code == 200:
                data = response.json()
                return data.get("receipt")
            else:
                return None
    except Exception:
        # Receipts service may not be running
        return None

# --- Run Server ---

if __name__ == "__main__":
    import uvicorn
    print("""
    ⚡ Solar Trading Agent
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    🌐 Server:       http://localhost:8000
    📋 Docs:         http://localhost:8000/docs
    🏠 Households:   GET /households
    📊 Forecasts:    GET /forecasts
    💱 Trades:       POST /trades
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    """)
    uvicorn.run(app, host="0.0.0.0", port=8000)
