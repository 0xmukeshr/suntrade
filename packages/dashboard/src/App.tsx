import { useState, useEffect } from 'react';
import { HouseholdCard } from './components/HouseholdCard';
import { ReceiptViewer } from './components/ReceiptViewer';
import { NetworkView } from './components/NetworkView';
import type { Household, InferenceReceipt } from './types';

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'network'>('dashboard');
  const [household, setHousehold] = useState<Household | null>(null);
  const [receipt, setReceipt] = useState<InferenceReceipt | null>(null);
  const [miners, setMiners] = useState<any[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  // Fetch real data from Solar Agent & Router
  const fetchData = async () => {
    try {
      // 1. Fetch Household State
      const householdsRes = await fetch('http://localhost:8000/households');
      const householdsData = await householdsRes.json();
      const targetHousehold = householdsData.households.find((h: any) => h.household_id === 'H1');
      if (targetHousehold) {
        setHousehold({
          id: '8821X-Alpha',
          current_production: targetHousehold.current_production_kw,
          current_consumption: targetHousehold.current_consumption_kw,
          battery_level: targetHousehold.battery_level_kwh ? (targetHousehold.battery_level_kwh / 10) * 100 : 85,
          is_producer: targetHousehold.current_production_kw > targetHousehold.current_consumption_kw,
          reputation_score: targetHousehold.reputation || 0.95
        });
        setIsConnected(true);
      }

      // 2. Fetch Latest Receipt
      const forecastRes = await fetch('http://localhost:8000/forecast/H1?validate=true');
      const forecastData = await forecastRes.json();
      if (forecastData.receipt) {
        setReceipt(forecastData.receipt);
      }

      // 3. Fetch Network Miners
      try {
        const minersRes = await fetch('http://localhost:5010/api/v1/miners');
        const minersData = await minersRes.json();
        setMiners(minersData);
      } catch (e) {
        console.warn('Network router not available');
      }

    } catch (error) {
      console.error('Failed to fetch data:', error);
      setIsConnected(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display min-h-screen flex flex-col overflow-x-hidden">
      {/* Header */}
      <header className="w-full border-b border-[#282e39] bg-surface-darker sticky top-0 z-50">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-8 text-primary bg-primary/10 rounded flex items-center justify-center">
              <span className="material-symbols-outlined text-xl">solar_power</span>
            </div>
            <h1 className="text-white text-lg font-bold tracking-tight">Inference Receipt Demo</h1>
            <span className="ml-4 px-2 py-0.5 rounded text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700">v2.4.0-beta</span>
          </div>
          <div className="flex items-center gap-6">
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
              <button onClick={() => setActiveTab('dashboard')} className={`${activeTab === 'dashboard' ? 'text-white' : 'hover:text-primary'} transition-colors`}>Dashboard</button>
              <button onClick={() => setActiveTab('network')} className={`${activeTab === 'network' ? 'text-white' : 'hover:text-primary'} transition-colors`}>Network</button>
            </nav>
            <div className="w-px h-6 bg-[#282e39]"></div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className={`text-xs ${isConnected ? 'text-success' : 'text-slate-400'}`}>
                  {isConnected ? '● Connected' : '○ Connecting...'}
                </p>
                <p className="text-sm font-semibold text-white">Node #8821</p>
              </div>
              <div className="bg-center bg-no-repeat bg-cover rounded-full size-9 border border-slate-700" style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBz3rV6Y1tonpvJPA34dbvAoyY8nPDjXOlJguhYnzYwvS1bFyD4uHJgmawO4whaOu_ZMlPDAbCNOZamqgwbXUvrSDI9_MsehcCe1_CkrPpwJ7-CUTAOSk8K5c8hXhLMLOeIRXyXscpSAVnjEqmHvmAsTvD-4Hcp5MNPqV025l6tYljiYrus68zJuaHAjFybcgKjQugAvRltlYusPFObIZtOHu9NvjRbZwemLVh1c0LjeQZDezcF62CIAOtmEsDaYtXsbfwjB8d_psY")'}}></div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1440px] mx-auto p-6 md:p-8">
        {activeTab === 'dashboard' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
            <div className="lg:col-span-4 flex flex-col gap-6">
              {household ? (
                <HouseholdCard household={household} />
              ) : (
                <div className="h-64 rounded-xl border border-[#282e39] bg-surface-dark flex items-center justify-center">
                  <div className="flex flex-col items-center gap-2 text-slate-500">
                    <span className="material-symbols-outlined animate-spin">sync</span>
                    <span className="text-sm">Connecting to Solar Agent...</span>
                  </div>
                </div>
              )}
            </div>
            <div className="lg:col-span-8 flex flex-col gap-6">
              <ReceiptViewer receipt={receipt} />
            </div>
          </div>
        ) : (
          <NetworkView miners={miners} />
        )}
      </main>
    </div>
  );
}

export default App;
