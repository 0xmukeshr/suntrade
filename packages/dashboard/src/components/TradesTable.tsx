import { Trade } from '../types';

interface TradesTableProps {
  trades: Trade[];
  totalValue?: number;
  totalVolume?: number;
}

export function TradesTable({ trades, totalValue, totalVolume }: TradesTableProps) {
  if (trades.length === 0) {
    return (
      <div className="glass-card trades-section">
        <div className="section-header">
          <h2 className="section-title">Recent Trades</h2>
          <span className="section-badge">0 trades</span>
        </div>
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
          No trades yet. Execute a trading round to see trades.
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card trades-section fade-in">
      <div className="section-header">
        <h2 className="section-title">Recent Trades</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          {totalVolume !== undefined && (
            <span className="section-badge">
              {totalVolume.toFixed(1)} kW traded
            </span>
          )}
          {totalValue !== undefined && (
            <span className="section-badge">
              ₹{totalValue.toFixed(2)} total
            </span>
          )}
        </div>
      </div>
      
      <table className="trades-table">
        <thead>
          <tr>
            <th>Trade ID</th>
            <th>Supplier</th>
            <th></th>
            <th>Buyer</th>
            <th>Quantity</th>
            <th>Price</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {trades.slice(-10).reverse().map((trade) => (
            <tr key={trade.trade_id}>
              <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>
                {trade.trade_id}
              </td>
              <td>
                <div style={{ fontWeight: 500 }}>{trade.supplier_name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {trade.supplier_id}
                </div>
              </td>
              <td className="trade-arrow">→</td>
              <td>
                <div style={{ fontWeight: 500 }}>{trade.buyer_name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {trade.buyer_id}
                </div>
              </td>
              <td>{trade.quantity_kw.toFixed(2)} kW</td>
              <td className="trade-price">₹{trade.price_per_kwh.toFixed(2)}/kWh</td>
              <td style={{ fontWeight: 600 }}>₹{trade.total_value.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
