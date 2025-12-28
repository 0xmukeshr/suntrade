import { InferenceReceipt } from '../types';

interface ReceiptViewerProps {
  receipt: InferenceReceipt | null;
  onClose?: () => void;
}

export function ReceiptViewer({ receipt, onClose }: ReceiptViewerProps) {
  if (!receipt) {
    return (
      <div className="glass-card receipt-viewer">
        <div className="receipt-header">
          <h2 className="receipt-title">🧾 Inference Receipt</h2>
        </div>
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
          Click on a household to view its validation receipt
        </div>
      </div>
    );
  }

  const checksPassedCount = receipt.trust.deterministic_checks.length;
  const agreementPercent = (receipt.how.poi.agreement_score * 100).toFixed(0);
  const trustPercent = (receipt.trust.pouw_score * 100).toFixed(0);

  return (
    <div className="glass-card receipt-card receipt-viewer fade-in">
      <div className="receipt-header">
        <div>
          <h2 className="receipt-title">🧾 Inference Receipt</h2>
          <span className="receipt-version">v{receipt.receipt_version}</span>
        </div>
        {onClose && (
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        )}
      </div>

      <div className="receipt-metrics">
        <div className="receipt-metric">
          <div className="receipt-metric-value">{agreementPercent}%</div>
          <div className="receipt-metric-label">PoI Agreement</div>
        </div>
        <div className="receipt-metric">
          <div className="receipt-metric-value">{trustPercent}%</div>
          <div className="receipt-metric-label">PoUW Trust</div>
        </div>
        <div className="receipt-metric">
          <div className="receipt-metric-value">{receipt.who.validator_count}</div>
          <div className="receipt-metric-label">Validators</div>
        </div>
        <div className="receipt-metric">
          <div className="receipt-metric-value">{receipt.economics.x402_preview.total_cost}</div>
          <div className="receipt-metric-label">Total Cost</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            PROMPT HASH
          </div>
          <code style={{ 
            fontSize: '0.7rem', 
            wordBreak: 'break-all',
            color: 'var(--accent-energy)'
          }}>
            {receipt.what.prompt_hash}
          </code>
        </div>
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            IPFS CID
          </div>
          <code style={{ 
            fontSize: '0.7rem', 
            wordBreak: 'break-all',
            color: 'var(--accent-purple)'
          }}>
            {receipt.ipfs_cid || 'Pending...'}
          </code>
        </div>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
          DETERMINISTIC CHECKS ({checksPassedCount} passed)
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {receipt.trust.deterministic_checks.map((check) => (
            <span 
              key={check}
              style={{
                padding: '0.25rem 0.5rem',
                background: 'rgba(16, 185, 129, 0.15)',
                color: 'var(--accent-success)',
                borderRadius: '4px',
                fontSize: '0.7rem',
                fontWeight: 500
              }}
            >
              ✓ {check}
            </span>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
          IDENTITY (ERC-8004)
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span style={{
            padding: '0.25rem 0.5rem',
            background: 'rgba(168, 85, 247, 0.15)',
            color: 'var(--accent-purple)',
            borderRadius: '4px',
            fontSize: '0.7rem',
          }}>
            {receipt.identity.agent_id}
          </span>
          <span style={{
            padding: '0.25rem 0.5rem',
            background: 'var(--bg-glass)',
            color: 'var(--text-secondary)',
            borderRadius: '4px',
            fontSize: '0.7rem',
          }}>
            {receipt.identity.standard}
          </span>
        </div>
      </div>

      <div className="receipt-json">
        <pre>{JSON.stringify(receipt, null, 2)}</pre>
      </div>
    </div>
  );
}
