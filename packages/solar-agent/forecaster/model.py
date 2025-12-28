"""
Solar Forecaster
Simplified forecasting model for solar production (heuristic-based for MVP)
For production: Replace with trained LSTM model
"""

import math
import random
from typing import Dict, List, Tuple
import numpy as np
from datetime import datetime

# Try importing the LSTM model
try:
    from .solar_lstm import create_model, predict_solar_output
    LSTM_MODEL = create_model()
    print("[Forecaster] LSTM Model loaded successfully")
except ImportError:
    print("[Forecaster] LSTM Model not found or torch missing. Using heuristics.")
    LSTM_MODEL = None
except Exception as e:
    print(f"[Forecaster] Error loading LSTM: {e}. Using heuristics.")
    LSTM_MODEL = None

class SolarForecaster:
    def __init__(self):
        self.accuracy_history = []

    def forecast(self, household_id: str, timestamp: datetime) -> float:
        """
        Generate a forecast for solar production.
        Now supports LSTM-based inference!
        """
        hour = timestamp.hour
        month = timestamp.month
        
        # LSTM Integration
        if LSTM_MODEL:
            try:
                # Prepare features for LSTM: [temp, humidity, clouds, sin_hour, cos_hour]
                # These would come from real weather API in prod, simulated here
                temp = 20 + 5 * math.sin((hour - 6) * math.pi / 12)
                humidity = 0.6
                clouds = 0.2
                sin_hour = math.sin(2 * math.pi * hour / 24)
                cos_hour = math.cos(2 * math.pi * hour / 24)
                
                prediction = predict_solar_output(LSTM_MODEL, [temp, humidity, clouds, sin_hour, cos_hour])
                
                # Scale output to household capacity (simulated)
                capacity = 5.0 # Average 5kW system
                # LSTM output is normalized 0-1 (assumed), scale to capacity
                # Also ensure non-negative and apply night mask
                prediction = max(0, prediction * capacity)
                
                if hour < 6 or hour > 19:
                    prediction = 0
                    
                # Add some random variance for realism
                prediction *= random.uniform(0.9, 1.1)
                
                return round(prediction, 2)
                
            except Exception as e:
                print(f"[Forecaster] LSTM inference failed: {e}. Fallback to heuristic.")
        
        # Heuristic Fallback (Original Logic)
        # Simple heuristic model properties
        # For now, this forecast method uses a simplified heuristic
        # The more complex forecast_next_2hours still exists for its specific purpose.
        
        # This is a simplified heuristic for a single point forecast
        # It doesn't use solar_capacity_kw directly from household_id here,
        # assuming a default capacity for the LSTM fallback.
        # In a real scenario, household_id would map to specific capacity.
        
        # Use a default capacity for the heuristic fallback if LSTM fails
        default_capacity = 5.0 
        weather_factor = 0.9 # Default weather factor for this heuristic
        
        pred = default_capacity * get_solar_curve(hour) * weather_factor
        pred *= random.uniform(0.9, 1.1) # Add noise
        
        return round(pred, 2)


def get_solar_curve(hour: int) -> float:
    """Bell curve for solar production (6 AM - 6 PM)"""
    if hour < 6 or hour >= 18:
        return 0.0
    normalized = (hour - 6) / 6
    if normalized <= 1:
        return math.sin(normalized * math.pi / 2)
    return math.sin((2 - normalized) * math.pi / 2)

def forecast_next_2hours(
    household_id: str,
    solar_capacity_kw: float,
    current_hour: int,
    weather_factor: float = 0.9
) -> Dict:
    """
    Forecast solar production for next 2 hours
    
    Args:
        household_id: Household identifier
        solar_capacity_kw: Max capacity of solar panels
        current_hour: Current hour (0-23)
        weather_factor: 0.0 (cloudy) to 1.0 (sunny)
    
    Returns:
        Forecast dict with kW predictions and confidence
    """
    hour1 = (current_hour + 1) % 24
    hour2 = (current_hour + 2) % 24
    
    # Base predictions from solar curve
    pred1 = solar_capacity_kw * get_solar_curve(hour1) * weather_factor
    pred2 = solar_capacity_kw * get_solar_curve(hour2) * weather_factor
    
    # Add realistic noise (±10%)
    pred1 *= random.uniform(0.9, 1.1)
    pred2 *= random.uniform(0.9, 1.1)
    
    # Confidence decreases with forecast horizon
    base_confidence = 0.85 + (weather_factor * 0.1)
    confidence = base_confidence * random.uniform(0.95, 1.0)
    
    return {
        "household_id": household_id,
        "forecast_kw": [round(pred1, 2), round(pred2, 2)],
        "confidence": round(confidence, 2),
        "current_hour": current_hour,
        "forecast_hours": [hour1, hour2],
    }

def forecast_all_households(
    households: List[Dict],
    current_hour: int,
    weather_factor: float = 0.9
) -> List[Dict]:
    """
    Generate forecasts for all households
    
    Args:
        households: List of household dicts with household_id and solar_capacity_kw
        current_hour: Current hour
        weather_factor: Weather multiplier
    
    Returns:
        List of forecast dicts
    """
    forecasts = []
    for h in households:
        forecast = forecast_next_2hours(
            household_id=h["household_id"],
            solar_capacity_kw=h.get("solar_capacity_kw", 5.0),
            current_hour=current_hour,
            weather_factor=weather_factor
        )
        forecasts.append(forecast)
    
    return forecasts

def evaluate_forecast_accuracy(
    forecast_kw: List[float],
    actual_kw: List[float]
) -> float:
    """
    Calculate forecast accuracy (0-1)
    Used for reputation updates
    """
    if len(forecast_kw) != len(actual_kw) or len(forecast_kw) == 0:
        return 0.0
    
    total_error = 0.0
    for f, a in zip(forecast_kw, actual_kw):
        max_val = max(abs(f), abs(a), 0.1)
        error = abs(f - a) / max_val
        total_error += min(error, 1.0)
    
    avg_error = total_error / len(forecast_kw)
    accuracy = 1.0 - avg_error
    
    return round(max(0.0, min(1.0, accuracy)), 2)

if __name__ == "__main__":
    import json
    
    # Demo forecast
    forecast = forecast_next_2hours(
        household_id="H1",
        solar_capacity_kw=5.0,
        current_hour=10,
        weather_factor=0.9
    )
    print("Forecast:", json.dumps(forecast, indent=2))
    
    # Test accuracy
    accuracy = evaluate_forecast_accuracy([5.2, 4.8], [5.0, 5.0])
    print(f"Accuracy: {accuracy}")
