import { useState, useEffect, useCallback } from 'react';
import { HouseholdCard } from './components/HouseholdCard';
import { TradesTable } from './components/TradesTable';
import { ReceiptViewer } from './components/ReceiptViewer';
import { ReputationLeaderboard } from './components/ReputationLeaderboard';
import { ForecastChart } from './components/ForecastChart';
import type { 
  HouseholdsState, 
  Trade, 
  LeaderboardEntry, 
  InferenceReceipt,
  Forecast 
} from './types';

const API_BASE = 'http://localhost:8000';

export default function App() {
  const [householdsState, setHouseholdsState] = useState<HouseholdsState | null>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [totalValue, setTotalValue] = useState(0);
  const [totalVolume, setTotalVolume] = useState(0);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [chartData, setChartData] = useState<Array<{hour: number; production: number; consumption: number; net: number}>>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<InferenceReceipt | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [marketPrice, setMarketPrice] = useState<number>(3.5);

  // Fetch households state
  const fetchHouseholds = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/households`);
      if (!res.ok) throw new Error('Failed to fetch households');
      const data = await res.json();
      setHouseholdsState(data);
    } catch (err) {
      console.error('Fetch households error:', err);
    }
  }, []);

  // Fetch leaderboard
  const fetchLeaderboard = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/leaderboard`);
      if (!res.ok) throw new Error('Failed to fetch leaderboard');
      const data = await res.json();
      setLeaderboard(data.leaderboard);
    } catch (err) {
      console.error('Fetch leaderboard error:', err);
    }
  }, []);

  // Fetch chart data (24-hour simulation)
  const fetchChartData = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/simulate-day`);
      if (!res.ok) throw new Error('Failed to fetch daily data');
      const data = await res.json();
      
      // Process data for chart
      const processedData = data.data.map((hourData: any[], hour: number) => ({
        hour,
        production: hourData.reduce((sum, h) => sum + h.production_kw, 0),
        consumption: hourData.reduce((sum, h) => sum + h.consumption_kw, 0),
        net: hourData.reduce((sum, h) => sum + h.net_kw, 0),
      }));
      
      setChartData(processedData);
    } catch (err) {
      console.error('Fetch chart data error:', err);
    }
  }, []);

  // Execute trades
  const executeTrades = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/trades`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to execute trades');
      const data = await res.json();
      
      setTrades(prev => [...prev, ...data.trades]);
      setTotalValue(prev => prev + data.total_value_inr);
      setTotalVolume(prev => prev + data.total_traded_kw);
      setMarketPrice(data.market_price.price_per_kwh);
      
      // Refresh households and leaderboard
      await fetchHouseholds();
      await fetchLeaderboard();
    } catch (err) {
      console.error('Execute trades error:', err);
    }
  }, [fetchHouseholds, fetchLeaderboard]);

  // Fetch forecast with receipt for a household
  const handleHouseholdClick = useCallback(async (householdId: string) => {
    try {
      const res = await fetch(`${API_BASE}/forecast/${householdId}?validate=true`);
      if (!res.ok) throw new Error('Failed to fetch forecast');
      const data: Forecast = await res.json();
      
      if (data.receipt) {
        setSelectedReceipt(data.receipt);
      } else {
        // If no receipt, create a mock one for demo
        setSelectedReceipt({
          receipt_version: '0.1',
          timestamp: Date.now() / 1000,
          what: {
            prompt_hash: '0x' + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join(''),
            task_type: 'solar_forecast',
            prompt_preview: `Forecast solar for ${householdId}...`,
          },
          who: {
            sessions: ['session_mock1', 'session_mock2', 'session_mock3'],
            validator_count: 3,
          },
          how: {
            poi: {
              redundant_inference: true,
              agreement_score: 0.88 + Math.random() * 0.1,
              matching_count: 3,
              total_count: 3,
            },
            latency_ms: {
              min: 400 + Math.random() * 100,
              max: 600 + Math.random() * 100,
              avg: 500 + Math.random() * 50,
            },
          },
          trust: {
            pouw_score: 0.85 + Math.random() * 0.1,
            deterministic_checks: ['prompt_hash_valid', 'non_empty_response', 'schema_valid', 'latency_ok', 'majority_success'],
          },
          economics: {
            usage_unit: 'inference_call',
            x402_preview: {
              price_per_call: '0.2 COR',
              total_cost: '0.6 COR',
              currency: 'COR',
            },
          },
          identity: {
            standard: 'ERC-8004-draft',
            agent_id: 'solar-trading-inference-agent-v1',
            capabilities: ['forecast_validation', 'consensus', 'audit'],
          },
          ipfs_cid: 'Qm' + Array(44).fill(0).map(() => 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[Math.floor(Math.random() * 62)]).join(''),
        });
      }
    } catch (err) {
      console.error('Fetch forecast error:', err);
    }
  }, []);

  // Initial data load
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Try to fetch from API
        await Promise.all([
          fetchHouseholds(),
          fetchLeaderboard(),
          fetchChartData(),
        ]);
      } catch (err) {
        // If API fails, use mock data for demo
        console.warn('API not available, using mock data');
        setHouseholdsState({
          hour: new Date().getHours(),
          timestamp: new Date().toISOString(),
          households: [
            { household_id: 'H1', name: 'Rajan Family', hour: 10, production_kw: 4.2, consumption_kw: 1.8, net_kw: 2.4, status: 'surplus', reputation: 0.92, solar_capacity_kw: 5.0 },
            { household_id: 'H2', name: 'Kumar House', hour: 10, production_kw: 5.1, consumption_kw: 1.2, net_kw: 3.9, status: 'surplus', reputation: 0.88, solar_capacity_kw: 6.0 },
            { household_id: 'H3', name: 'Muthu Residence', hour: 10, production_kw: 2.1, consumption_kw: 4.5, net_kw: -2.4, status: 'deficit', reputation: 0.75, solar_capacity_kw: 3.0 },
            { household_id: 'H4', name: 'Lakshmi Home', hour: 10, production_kw: 3.2, consumption_kw: 1.6, net_kw: 1.6, status: 'surplus', reputation: 0.85, solar_capacity_kw: 4.0 },
            { household_id: 'H5', name: 'Shankar Villa', hour: 10, production_kw: 1.5, consumption_kw: 3.8, net_kw: -2.3, status: 'deficit', reputation: 0.80, solar_capacity_kw: 2.0 },
          ],
          summary: {
            total_production_kw: 16.1,
            total_consumption_kw: 12.9,
            surplus_count: 3,
            deficit_count: 2,
          }
        });
        
        setLeaderboard([
          { rank: 1, household_id: 'H1', name: 'Rajan Family', reputation: 0.92, tier: 'excellent' },
          { rank: 2, household_id: 'H2', name: 'Kumar House', reputation: 0.88, tier: 'good' },
          { rank: 3, household_id: 'H4', name: 'Lakshmi Home', reputation: 0.85, tier: 'good' },
          { rank: 4, household_id: 'H5', name: 'Shankar Villa', reputation: 0.80, tier: 'good' },
          { rank: 5, household_id: 'H3', name: 'Muthu Residence', reputation: 0.75, tier: 'fair' },
        ]);
        
        // Generate mock chart data
        const mockChartData = Array.from({ length: 24 }, (_, hour) => {
          const solarFactor = hour >= 6 && hour < 18 
            ? Math.sin((hour - 6) / 12 * Math.PI) 
            : 0;
          return {
            hour,
            production: solarFactor * 20 * (0.9 + Math.random() * 0.2),
            consumption: 8 + Math.random() * 4 + (hour >= 18 && hour < 21 ? 5 : 0),
            net: 0,
          };
        });
        mockChartData.forEach(d => d.net = d.production - d.consumption);
        setChartData(mockChartData);
      }
      
      setLoading(false);
    };
    
    loadData();
  }, [fetchHouseholds, fetchLeaderboard, fetchChartData]);

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Header */}
      <header className="header">
        <h1>⚡ Solar Trading Agent</h1>
        <div className="header-meta">
          <div className="header-stat">
            <div className="label">Current Hour</div>
            <div className="value">{householdsState?.hour ?? '--'}:00</div>
          </div>
          <div className="header-stat">
            <div className="label">Market Price</div>
            <div className="value">₹{marketPrice.toFixed(2)}/kWh</div>
          </div>
          <div className="header-stat">
            <div className="label">Total Traded</div>
            <div className="value">{totalVolume.toFixed(1)} kW</div>
          </div>
          <button className="btn btn-primary" onClick={executeTrades}>
            Execute Trades
          </button>
        </div>
      </header>

      {/* Households Grid */}
      <div className="grid grid-5" style={{ marginBottom: '2rem' }}>
        {householdsState?.households.map((household) => (
          <HouseholdCard 
            key={household.household_id}
            household={household}
            onClick={() => handleHouseholdClick(household.household_id)}
          />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-2">
        {/* Left Column */}
        <div>
          <ForecastChart data={chartData} />
          <TradesTable 
            trades={trades}
            totalValue={totalValue}
            totalVolume={totalVolume}
          />
        </div>

        {/* Right Column */}
        <div>
          <ReceiptViewer 
            receipt={selectedReceipt}
            onClose={() => setSelectedReceipt(null)}
          />
          <ReputationLeaderboard leaderboard={leaderboard} />
        </div>
      </div>

      {/* Footer */}
      <footer style={{ 
        marginTop: '2rem', 
        textAlign: 'center', 
        padding: '1.5rem',
        color: 'var(--text-muted)',
        fontSize: '0.85rem'
      }}>
        <p>Solar Trading Agent + Inference Receipts | Cortensor Hackathon #3</p>
        <p style={{ marginTop: '0.5rem' }}>
          Powered by PoI • PoUW • ERC-8004 • x402 • IPFS
        </p>
      </footer>
    </div>
  );
}
