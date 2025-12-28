import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';

interface ForecastChartProps {
  data: Array<{
    hour: number;
    production: number;
    consumption: number;
    net: number;
  }>;
}

export function ForecastChart({ data }: ForecastChartProps) {
  if (data.length === 0) {
    return (
      <div className="glass-card chart-section">
        <div className="section-header">
          <h2 className="section-title">📊 24-Hour Overview</h2>
        </div>
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
          Loading chart data...
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card chart-section fade-in">
      <div className="section-header">
        <h2 className="section-title">📊 24-Hour Overview</h2>
        <span className="section-badge">All Households</span>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorProduction" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#fbbf24" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorConsumption" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis 
              dataKey="hour" 
              stroke="#6b6b80"
              tickFormatter={(h) => `${h}:00`}
            />
            <YAxis 
              stroke="#6b6b80"
              tickFormatter={(v) => `${v} kW`}
            />
            <Tooltip 
              contentStyle={{ 
                background: 'rgba(30, 30, 50, 0.95)', 
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                color: '#fff'
              }}
              formatter={(value: number) => [`${value.toFixed(1)} kW`]}
            />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="production" 
              stroke="#fbbf24" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorProduction)"
              name="Total Production"
            />
            <Area 
              type="monotone" 
              dataKey="consumption" 
              stroke="#22d3ee" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorConsumption)" 
              name="Total Consumption"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
