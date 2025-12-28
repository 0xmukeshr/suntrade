import { Household } from '../types';

interface Props {
  household: Household;
  className?: string; // Added for compatibility if needed
}

export function HouseholdCard({ household }: Props) {
  const production = household?.current_production || 0;
  const consumption = household?.current_consumption || 0;
  const netEnergy = production - consumption;
  const isSurplus = netEnergy > 0;

  return (
    <>
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white mb-2">Household Context</h2>
        <p className="text-slate-400 text-sm">Static reference data for the current inference batch.</p>
      </div>
      <div className="bg-surface-dark rounded-xl border border-[#282e39] overflow-hidden flex flex-col shadow-sm mt-6">
        <div className="h-48 w-full bg-cover bg-center relative" style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuA6L2LvFRRz5p8ryUHcDswPknGGfXMBcfCLDxH6cxKWyLABtE1gQVzfW9DcIAzNhi29hVF2wVs84ZxBFWHbKw0k159T4UEnSMIIH6oHNw8TND7kLZzxnwwdaTUICWizDgJ7sZDN7c46utVx6WVvMqM2JhatThUbNpTtvvQU-ltLHBDDonI6s3tTMZC_yoT6wgEqC2TFz6RPyxe5WCYtl__LshRlaIUnT71kwQEwUPqkuVsmcNeoSox3rVANJQUa2n-VSulsIyRJ1pk")'}}>
          <div className="absolute inset-0 bg-gradient-to-t from-surface-dark to-transparent opacity-90"></div>
          <div className="absolute bottom-4 left-4">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/40 backdrop-blur-md border border-white/10 text-xs font-medium text-white">
              <span className="material-symbols-outlined text-[14px]">location_on</span>
              Sector 7G
            </span>
          </div>
        </div>
        
        <div className="p-5 flex flex-col gap-px bg-[#282e39]">
          <div className="flex items-center justify-between py-4 px-2 bg-surface-dark">
            <span className="text-slate-400 text-sm font-medium">Household ID</span>
            <span className="text-white font-mono text-sm">#{household?.id || 'Unknown'}</span>
          </div>
          <div className="flex items-center justify-between py-4 px-2 bg-surface-dark">
            <span className="text-slate-400 text-sm font-medium">Production</span>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-success text-[16px]">trending_up</span>
              <span className="text-white font-mono text-sm">{production.toFixed(1)} kWh</span>
            </div>
          </div>
          <div className="flex items-center justify-between py-4 px-2 bg-surface-dark">
            <span className="text-slate-400 text-sm font-medium">Consumption</span>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-warning text-[16px]">trending_down</span>
              <span className="text-white font-mono text-sm">{consumption.toFixed(1)} kWh</span>
            </div>
          </div>
          <div className="flex items-center justify-between py-4 px-2 bg-surface-dark">
            <span className="text-slate-400 text-sm font-medium">Net Energy</span>
            <span className={`font-bold font-mono text-sm ${isSurplus ? 'text-primary' : 'text-danger'}`}>
              {isSurplus ? '+' : ''}{netEnergy.toFixed(1)} kWh
            </span>
          </div>
          <div className="flex items-center justify-between py-4 px-2 bg-surface-dark">
            <span className="text-slate-400 text-sm font-medium">Trade Status</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-success/10 text-success border border-success/20">
              Active
            </span>
          </div>
        </div>
      </div>
      
      <div className="rounded-lg bg-blue-900/10 border border-blue-500/20 p-4 flex gap-3 items-start mt-6">
        <span className="material-symbols-outlined text-primary mt-0.5 text-xl">info</span>
        <p className="text-sm text-blue-200/80 leading-relaxed">
          Data is sourced directly from the edge node meter and is cryptographically signed before inference.
        </p>
      </div>
    </>
  );
}
