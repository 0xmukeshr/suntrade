#!/bin/bash

# Cortensor Solar Trading Stack Launcher
# This script starts all services required for the hackathon demo.

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}Starting Cortensor Solar Trading Stack...${NC}"

# Function to kill processes on a port
kill_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null ; then
        echo "Cleaning up port $port..."
        lsof -ti :$port | xargs kill -9
    fi
}

echo "1. Cleaning up ports..."
kill_port 5010 # Router
kill_port 3000 # Receipts Service
kill_port 8000 # Solar Agent
kill_port 5173 # Dashboard

echo "2. Installing root dependencies..."
npm install

echo "3. Starting services..."

# Start Cortensor Router
echo -e "${GREEN}[Router]${NC} Launching on port 5010..."
(cd packages/inference-receipts && npm run router) &

# Start Inference Receipts Service
sleep 2
echo -e "${GREEN}[Receipts]${NC} Launching on port 3000..."
(cd packages/inference-receipts && npm run dev) &

# Start Solar Agent
sleep 2
echo -e "${GREEN}[Solar Agent]${NC} Launching on port 8000..."
(
    cd packages/solar-agent
    if [ ! -d ".venv" ]; then
        python3 -m venv .venv
        source .venv/bin/activate
        pip install -r requirements.txt
    else
        source .venv/bin/activate
    fi
    python main.py
) &

# Start Dashboard
sleep 2
echo -e "${GREEN}[Dashboard]${NC} Launching on port 5173..."
(cd packages/dashboard && npm run dev) &

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "🚀 All services launched!"
echo -e "🌐 Dashboard: http://localhost:5173"
echo -e "🌐 Agent API: http://localhost:8000/docs"
echo -e "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo "Press Ctrl+C to stop all services."

# Wait for all background processes to finish
trap "kill 0" EXIT
wait
