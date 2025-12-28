import torch
import torch.nn as nn
import numpy as np

class SolarLSTM(nn.Module):
    def __init__(self, input_size=5, hidden_size=64, num_layers=2, output_size=1):
        super(SolarLSTM, self).__init__()
        self.hidden_size = hidden_size
        self.num_layers = num_layers
        
        self.lstm = nn.LSTM(input_size, hidden_size, num_layers, batch_first=True)
        self.fc = nn.Linear(hidden_size, output_size)
    
    def forward(self, x):
        # Initialize hidden state with zeros
        h0 = torch.zeros(self.num_layers, x.size(0), self.hidden_size).to(x.device)
        c0 = torch.zeros(self.num_layers, x.size(0), self.hidden_size).to(x.device)
        
        # Forward propagate LSTM
        out, _ = self.lstm(x, (h0, c0))
        
        # Decode the hidden state of the last time step
        out = self.fc(out[:, -1, :])
        return out

def create_model():
    """Create and return an initialized LSTM model"""
    model = SolarLSTM()
    model.eval() # Set to evaluation mode for inference
    return model

def predict_solar_output(model, input_features):
    """
    Run inference on the LSTM model.
    input_features: list or numpy array of shape (seq_len, input_size) or (input_size,)
    """
    with torch.no_grad():
        if isinstance(input_features, list):
            input_features = np.array(input_features)
        
        input_tensor = torch.FloatTensor(input_features)
        
        # Add batch dimension if needed
        if input_tensor.dim() == 1:
            input_tensor = input_tensor.unsqueeze(0).unsqueeze(0) # (1, 1, input_size)
        elif input_tensor.dim() == 2:
             input_tensor = input_tensor.unsqueeze(0) # (1, seq_len, input_size)

        output = model(input_tensor)
        return output.item()

# Example usage/Test
if __name__ == "__main__":
    model = create_model()
    # Dummy input: [temperature, humidity, cloud_cover, hour_sin, hour_cos]
    dummy_input = [25.0, 0.6, 0.2, 0.5, 0.866] 
    prediction = predict_solar_output(model, dummy_input)
    print(f"Predicted Solar Output: {prediction:.2f} kW")
