# Cortensor Solar Trading Agent 

A decentralized P2P solar energy trading platform validated by **Cortensor Inference Receipts**. This project demonstrates how edge-node solar forecasts can be cryptographically verified using a decentralized validator network to ensure grid integrity and fair trading.

## 📺 Demo Video
Watch the Cortensor Solar Trading Agent in action: [https://youtu.be/Y3SWlEv2iyA](https://youtu.be/Y3SWlEv2iyA)

---

## Quickstart

### Prerequisites
- Node.js v18+ 
- Python 3.10+
- `lsof` (for port cleanup scripts)

### Automated Setup & Run
For the fastest setup, use the provided automation script:
```bash
./scripts/start_all.sh
```
This script will install dependencies, kill any processes on conflicting ports, and launch the entire stack.

### Manual Setup
1. **Install Dependencies**
   ```bash
   # Root
   npm install
   # Solar Agent
   cd packages/solar-agent && python3 -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt
   ```

2. **Start Services (Sequential)**
   ```bash
   # 1. Start Cortensor Local Router (Port 5010)
   cd packages/inference-receipts && npm run router

   # 2. Start Inference Receipts Service (Port 3000)
   cd packages/inference-receipts && npm run dev

   # 3. Start Solar Trading Agent (Port 8000)
   cd packages/solar-agent && source .venv/bin/activate && python main.py

   # 4. Start Dashboard (Port 5173)
   cd packages/dashboard && npm run dev
   ```

### Simulation Scenarios
To visualize how the system handles different network conditions, use the following scripts:

- **Standard Run**: `./scripts/start_all.sh` (Traditional SDK-first validation)
- **Edge Fallback Demo**: `./scripts/simulate_fallback.sh` (Simulates a network failure to demonstrate local physics-based verification)

Open [http://localhost:5173](http://localhost:5173) in your browser after running either script.

---

##  Architecture

The system consists of three primary layers that ensure verifiable energy intelligence:

```mermaid
graph TD
    A[Smart Meter Simulator] -->|Raw Data| B[Solar Trading Agent]
    B -->|Forecast Req| C[Inference Receipts Service]
    C -->|Redundant Req| D[Cortensor Router]
    D -->|Inference| E[Validator Nodes]
    E -->|Signed Output| D
    D -->|Aggregated Proof| C
    C -->|Inference Receipt| B
    B -->|Validated Trade| F[P2P Energy Market]
    B -->|Live UI| G[React Dashboard]
```

### Core Components
- **[Solar Trading Agent](file:///home/aten/projects/hackathons/cortensor/packages/solar-agent)**: Python-based edge node. Uses LSTM models to forecast energy production and matches trades using a reputation-weighted greedy algorithm.
- **[Inference Receipts Service](file:///home/aten/projects/hackathons/cortensor/packages/inference-receipts)**: Node.js/TypeScript bridge that integrates with the **Cortensor SDK**. It calculates **Proof of Inference (PoI)** agreement scores and **Proof of Useful Work (PoUW)** trust scores.
- **[Dashboard](file:///home/aten/projects/hackathons/cortensor/packages/dashboard)**: Modern React/Tailwind UI showcasing live data flow and proof verification.

---

## Validation & Agent Logic

Detailed specifications for the network's validators and agents:

- **[Validator Specifications](file:///home/aten/projects/hackathons/cortensor/submission/validator_specs.md)**: Rubric prompts, embedding specs, and deterministic checks (Schema, Latency, Physical Bounds).
- **[Agent Specifications](file:///home/aten/projects/hackathons/cortensor/submission/agent_specs.md)**: Action list, tool integrations, and safety guardrails (Trust Score > 0.8).

---


*Built for the Cortensor Hackathon - Dec 2025.*
