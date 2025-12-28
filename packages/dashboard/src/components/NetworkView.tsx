import React from 'react';

interface Miner {
  id: string;
  address: string;
  models: string[];
  status: 'online' | 'busy' | 'offline';
}

interface Props {
  miners: Miner[];
}

export function NetworkView({ miners }: Props) {
  return (
    <div className="flex flex-col gap-6 w-full">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white mb-2">Network Status</h2>
        <p className="text-slate-400 text-sm">Real-time status of decentralized validator nodes on the Cortensor Router.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {miners.map((miner) => (
          <div key={miner.id} className="bg-surface-dark rounded-xl border border-[#282e39] p-5 flex flex-col gap-4 shadow-sm hover:border-primary/30 transition-all group">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-xl">dns</span>
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm tracking-tight">{miner.id}</h3>
                  <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{miner.status}</p>
                </div>
              </div>
              <div className={`size-2.5 rounded-full ${miner.status === 'online' ? 'bg-success animate-pulse' : 'bg-slate-700'}`}></div>
            </div>

            <div className="flex flex-col gap-2 pt-2 border-t border-slate-700/50">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Address</span>
                <span className="text-[11px] font-mono text-slate-300">{miner.address}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Active Models</span>
                <div className="flex gap-1">
                  {miner.models.map(m => (
                    <span key={m} className="px-1.5 py-0.5 rounded bg-surface-darker border border-slate-700 text-[10px] text-primary">{m}</span>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="mt-2 h-1 w-full bg-surface-darker rounded-full overflow-hidden">
              <div className="h-full bg-primary w-[75%] rounded-full opacity-50"></div>
            </div>
            <p className="text-[10px] text-slate-500 italic">Processing throughput: 14.2 tokens/s</p>
          </div>
        ))}
      </div>
    </div>
  );
}
