"""
Smart Meter Simulator
Generates realistic household solar/consumption data for 5 households
"""

import math
from dataclasses import dataclass, field
from typing import List, Dict
import random

@dataclass
class Household:
    """Represents a household with solar panels"""
    household_id: str
    name: str
    solar_capacity_kw: float  # Max solar panel capacity
    base_consumption_kw: float  # Average consumption
    reputation: float = 0.85  # 0-1 reputation score
    
    # Current state
    current_production: float = 0.0
    current_consumption: float = 0.0
    
    @property
    def net_production(self) -> float:
        """Positive = surplus, Negative = deficit"""
        return self.current_production - self.current_consumption
    
    @property
    def status(self) -> str:
        if self.net_production > 0.1:
            return "surplus"
        elif self.net_production < -0.1:
            return "deficit"
        return "balanced"

# Pre-configured households for demo
DEMO_HOUSEHOLDS = [
    Household("H1", "Rajan Family", solar_capacity_kw=5.0, base_consumption_kw=2.0, reputation=0.92),
    Household("H2", "Kumar House", solar_capacity_kw=6.0, base_consumption_kw=1.5, reputation=0.88),
    Household("H3", "Muthu Residence", solar_capacity_kw=3.0, base_consumption_kw=5.0, reputation=0.75),
    Household("H4", "Lakshmi Home", solar_capacity_kw=4.0, base_consumption_kw=2.0, reputation=0.85),
    Household("H5", "Shankar Villa", solar_capacity_kw=2.0, base_consumption_kw=4.0, reputation=0.80),
]

def get_solar_factor(hour: int) -> float:
    """
    Get solar production factor based on time of day
    Follows realistic Tamil Nadu solar curve:
    - Sunrise: 6 AM
    - Peak: 12 PM (noon)
    - Sunset: 6 PM
    """
    if hour < 6 or hour >= 18:
        return 0.0  # No sun
    
    # Bell curve centered at noon
    # Peak at hour 12, zero at 6 and 18
    normalized_hour = (hour - 6) / 6  # 0 at 6 AM, 1 at noon, 2 at 6 PM
    if normalized_hour <= 1:
        # Morning: ramp up
        return math.sin(normalized_hour * math.pi / 2)
    else:
        # Afternoon: ramp down
        return math.sin((2 - normalized_hour) * math.pi / 2)

def get_consumption_factor(hour: int) -> float:
    """
    Get consumption factor based on time of day
    - Low: Night (0.3)
    - Medium: Work hours (0.6)
    - High: Morning (8-9 AM) and Evening (6-9 PM) peaks (1.2)
    """
    if hour < 6:
        return 0.3  # Night
    elif hour < 8:
        return 0.6  # Early morning
    elif hour < 10:
        return 1.2  # Morning peak (AC, cooking)
    elif hour < 17:
        return 0.5  # Work hours (people out)
    elif hour < 21:
        return 1.3  # Evening peak
    else:
        return 0.4  # Late night

def simulate_hour(households: List[Household], hour: int, weather_factor: float = 1.0) -> List[Dict]:
    """
    Simulate one hour of production/consumption for all households
    
    Args:
        households: List of Household objects
        hour: Hour of day (0-23)
        weather_factor: 0.0 (cloudy) to 1.0 (sunny)
    
    Returns:
        List of household data dicts
    """
    solar_factor = get_solar_factor(hour)
    consumption_factor = get_consumption_factor(hour)
    
    results = []
    for h in households:
        # Solar production with noise and weather
        noise = random.uniform(0.9, 1.1)
        h.current_production = h.solar_capacity_kw * solar_factor * weather_factor * noise
        
        # Consumption with noise
        consumption_noise = random.uniform(0.85, 1.15)
        h.current_consumption = h.base_consumption_kw * consumption_factor * consumption_noise
        
        results.append({
            "household_id": h.household_id,
            "name": h.name,
            "hour": hour,
            "production_kw": round(h.current_production, 2),
            "consumption_kw": round(h.current_consumption, 2),
            "net_kw": round(h.net_production, 2),
            "status": h.status,
            "reputation": h.reputation,
            "solar_capacity_kw": h.solar_capacity_kw,
        })
    
    return results

def simulate_day(households: List[Household] = None) -> List[List[Dict]]:
    """
    Simulate 24 hours of data for all households
    
    Returns:
        List of hourly data (24 entries, each containing all households)
    """
    if households is None:
        households = [Household(h.household_id, h.name, h.solar_capacity_kw, h.base_consumption_kw, h.reputation) 
                      for h in DEMO_HOUSEHOLDS]
    
    # Random weather variation through the day
    weather_base = random.uniform(0.7, 1.0)
    
    daily_data = []
    for hour in range(24):
        # Weather varies slightly hour to hour
        weather_factor = weather_base * random.uniform(0.9, 1.1)
        weather_factor = max(0.3, min(1.0, weather_factor))
        
        hourly_data = simulate_hour(households, hour, weather_factor)
        daily_data.append(hourly_data)
    
    return daily_data

def get_current_state(hour: int = None) -> Dict:
    """Get current state of all households"""
    import datetime
    
    if hour is None:
        hour = datetime.datetime.now().hour
    
    households = [Household(h.household_id, h.name, h.solar_capacity_kw, h.base_consumption_kw, h.reputation) 
                  for h in DEMO_HOUSEHOLDS]
    
    current = simulate_hour(households, hour)
    
    return {
        "hour": hour,
        "timestamp": datetime.datetime.now().isoformat(),
        "households": current,
        "summary": {
            "total_production_kw": round(sum(h["production_kw"] for h in current), 2),
            "total_consumption_kw": round(sum(h["consumption_kw"] for h in current), 2),
            "surplus_count": sum(1 for h in current if h["status"] == "surplus"),
            "deficit_count": sum(1 for h in current if h["status"] == "deficit"),
        }
    }

if __name__ == "__main__":
    # Demo: Print current state
    import json
    state = get_current_state(hour=10)  # 10 AM
    print(json.dumps(state, indent=2))
