"""
Trading Matching Algorithm
Matches surplus households with deficit households
"""

from typing import List, Dict, Optional
from dataclasses import dataclass
import datetime

@dataclass
class Trade:
    """Represents a P2P energy trade"""
    trade_id: str
    supplier_id: str
    supplier_name: str
    buyer_id: str
    buyer_name: str
    quantity_kw: float
    price_per_kwh: float
    total_value: float
    timestamp: str
    receipt_cid: Optional[str] = None

def match_trades(
    households: List[Dict],
    base_price: float = 3.5,
    min_trade_kw: float = 0.1
) -> List[Trade]:
    """
    Match surplus households with deficit households
    
    Algorithm: Greedy matching by reputation
    - Sort surplus by reputation (high first)
    - Sort deficit by reputation (high first)
    - Match until surplus exhausted or deficit filled
    
    Args:
        households: List of household dicts with net_kw, reputation, etc.
        base_price: Base price per kWh in ₹
        min_trade_kw: Minimum trade quantity
    
    Returns:
        List of Trade objects
    """
    # Separate surplus and deficit
    surplus = [h for h in households if h.get("net_kw", 0) > min_trade_kw]
    deficit = [h for h in households if h.get("net_kw", 0) < -min_trade_kw]
    
    # Sort by reputation (higher reputation gets priority)
    surplus.sort(key=lambda x: x.get("reputation", 0), reverse=True)
    deficit.sort(key=lambda x: x.get("reputation", 0), reverse=True)
    
    trades = []
    trade_counter = 1
    timestamp = datetime.datetime.now().isoformat()
    
    for supplier in surplus:
        available = supplier["net_kw"]
        
        for buyer in deficit:
            needed = abs(buyer["net_kw"])
            
            if available <= min_trade_kw or needed <= min_trade_kw:
                continue
            
            # Calculate trade quantity
            quantity = min(available, needed)
            
            # Calculate price (reputation affects price slightly)
            price = calculate_price(
                base_price=base_price,
                supplier_rep=supplier.get("reputation", 0.5),
                supply_ratio=sum(h["net_kw"] for h in surplus if h["net_kw"] > 0) / 
                            max(1, abs(sum(h["net_kw"] for h in deficit if h["net_kw"] < 0)))
            )
            
            trade = Trade(
                trade_id=f"T{trade_counter:04d}",
                supplier_id=supplier["household_id"],
                supplier_name=supplier.get("name", supplier["household_id"]),
                buyer_id=buyer["household_id"],
                buyer_name=buyer.get("name", buyer["household_id"]),
                quantity_kw=round(quantity, 2),
                price_per_kwh=round(price, 2),
                total_value=round(quantity * price, 2),
                timestamp=timestamp,
            )
            trades.append(trade)
            trade_counter += 1
            
            # Update remaining capacity
            available -= quantity
            buyer["net_kw"] += quantity  # Reduce deficit
            supplier["net_kw"] = available
            
            if available <= min_trade_kw:
                break
    
    return trades

def calculate_price(
    base_price: float,
    supplier_rep: float,
    supply_ratio: float
) -> float:
    """
    Calculate dynamic price based on supply/demand
    
    Formula: base_price + imbalance_factor + reputation_bonus
    
    Args:
        base_price: Base ₹/kWh (default 3.5)
        supplier_rep: Supplier reputation (0-1)
        supply_ratio: Total supply / total demand
    """
    # Imbalance factor: high demand = higher price
    if supply_ratio < 0.5:
        imbalance = 1.5  # Shortage
    elif supply_ratio > 2.0:
        imbalance = -1.0  # Surplus
    else:
        imbalance = (1.0 - supply_ratio) * 0.5
    
    # Reputation bonus (high rep suppliers get slightly higher price)
    rep_bonus = (supplier_rep - 0.5) * 0.3
    
    price = base_price + imbalance + rep_bonus
    
    # Clamp to bounds
    return max(2.5, min(6.0, price))

def trades_to_dict(trades: List[Trade]) -> List[Dict]:
    """Convert Trade objects to JSON-serializable dicts"""
    return [
        {
            "trade_id": t.trade_id,
            "supplier_id": t.supplier_id,
            "supplier_name": t.supplier_name,
            "buyer_id": t.buyer_id,
            "buyer_name": t.buyer_name,
            "quantity_kw": t.quantity_kw,
            "price_per_kwh": t.price_per_kwh,
            "total_value": t.total_value,
            "timestamp": t.timestamp,
            "receipt_cid": t.receipt_cid,
        }
        for t in trades
    ]

if __name__ == "__main__":
    import json
    
    # Demo matching
    households = [
        {"household_id": "H1", "name": "Rajan Family", "net_kw": 3.0, "reputation": 0.92},
        {"household_id": "H2", "name": "Kumar House", "net_kw": 4.5, "reputation": 0.88},
        {"household_id": "H3", "name": "Muthu Residence", "net_kw": -2.0, "reputation": 0.75},
        {"household_id": "H4", "name": "Lakshmi Home", "net_kw": 2.0, "reputation": 0.85},
        {"household_id": "H5", "name": "Shankar Villa", "net_kw": -2.0, "reputation": 0.80},
    ]
    
    trades = match_trades(households)
    print(json.dumps(trades_to_dict(trades), indent=2))
