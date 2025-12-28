
"""
Reputation System
Bayesian update of household reputation based on forecast accuracy
"""

from typing import Dict, List

# Reputation update parameters
LEARNING_RATE = 0.1  # How fast reputation changes
MIN_REPUTATION = 0.1
MAX_REPUTATION = 0.99

def update_reputation(
    current_reputation: float,
    forecast_accuracy: float,
    weight: float = LEARNING_RATE
) -> float:
    """
    Update reputation using exponential moving average (Bayesian-like)
    
    Formula: new_rep = (1 - weight) * old_rep + weight * accuracy
    
    Args:
        current_reputation: Current reputation score (0-1)
        forecast_accuracy: How accurate the forecast was (0-1)
        weight: Learning rate (default 0.1)
    
    Returns:
        Updated reputation score
    """
    new_rep = (1 - weight) * current_reputation + weight * forecast_accuracy
    return round(max(MIN_REPUTATION, min(MAX_REPUTATION, new_rep)), 3)

def calculate_forecast_accuracy(
    predicted_kw: List[float],
    actual_kw: List[float]
) -> float:
    """
    Calculate how accurate a forecast was
    
    Args:
        predicted_kw: Forecasted values
        actual_kw: Actual measured values
    
    Returns:
        Accuracy score (0-1)
    """
    if len(predicted_kw) != len(actual_kw) or len(predicted_kw) == 0:
        return 0.5  # Neutral if no data
    
    total_error = 0.0
    for p, a in zip(predicted_kw, actual_kw):
        max_val = max(abs(p), abs(a), 0.1)
        error = abs(p - a) / max_val
        total_error += min(error, 1.0)
    
    avg_error = total_error / len(predicted_kw)
    accuracy = 1.0 - avg_error
    
    return round(max(0.0, min(1.0, accuracy)), 2)

def batch_update_reputations(
    households: List[Dict],
    forecasts: List[Dict],
    actuals: List[Dict]
) -> List[Dict]:
    """
    Update reputations for multiple households
    
    Args:
        households: List of household dicts with household_id, reputation
        forecasts: List of forecast dicts with household_id, forecast_kw
        actuals: List of actual dicts with household_id, actual_kw
    
    Returns:
        Updated households with new reputations
    """
    # Create lookup maps
    forecast_map = {f["household_id"]: f["forecast_kw"] for f in forecasts}
    actual_map = {a["household_id"]: a["actual_kw"] for a in actuals}
    
    updated = []
    for h in households:
        hid = h["household_id"]
        current_rep = h.get("reputation", 0.5)
        
        if hid in forecast_map and hid in actual_map:
            accuracy = calculate_forecast_accuracy(
                forecast_map[hid],
                actual_map[hid]
            )
            new_rep = update_reputation(current_rep, accuracy)
            
            updated.append({
                **h,
                "reputation": new_rep,
                "last_accuracy": accuracy,
                "reputation_change": round(new_rep - current_rep, 3),
            })
        else:
            updated.append(h)
    
    return updated

def get_reputation_tier(reputation: float) -> str:
    """Get human-readable reputation tier"""
    if reputation >= 0.9:
        return "excellent"
    elif reputation >= 0.8:
        return "good"
    elif reputation >= 0.7:
        return "fair"
    elif reputation >= 0.5:
        return "average"
    else:
        return "poor"

def get_leaderboard(households: List[Dict], limit: int = 5) -> List[Dict]:
    """
    Get reputation leaderboard
    
    Args:
        households: List of household dicts
        limit: Max entries to return
    
    Returns:
        Sorted list of top households by reputation
    """
    sorted_households = sorted(
        households,
        key=lambda x: x.get("reputation", 0),
        reverse=True
    )
    
    leaderboard = []
    for i, h in enumerate(sorted_households[:limit]):
        leaderboard.append({
            "rank": i + 1,
            "household_id": h["household_id"],
            "name": h.get("name", h["household_id"]),
            "reputation": h.get("reputation", 0),
            "tier": get_reputation_tier(h.get("reputation", 0)),
        })
    
    return leaderboard

if __name__ == "__main__":
    import json
    
    # Demo reputation update
    old_rep = 0.85
    accuracy = 0.92
    new_rep = update_reputation(old_rep, accuracy)
    print(f"Reputation: {old_rep} -> {new_rep} (accuracy: {accuracy})")
    
    # Demo leaderboard
    households = [
        {"household_id": "H1", "name": "Rajan Family", "reputation": 0.92},
        {"household_id": "H2", "name": "Kumar House", "reputation": 0.88},
        {"household_id": "H3", "name": "Muthu Residence", "reputation": 0.75},
    ]
    print("\nLeaderboard:")
    print(json.dumps(get_leaderboard(households), indent=2))
