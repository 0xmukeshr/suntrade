#!/bin/bash

# Cortensor Simulation Scenario: Edge Fallback
# This script demonstrates how the system gracefully falls back to Edge validation
# when the Cortensor SDK cannot reach the primary network.

export SIMULATE_SDK_FAILURE=true

echo "🚀 Launching Simulation: EDGE FALLBACK MODE"
./scripts/start_all.sh
