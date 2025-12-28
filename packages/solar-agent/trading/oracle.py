"""
Pricing Oracle
Dynamic pricing based on supply/demand balance
"""

from typing import Dict, List
import datetime

# Price bounds (in ₹ per kWh)
MIN_PRICE = 2.5
MAX_PRICE = 6.0
BASE_PRICE = 3.5

# Peak hours (evening 6-9 PM)
PEAK_HOURS = [18, 19, 20, 21]

def calculate_market_price(
    total_supply_kw: float,
    total_demand_kw: float,
    hour: int = None
) -> Dict:
    """
    Calculate market clearing price
    
    Formula: base_price + imbalance_factor + time_factor
    
    Args:
        total_supply_kw: Total surplus available
        total_demand_kw: Total deficit needed
        hour: Current hour (0-23)
    
    Returns:
        Price dict with components breakdown
    """
    if hour is None:
        hour = datetime.datetime.now().hour
    
    # Imbalance factor: shortage = higher price, surplus = lower price
    if total_demand_kw > 0:
        supply_ratio = total_supply_kw / total_demand_kw
    else:
        supply_ratio = 2.0  # No demand = surplus
    
    if supply_ratio < 0.5:
        imbalance_factor = 1.5  # Severe shortage
    elif supply_ratio < 0.8:
        imbalance_factor = 0.8  # Moderate shortage
    elif supply_ratio < 1.2:
        imbalance_factor = 0.0  # Balanced
    elif supply_ratio < 2.0:
        imbalance_factor = -0.5  # Moderate surplus
    else:
        imbalance_factor = -1.0  # Large surplus
    
    # Time factor: peak hours = higher price
    if hour in PEAK_HOURS:
        time_factor = 0.5
    elif 6 <= hour < 18:
        time_factor = 0.0  # Daytime normal
    else:
        time_factor = -0.3  # Night discount
    
    # Calculate final price
    price = BASE_PRICE + imbalance_factor + time_factor
    price = max(MIN_PRICE, min(MAX_PRICE, price))
    
    return {
        "price_per_kwh": round(price, 2),
        "currency": "INR",
        "components": {
            "base_price": BASE_PRICE,
            "imbalance_factor": round(imbalance_factor, 2),
            "time_factor": round(time_factor, 2),
        },
        "market_state": {
            "supply_kw": round(total_supply_kw, 2),
            "demand_kw": round(total_demand_kw, 2),
            "supply_ratio": round(supply_ratio, 2),
            "is_peak_hour": hour in PEAK_HOURS,
        },
        "timestamp": datetime.datetime.now().isoformat(),
    }

def get_reputation_premium(reputation: float) -> float:
    """
    Calculate price premium/discount based on reputation
    
    High reputation suppliers get better rates
    Args:
        reputation: Score 0-1
    
    Returns:
        Price adjustment in ₹/kWh (-0.3 to +0.3)
    """
    # Center at 0.5 reputation
    premium = (reputation - 0.5) * 0.6
    return round(max(-0.3, min(0.3, premium)), 2)

if __name__ == "__main__":
    import json
    
    # Demo pricing
    price = calculate_market_price(
        total_supply_kw=10.0,
        total_demand_kw=8.0,
        hour=10
    )
    print(json.dumps(price, indent=2))
    
    # Test reputation premium
    print(f"High rep premium: {get_reputation_premium(0.95)}")
    print(f"Low rep discount: {get_reputation_premium(0.6)}")
