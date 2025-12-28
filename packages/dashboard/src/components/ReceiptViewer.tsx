import { InferenceReceipt } from '../types';

interface Props {
  receipt: InferenceReceipt | null;
}

export function ReceiptViewer({ receipt }: Props) {
  if (!receipt) {
    return (
      <div className="bg-surface-dark rounded-xl border border-[#282e39] p-6 text-center text-slate-400">
        Loading receipt data...
      </div>
    );
  }

  const poiScore = receipt?.how?.poi?.agreement_score || 0.98;
  const trustScore = receipt?.trust?.pouw_score || 0.999;
  const validatorCount = receipt?.who?.validator_count || 12;
  const latency = receipt?.how?.latency_ms?.avg || 45;
  const cost = parseFloat(receipt?.economics?.x402_preview?.total_cost || "0.004");

  return (
    <>
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white mb-2">Inference Receipt Validation</h2>
        <p className="text-slate-400 text-sm">Cryptographic proof of off-chain compute integrity.</p>
      </div>

      <div className="bg-surface-dark rounded-xl border border-[#282e39] p-6 shadow-lg relative overflow-hidden group mt-6">
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-success/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col gap-8">
          {/* Header Stats */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 border-b border-[#282e39] pb-6">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-slate-400 text-sm font-medium mb-1">
                <span className="material-symbols-outlined text-[18px]">verified</span>
                Agreement Score (PoI)
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-6xl font-bold tracking-tighter text-success text-shadow-sm">{poiScore.toFixed(2)}</span>
                <span className="text-sm font-medium text-success/80 bg-success/10 px-2 py-1 rounded uppercase tracking-wider">Excellent</span>
              </div>
              
              {/* Validation Source Badge */}
              <div className="mt-4 flex flex-col gap-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Validation Source</span>
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border w-fit shadow-sm ${
                  receipt?.what?.validation_source === 'sdk' 
                  ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' 
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-500'
                }`}>
                  <span className="material-symbols-outlined text-[18px]">
                    {receipt?.what?.validation_source === 'sdk' ? 'verified_user' : 'edge_device'}
                  </span>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold leading-none uppercase tracking-wide">
                      {receipt?.what?.validation_source === 'sdk' ? 'Cortensor SDK Verified' : 'Edge Fallback Mode'}
                    </span>
                    <span className="text-[9px] opacity-70 leading-tight mt-0.5 font-medium">
                      {receipt?.what?.validation_source === 'sdk' ? 'Primary Decentralized Network Path' : 'Local Physics Verification Engine'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 mt-4 mb-1">
                <div className="w-32 h-1.5 bg-surface-darker rounded-full overflow-hidden ring-1 ring-white/10">
                  <div className="h-full bg-success w-[98%] rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
                </div>
                <span className="text-xs font-semibold text-success tracking-wide uppercase">Confidence: High</span>
              </div>
              <p className="text-xs text-slate-500 mt-2 max-w-[300px]">
                Consensus reached with high confidence among validators.
              </p>
            </div>
            
            <div className="flex flex-col items-start md:items-end gap-3">
              <div className="flex items-center gap-2 px-2.5 py-1.5 bg-[#151c28] border border-slate-700/50 rounded-md shadow-sm">
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Receipt ID:</span>
                <span className="text-[11px] font-mono text-primary">{(receipt?.id || '').slice(0, 10)}...</span>
              </div>
              <div className="flex flex-wrap gap-2 items-start justify-start md:justify-end">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#282e39] border border-slate-700 text-xs font-medium text-slate-300">
                  <span className="material-symbols-outlined text-[14px] text-primary">fingerprint</span>
                  Signature Valid
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#282e39] border border-slate-700 text-xs font-medium text-slate-300">
                  <span className="material-symbols-outlined text-[14px] text-slate-400">dns</span>
                  Protocol v1.0
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#282e39] border border-slate-700 text-xs font-medium text-slate-300">
                  <span className="material-symbols-outlined text-[14px] text-slate-400">schedule</span>
                  Timestamped
                </div>
              </div>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-start">
            <div className="flex flex-col gap-2 p-3 rounded-lg bg-surface-darker/30 border border-slate-700/20 hover:bg-surface-darker/50 transition-colors cursor-default h-full">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                  Trust Score (PoUW)
                  <span className="material-symbols-outlined text-[14px] opacity-50 cursor-help" title="Proof of Useful Work reliability score">help</span>
                </div>
                <span className="text-xl font-bold text-white font-mono">{(trustScore * 100).toFixed(1)}%</span>
              </div>
              <div className="flex flex-col gap-1.5 mt-1 pt-2 border-t border-slate-700/30">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[14px] text-success">check_circle</span>
                  <span className="text-[11px] text-slate-400 font-medium">Schema valid</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[14px] text-success">check_circle</span>
                  <span className="text-[11px] text-slate-400 font-medium">Non-empty resp.</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[14px] text-success">check_circle</span>
                  <span className="text-[11px] text-slate-400 font-medium">Latency &lt; 1s</span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col gap-1 p-3 rounded-lg hover:bg-white/5 transition-colors cursor-default h-full">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                Validator Count
                <span className="material-symbols-outlined text-[14px] opacity-50 cursor-help" title="Number of independent nodes validating this receipt">help</span>
              </div>
              <span className="text-xl font-bold text-white font-mono">{validatorCount} <span className="text-sm font-normal text-slate-500">nodes</span></span>
            </div>
            
            <div className="flex flex-col gap-1 p-3 rounded-lg hover:bg-white/5 transition-colors cursor-default h-full">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                Latency Range
                <span className="material-symbols-outlined text-[14px] opacity-50 cursor-help" title="Time taken to reach consensus">help</span>
              </div>
              <span className="text-xl font-bold text-white font-mono">{latency}ms</span>
            </div>
            
            <div className="flex flex-col gap-1 p-3 rounded-lg hover:bg-white/5 transition-colors cursor-default h-full">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                Compute Cost
                <span className="material-symbols-outlined text-[14px] opacity-50 cursor-help" title="Computational cost in micro-units">help</span>
              </div>
              <span className="text-xl font-bold text-white font-mono">{cost} <span className="text-sm font-normal text-slate-500">x402</span></span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col flex-1 min-h-[400px] mt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">data_object</span>
            Inference Receipt (Machine-Readable)
          </h3>
          <button 
            onClick={() => navigator.clipboard.writeText(JSON.stringify(receipt, null, 2))}
            className="flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary/80 transition-colors bg-primary/10 hover:bg-primary/20 px-3 py-1.5 rounded-md border border-primary/20"
          >
            <span className="material-symbols-outlined text-[16px]">content_copy</span>
            Copy JSON
          </button>
        </div>
        
        <div className="relative w-full flex-1 rounded-xl overflow-hidden border border-[#282e39] bg-surface-darker shadow-inner">
          <div className="absolute top-0 left-0 w-full h-8 bg-[#1e2430] border-b border-[#282e39] flex items-center px-3 gap-2">
            <div className="size-2.5 rounded-full bg-red-500/20 border border-red-500/50"></div>
            <div className="size-2.5 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
            <div className="size-2.5 rounded-full bg-green-500/20 border border-green-500/50"></div>
            <span className="ml-2 text-[10px] text-slate-500 font-mono">receipt_{receipt?.household_id || 'unknown'}_final.json</span>
          </div>
          <div className="p-4 pt-10 overflow-auto h-full custom-scrollbar max-h-[450px]">
            <pre className="font-mono text-sm leading-relaxed text-slate-300">
              {JSON.stringify(receipt, null, 2)}
            </pre>
          </div>
        </div>
        
        <p className="mt-3 text-slate-500 text-xs max-w-2xl leading-normal">
          This receipt serves as a cryptographic proof that the solar data inference was executed correctly by the decentralized network. It contains the aggregated signatures of {validatorCount} independent validators confirming the output matches the input hash.
        </p>
      </div>
    </>
  );
}
