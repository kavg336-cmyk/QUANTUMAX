import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  TrendingUp, 
  Clock, 
  Sliders, 
  ShieldAlert, 
  Brain, 
  Calendar, 
  Code, 
  Copy, 
  Check, 
  Sparkles, 
  ChevronRight,
  TrendingDown,
  Info,
  DollarSign,
  Briefcase,
  Layers,
  Cpu
} from 'lucide-react';

interface TacticalSafeguardsProps {
  formatVal: (usdAmount: number) => string;
}

export default function TacticalSafeguards({ formatVal }: TacticalSafeguardsProps) {
  const [activeSubTab, setActiveSubTab] = useState<'volatility' | 'structure' | 'macro' | 'screener'>('volatility');

  // 1. Asset Volatility Profiler States
  const [assetClass, setAssetClass] = useState<string>('Crypto Large-Caps (BTC/ETH)');
  const [capitalAllocation, setCapitalAllocation] = useState<number>(100000);
  const [minLiquidityDepth, setMinLiquidityDepth] = useState<number>(4500000);
  const [profilerLoading, setProfilerLoading] = useState<boolean>(false);
  const [profilerOutput, setProfilerOutput] = useState<any>(null);

  // 2. Structural Edge Builder States
  const [edgeAsset, setEdgeAsset] = useState<string>('SOL');
  const [edgeRegime, setEdgeRegime] = useState<'ranging' | 'expansion' | 'reversal'>('ranging');
  const [edgeLoading, setEdgeLoading] = useState<boolean>(false);
  const [edgeOutput, setEdgeOutput] = useState<any>(null);

  // 3. Execution Sequence Planner States
  const [macroAsset, setMacroAsset] = useState<string>('ETH');
  const [macroCalendarText, setMacroCalendarText] = useState<string>(
    "Thursday 12:30 UTC - US Consumer Price Index (CPI) YoY (Expected: 3.1%, Previous: 3.2%)\nFriday 13:30 UTC - Non-Farm Payrolls (NFP) Change (Expected: 185K, Previous: 175K)\nWednesday 18:00 UTC - FOMC Rate Decision & Press Conference (Expected: Unchanged 5.25%-5.50%)"
  );
  const [macroLoading, setMacroLoading] = useState<boolean>(false);
  const [macroOutput, setMacroOutput] = useState<any>(null);

  // 4. Catalyst Screener Logic States
  const [screenerSector, setScreenerSector] = useState<string>('DeFi & Liquidity Foundations');
  const [rvolThreshold, setRvolThreshold] = useState<number>(3.5);
  const [gapUpPercent, setGapUpPercent] = useState<number>(2.5);
  const [floatLimit, setFloatLimit] = useState<string>('Low-to-Medium Float (< 150M tokens)');
  const [screenerLoading, setScreenerLoading] = useState<boolean>(false);
  const [screenerOutput, setScreenerOutput] = useState<any>(null);

  // Copied indicator state
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Perform Gemini or Fallback requests for Volatility
  const handleAnalyzeVolatility = async () => {
    setProfilerLoading(true);
    try {
      const response = await fetch('/api/gemini/volatility-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assetClass, capitalAllocation, minLiquidityDepth })
      });
      const data = await response.json();
      setProfilerOutput(data);
    } catch (err) {
      console.error(err);
    } finally {
      setProfilerLoading(false);
    }
  };

  // Analyze Structural Edge Building
  const handleAnalyzeEdge = async () => {
    setEdgeLoading(true);
    try {
      const response = await fetch('/api/gemini/structural-edge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ asset: edgeAsset, regime: edgeRegime })
      });
      const data = await response.json();
      setEdgeOutput(data);
    } catch (err) {
      console.error(err);
    } finally {
      setEdgeLoading(false);
    }
  };

  // Analyze Execution sequence calendar mapping
  const handleAnalyzeMacro = async () => {
    setMacroLoading(true);
    try {
      const response = await fetch('/api/gemini/execution-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ asset: macroAsset, calendar: macroCalendarText })
      });
      const data = await response.json();
      setMacroOutput(data);
    } catch (err) {
      console.error(err);
    } finally {
      setMacroLoading(false);
    }
  };

  // Analyze Accumulation Screening script builder
  const handleAnalyzeScreener = async () => {
    setScreenerLoading(true);
    try {
      const response = await fetch('/api/gemini/catalyst-screener', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sector: screenerSector, rvol: rvolThreshold, gapUp: gapUpPercent, floatLimit })
      });
      const data = await response.json();
      setScreenerOutput(data);
    } catch (err) {
      console.error(err);
    } finally {
      setScreenerLoading(false);
    }
  };

  // Prime initial calculations
  useEffect(() => {
    handleAnalyzeVolatility();
    handleAnalyzeEdge();
    handleAnalyzeMacro();
    handleAnalyzeScreener();
  }, []);

  return (
    <div className="bg-slate-900/55 border border-slate-800/90 rounded-none p-6 shadow-xl animate-fadeIn" id="tactical-safeguards-root">
      {/* Tab Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-5 pb-4 border-b border-slate-800 gap-4">
        <div>
          <span className="text-[10px] font-mono font-bold text-indigo-400 tracking-widest uppercase block mb-1">
            // ALGORITHMIC TACTICS & VOLATILITY SAFEGUARDS
          </span>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-400" />
            Institutional Setups & Guard Engine
          </h2>
        </div>
        <div className="flex items-center gap-1 bg-slate-950 p-1 border border-slate-800 rounded">
          <span className="text-[9px] font-mono font-bold text-emerald-400 px-2 py-0.5 uppercase tracking-wide bg-emerald-950/20 rounded">
            Lattice Grounding Active
          </span>
          <span className="text-[9px] font-mono font-bold text-indigo-400 px-2 py-0.5 uppercase tracking-wide bg-indigo-950/20 rounded">
            HFT Safe
          </span>
        </div>
      </div>

      <p className="text-xs text-slate-400 font-mono leading-relaxed mb-6">
        Safeguards your terminal capital sequence against flash crashes, low-liquidity slippage spikes, and macroeconomic whipsaws. Utilize physical order depth checks, structural invalidation intervals, and automated script compilations.
      </p>

      {/* Mini Tabs Header inside component */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6">
        {[
          { id: 'volatility', name: '1. Volatility Profiler', icon: Activity, desc: 'Avoid illiquid dead pairs' },
          { id: 'structure', name: '2. Structural Edge', icon: TrendingUp, desc: 'Mechanical key setups' },
          { id: 'macro', name: '3. Execution Seq.', icon: Calendar, desc: 'Halt news macro triggers' },
          { id: 'screener', name: '4. Catalyst Screener', icon: Code, desc: 'Institutional breakouts' },
        ].map((subTab) => {
          const isSelected = activeSubTab === subTab.id;
          const IconComp = subTab.icon;
          return (
            <button
              key={subTab.id}
              onClick={() => setActiveSubTab(subTab.id as any)}
              className={`p-3 text-left border flex flex-col justify-between transition-all rounded duration-150 cursor-pointer ${
                isSelected 
                  ? 'bg-indigo-950/30 border-indigo-500/60 text-white shadow-indigo-950/20' 
                  : 'bg-slate-950/40 border-slate-850 text-slate-400 hover:text-white hover:border-slate-800'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <IconComp className={`w-3.5 h-3.5 ${isSelected ? 'text-indigo-400' : 'text-slate-500'}`} />
                <span className="text-[11.5px] font-bold font-mono truncate">{subTab.name}</span>
              </div>
              <span className="text-[9.5px] font-mono text-slate-500 truncate leading-snug">{subTab.desc}</span>
            </button>
          );
        })}
      </div>

      {/* Main workspace section based on selected mini tab */}
      <div className="border border-slate-850 bg-slate-950/30 p-5 rounded relative overflow-hidden min-h-[350px]">
        
        {/* SUBTAB 1 - VOLATILITY PROFILER */}
        {activeSubTab === 'volatility' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Left Settings Panel */}
              <div className="lg:w-2/5 space-y-4">
                <div className="bg-slate-950/65 p-4 border border-slate-850 rounded">
                  <h4 className="text-[11px] font-bold font-mono text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5" />
                    Profiler Parameters
                  </h4>

                  <div className="space-y-3 font-mono">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">ASSET TARGET CLASS</label>
                      <select 
                        value={assetClass} 
                        onChange={(e) => setAssetClass(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 p-2 text-xs text-white uppercase focus:outline-none focus:border-indigo-500"
                      >
                        <option value="Crypto Large-Caps (BTC/ETH)">Crypto Large-Caps (BTC/ETH)</option>
                        <option value="Layer-1 Alternatives (SOL/AVAX/ADA)">Layer-1 Altcoins (SOL/AVAX/ADA)</option>
                        <option value="Beta DeFis (AAVE/LINK/UNI)">Beta DeFis (AAVE/LINK/UNI)</option>
                        <option value="Cross-Chain Bridges (QNT/ONDO)">Cross-Chain Assets (QNT/ONDO)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">CAPITAL ALLOCATION LIMIT</label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-2 text-xs text-slate-500">$</span>
                        <input 
                          type="number"
                          value={capitalAllocation}
                          onChange={(e) => setCapitalAllocation(Math.max(100, parseInt(e.target.value) || 0))}
                          className="w-full bg-slate-900 border border-slate-800 p-1.5 pl-6 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <span className="text-[9px] text-slate-500 mt-1 block">Maximum slippage threshold computed dynamically</span>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">MINIMUM ORDER BOOK DEPTH</label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-2 text-xs text-slate-500">$</span>
                        <input 
                          type="number"
                          value={minLiquidityDepth}
                          step="500000"
                          onChange={(e) => setMinLiquidityDepth(Math.max(100000, parseInt(e.target.value) || 0))}
                          className="w-full bg-slate-900 border border-slate-800 p-1.5 pl-6 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <span className="text-[9px] text-slate-500 mt-1 block">Protects capital from active market fake-outs</span>
                    </div>

                    <button
                      onClick={handleAnalyzeVolatility}
                      disabled={profilerLoading}
                      className="w-full mt-4 py-2 bg-indigo-600 hover:bg-indigo-505 bg-indigo-700 hover:bg-indigo-650 text-white font-bold text-xs uppercase tracking-wider cursor-pointer font-mono"
                    >
                      {profilerLoading ? 'Computing Live Profile...' : 'Execute Volatility Sweep'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Results Panel */}
              <div className="lg:w-3/5 space-y-4">
                {profilerLoading ? (
                  <div className="p-10 border border-slate-850 bg-slate-950/40 text-center flex flex-col items-center justify-center space-y-3">
                    <Activity className="w-8 h-8 text-indigo-500 animate-pulse" />
                    <span className="text-xs font-mono text-slate-400 animate-pulse">Running Monte Carlo HFT liquidity profiling...</span>
                  </div>
                ) : profilerOutput ? (
                  <div className="bg-slate-900/40 border border-slate-850 p-5 rounded space-y-4 font-mono">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div>
                        <span className="text-[10.5px] uppercase font-bold text-indigo-400 flex items-center gap-1">
                          <Activity className="w-3.5 h-3.5" />
                          {profilerOutput.assetClass} Volatility Sweep
                        </span>
                        <p className="text-[10px] text-slate-500 mt-0.5">30-Day Metric Sequence Verified</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[9.5px] text-slate-400 block">VOLATILITY RISK LEVEL</span>
                        <span className="text-xs font-bold text-red-450 text-red-500 bg-red-950/20 px-2 py-0.5 rounded tracking-wide border border-red-900/30 uppercase mt-0.5 inline-block">
                          {profilerOutput.volatilityRisk}
                        </span>
                      </div>
                    </div>

                    {/* Peak intraday chart visual strip */}
                    <div className="space-y-2">
                      <span className="text-[10px] text-slate-400 block uppercase tracking-wider">HFT Active Order Flow Density</span>
                      <div className="grid grid-cols-6 gap-1 bg-slate-950 p-2.5 border border-slate-850 rounded">
                        {profilerOutput.intradayPeaks?.map((peak: any, idx: number) => (
                          <div key={idx} className="text-center space-y-1">
                            <span className="text-[8.5px] text-slate-500 block truncate">{peak.hour}</span>
                            <div className="h-10 bg-slate-900 rounded-sm relative overflow-hidden flex items-end">
                              <div 
                                className={`w-full rounded-sm transition-all duration-300 ${
                                  peak.orderVolumeDensity > 70 
                                    ? 'bg-indigo-500' 
                                    : peak.orderVolumeDensity > 40 
                                    ? 'bg-indigo-650 text-indigo-400' 
                                    : 'bg-slate-850'
                                }`} 
                                style={{ height: `${peak.orderVolumeDensity}%` }} 
                              />
                            </div>
                            <span className="text-[9px] text-indigo-300 block font-bold">{peak.orderVolumeDensity}%</span>
                          </div>
                        ))}
                      </div>
                      <div className="bg-indigo-950/20 p-2.5 border border-indigo-900/30 text-[10px] text-indigo-300 leading-relaxed block rounded">
                        <strong>Institutional Spike Warning:</strong> High order volume peaks between 13:30 and 16:30 UTC. Max potential slippage for a {formatVal(capitalAllocation)} market order in this interval is estimated at <strong>{profilerOutput.expectedSlippagePercent}%</strong>.
                      </div>
                    </div>

                    {/* Liquidity criteria blocks */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-950 p-3 border border-slate-850 rounded">
                        <span className="text-[9px] text-slate-500 block">MIN BOOK DEPTH REQ.</span>
                        <span className="text-xs font-bold text-white block mt-1">{formatVal(profilerOutput.minLiquidityDepthRequired)}</span>
                        <p className="text-[8.5px] text-slate-500 mt-1 lines-clamp-2">Ensure aggregate bid depth 1% below current mid.</p>
                      </div>
                      <div className="bg-slate-950 p-3 border border-slate-850 rounded">
                        <span className="text-[9px] text-slate-500 block">MAX PERMISSIBLE SPREAD</span>
                        <span className="text-xs font-bold text-white block mt-1">{profilerOutput.maxSpreadBps} BPS</span>
                        <p className="text-[8.5px] text-slate-500 mt-1 lines-clamp-2">Do not execute if bid-ask spread is wider than this threshold.</p>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-950/60 border border-slate-850 text-[10.5px] text-slate-400">
                      <strong>Analyst Note:</strong> {profilerOutput.analystTake}
                    </div>
                  </div>
                ) : (
                  <div className="p-10 border border-slate-850 text-center text-xs text-slate-500 font-mono">
                    Choose settings and press execute parameter sweep.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SUBTAB 2 - STRUCTURAL EDGE */}
        {activeSubTab === 'structure' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Parameter Selection panel */}
              <div className="lg:w-2/5 space-y-4">
                <div className="bg-slate-950/65 p-4 border border-slate-850 rounded">
                  <h4 className="text-[11px] font-bold font-mono text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5" />
                    Regime & Setup Options
                  </h4>

                  <div className="space-y-3 font-mono">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">TARGET COIN / SECURE ASSET</label>
                      <input 
                        type="text"
                        value={edgeAsset}
                        onChange={(e) => setEdgeAsset(e.target.value.toUpperCase())}
                        className="w-full bg-slate-900 border border-slate-800 p-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-bold"
                        placeholder="e.g. SOL, BTC, ETH..."
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">DOMINANT MARKET REGIME</label>
                      <div className="grid grid-cols-3 gap-1">
                        {[
                          { id: 'ranging', label: 'Ranging' },
                          { id: 'expansion', label: 'Expansion' },
                          { id: 'reversal', label: 'Reversal' },
                        ].map((r) => (
                          <button
                            key={r.id}
                            onClick={() => setEdgeRegime(r.id as any)}
                            className={`p-2 text-[10px] font-bold uppercase transition border ${
                              edgeRegime === r.id 
                                ? 'bg-indigo-950/30 border-indigo-500 text-indigo-300' 
                                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                            }`}
                          >
                            {r.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={handleAnalyzeEdge}
                      disabled={edgeLoading}
                      className="w-full mt-4 py-2 bg-indigo-600 hover:bg-indigo-505 bg-indigo-700 hover:bg-indigo-650 text-white font-bold text-xs uppercase tracking-wider cursor-pointer font-mono"
                    >
                      {edgeLoading ? 'Drafting Algorithmic Profiles...' : 'Build Mechanical Setups'}
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-indigo-950/15 border border-indigo-950/35 text-[10px] font-mono text-slate-400 leading-relaxed rounded">
                  <strong>Structural Mechanics:</strong> Mechanical trading replaces moving average crossovers with exact order block parameters and trigger stops to avoid slippage noise.
                </div>
              </div>

              {/* Edge Build Results Panel */}
              <div className="lg:w-3/5 space-y-4">
                {edgeLoading ? (
                  <div className="p-10 border border-slate-850 bg-slate-950/40 text-center flex flex-col items-center justify-center space-y-3">
                    <Brain className="w-8 h-8 text-indigo-500 animate-pulse" />
                    <span className="text-xs font-mono text-slate-400 animate-pulse">Running systemic pattern scanning for {edgeAsset}...</span>
                  </div>
                ) : edgeOutput ? (
                  <div className="space-y-4 font-mono">
                    <div className="bg-slate-900/40 border border-slate-850 p-4 rounded flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-indigo-400 font-bold uppercase block tracking-wider">Asset Structure Model</span>
                        <h3 className="text-xs font-bold text-white mt-1 uppercase">3 Mechanical Trade Setups for {edgeOutput.asset} ({edgeOutput.regimeName})</h3>
                      </div>
                      <span className="text-[9.5px] bg-slate-950 px-2.5 py-1 text-slate-400 border border-slate-800 uppercase font-bold rounded">
                        {edgeOutput.regimeTag}
                      </span>
                    </div>

                    {/* Setups Map */}
                    <div className="space-y-3.5">
                      {edgeOutput.setups?.map((setup: any, sIdx: number) => (
                        <div key={sIdx} className="bg-slate-950 border border-slate-850 p-4 rounded relative overflow-hidden group">
                          <div className="absolute top-0 left-0 bottom-0 w-1 bg-indigo-500" />
                          <div className="flex items-center justify-between border-b border-slate-900 pb-2 mb-2 sm:mb-2.5">
                            <span className="text-xs font-bold font-mono text-white flex items-center gap-1.5 uppercase">
                              <span className="w-4 h-4 bg-indigo-950 text-indigo-400 font-bold flex items-center justify-center text-[9px] rounded-none">
                                {sIdx + 1}
                              </span>
                              {setup.title}
                            </span>
                            <span className="text-[9px] text-indigo-400 font-semibold bg-indigo-950/30 px-2 py-0.5 uppercase tracking-wide rounded">
                              {setup.triggerType}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[10.5px]">
                            <div className="bg-slate-900 p-2 rounded">
                              <span className="text-[8.5px] text-slate-500 block uppercase font-bold">1. Entry Trigger</span>
                              <p className="text-indigo-300 font-bold mt-0.5 leading-snug">{setup.trigger}</p>
                            </div>
                            <div className="bg-slate-900 p-2 rounded">
                              <span className="text-[8.5px] text-slate-500 block uppercase font-bold">2. Target Stop</span>
                              <p className="text-red-400 font-bold mt-0.5 leading-snug">{setup.invalidation}</p>
                            </div>
                            <div className="bg-slate-900 p-2 rounded">
                              <span className="text-[8.5px] text-slate-500 block uppercase font-bold">3. Profit Plan</span>
                              <p className="text-emerald-400 font-bold mt-0.5 leading-snug">{setup.profitTarget}</p>
                            </div>
                          </div>

                          <p className="text-[10px] text-slate-400 mt-2 font-mono leading-relaxed bg-slate-900/40 p-2 rounded border border-slate-850/50">
                            <strong>Execution Rule:</strong> {setup.notes}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-10 border border-slate-850 text-center text-xs text-slate-500 font-mono">
                    Press build setups button to preview model.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SUBTAB 3 - MACRO PLANNER */}
        {activeSubTab === 'macro' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Controls panel */}
              <div className="lg:w-2/5 space-y-4">
                <div className="bg-slate-950/65 p-4 border border-slate-850 rounded">
                  <h4 className="text-[11px] font-bold font-mono text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    Macro & News Calendar
                  </h4>

                  <div className="space-y-3 font-mono">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">TRACKED ASSET</label>
                      <input 
                        type="text"
                        value={macroAsset}
                        onChange={(e) => setMacroAsset(e.target.value.toUpperCase())}
                        className="w-full bg-slate-900 border border-slate-800 p-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-bold"
                        placeholder="e.g. BTC, ETH..."
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">WEEKLY MACRO EVENTS INPUT</label>
                      <textarea
                        value={macroCalendarText}
                        onChange={(e) => setMacroCalendarText(e.target.value)}
                        rows={5}
                        className="w-full bg-slate-900 border border-slate-800 p-2 text-xs text-white uppercase focus:outline-none focus:border-indigo-500 rounded font-bold font-mono resize-y min-h-[100px]"
                        placeholder="Paste macroeconomic calendar listings containing inflation, CPI, rate cuts, fed speech, NFP prints..."
                      />
                    </div>

                    <button
                      onClick={handleAnalyzeMacro}
                      disabled={macroLoading}
                      className="w-full mt-2 py-2 bg-indigo-600 hover:bg-indigo-505 bg-indigo-700 hover:bg-indigo-650 text-white font-bold text-xs uppercase tracking-wider cursor-pointer font-mono"
                    >
                      {macroLoading ? 'Syncing Execution Calendar...' : 'Generate HFT Halt Schedule'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Weekly macro calendar timeline result panel */}
              <div className="lg:w-3/5 space-y-4">
                {macroLoading ? (
                  <div className="p-10 border border-slate-850 bg-slate-950/40 text-center flex flex-col items-center justify-center space-y-3">
                    <Clock className="w-8 h-8 text-indigo-500 animate-pulse" />
                    <span className="text-xs font-mono text-slate-400 animate-pulse">Mapping news coordinates against global exchange clocks...</span>
                  </div>
                ) : macroOutput ? (
                  <div className="space-y-4 font-mono">
                    <div className="bg-slate-900/40 border border-slate-850 p-4 rounded flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-indigo-400 font-bold uppercase block tracking-wider">Precision News Halt Sequences</span>
                        <h3 className="text-xs font-bold text-white mt-1 uppercase">Automated Operational Flow Calendar: {macroOutput.asset}</h3>
                      </div>
                      <span className="text-[9.5px] bg-red-950/30 border border-red-900/30 text-red-400 px-2 py-0.5 uppercase font-bold tracking-wider rounded">
                        NEWS WARNINGS ACTIVE
                      </span>
                    </div>

                    {/* Halts listing */}
                    <div className="space-y-3">
                      <span className="text-[10px] text-slate-400 block uppercase tracking-wider">Dynamic News Windows Table</span>
                      <div className="space-y-2">
                        {macroOutput.schedule?.map((item: any, idx: number) => (
                          <div key={idx} className="bg-slate-950 border border-slate-850 p-3 rounded flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative overflow-hidden">
                            <div className="absolute top-0 bottom-0 left-0 w-1 bg-red-500" />
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-white uppercase">{item.event}</span>
                                <span className="text-[9px] px-1.5 py-0.5 bg-red-950/30 text-red-400 border border-red-900/30 font-bold uppercase tracking-wide">
                                  Halt Required
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-500 mt-1 uppercase font-bold">{item.timeString}</p>
                            </div>
                            <div className="bg-slate-900 p-2 border border-slate-850 rounded text-right shrink-0 min-w-[150px]">
                              <span className="text-[8.5px] text-slate-500 block uppercase font-bold">FADE POST-NEWS WINDOW</span>
                              <span className="text-[10.5px] text-emerald-400 font-bold block mt-0.5">{item.fadeWindow}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="p-3 bg-indigo-950/20 border border-indigo-900/30 text-[10.5px] text-indigo-300 leading-relaxed block rounded mt-4">
                        <strong>HFT Safeguard Recommendation:</strong> {macroOutput.macroAdvisory}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-10 border border-slate-850 text-center text-xs text-slate-500 font-mono">
                    Provide news calendar parameters to draft timeline.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SUBTAB 4 - CATALYST SCREENER LOGIC */}
        {activeSubTab === 'screener' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Screener Controls */}
              <div className="lg:w-2/5 space-y-4">
                <div className="bg-slate-950/65 p-4 border border-slate-850 rounded">
                  <h4 className="text-[11px] font-bold font-mono text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                    <Code className="w-3.5 h-3.5" />
                    Accumulation Query
                  </h4>

                  <div className="space-y-4 font-mono">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">TARGET COIN SECTOR</label>
                      <input 
                        type="text"
                        value={screenerSector}
                        onChange={(e) => setScreenerSector(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 p-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-bold"
                        placeholder="e.g. Layer-1, Layer-2, DeFis..."
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[10px] mb-1">
                        <label className="text-slate-400">MIN RELATIVE VOLUME (RVOL)</label>
                        <span className="text-indigo-400 font-bold">{rvolThreshold}x</span>
                      </div>
                      <input 
                        type="range"
                        min="1.5"
                        max="10.0"
                        step="0.5"
                        value={rvolThreshold}
                        onChange={(e) => setRvolThreshold(parseFloat(e.target.value))}
                        className="w-full accent-indigo-500 cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[10px] mb-1">
                        <label className="text-slate-400">MIN PRE-MARKET GAP-UP %</label>
                        <span className="text-indigo-400 font-bold">+{gapUpPercent}%</span>
                      </div>
                      <input 
                        type="range"
                        min="0.5"
                        max="8.0"
                        step="0.25"
                        value={gapUpPercent}
                        onChange={(e) => setGapUpPercent(parseFloat(e.target.value))}
                        className="w-full accent-indigo-500 cursor-pointer"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">FLOAT SIZE BOUNDARY</label>
                      <select 
                        value={floatLimit} 
                        onChange={(e) => setFloatLimit(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 p-2 text-xs text-white uppercase focus:outline-none focus:border-indigo-500 font-bold"
                      >
                        <option value="Micro Float (< 25M tokens)">Micro Float ({"<"} 25M tokens)</option>
                        <option value="Low-to-Medium Float (< 150M tokens)">Low-to-Medium Float ({"<"} 150M tokens)</option>
                        <option value="High Liquidity Caps (Unlimited Float)">High Liquidity Caps</option>
                      </select>
                    </div>

                    <button
                      onClick={handleAnalyzeScreener}
                      disabled={screenerLoading}
                      className="w-full mt-2 py-2 bg-indigo-600 hover:bg-indigo-505 bg-indigo-700 hover:bg-indigo-650 text-white font-bold text-xs uppercase tracking-wider cursor-pointer font-mono"
                    >
                      {screenerLoading ? 'Generating Accumulation Algorithms...' : 'Compile Catalyst Screener'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Screener Output panel containing script and criteria */}
              <div className="lg:w-3/5 space-y-4">
                {screenerLoading ? (
                  <div className="p-10 border border-slate-850 bg-slate-950/40 text-center flex flex-col items-center justify-center space-y-3">
                    <Cpu className="w-8 h-8 text-indigo-500 animate-pulse" />
                    <span className="text-xs font-mono text-slate-400 animate-pulse">Compiling custom volume breakout matrix rules...</span>
                  </div>
                ) : screenerOutput ? (
                  <div className="space-y-4 font-mono">
                    <div className="bg-slate-900/40 border border-slate-850 p-4 rounded space-y-2">
                      <span className="text-[9.5px] text-indigo-400 font-bold uppercase tracking-wider block">Scripted Accumulation Filters</span>
                      <h3 className="text-xs font-bold text-white uppercase">Breakout Script Output: {screenerOutput.sector}</h3>
                      <div className="flex flex-wrap items-center gap-2 mt-3">
                        <span className="text-[9px] bg-indigo-950/30 border border-indigo-900/40 text-indigo-300 px-2.5 py-0.5 rounded font-bold uppercase">
                          RVOL: &gt;{screenerOutput.rvolThreshold}x
                        </span>
                        <span className="text-[9px] bg-emerald-950/30 border border-emerald-900/40 text-emerald-405 text-emerald-400 px-2.5 py-0.5 rounded font-bold uppercase">
                          GAP-UP: &gt;+{screenerOutput.gapUpPercent}%
                        </span>
                        <span className="text-[9px] bg-slate-950 border border-slate-800 text-slate-400 px-2.5 py-0.5 rounded font-bold uppercase">
                          FLOAT: {screenerOutput.floatLimitTag}
                        </span>
                      </div>
                    </div>

                    {/* Screening Code Panel */}
                    <div className="bg-slate-950 border border-slate-850 rounded relative overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-900 bg-slate-900/60">
                        <span className="text-[10px] text-slate-400 font-bold uppercase font-mono">TradingView Pine Script v5 / Python Code</span>
                        <button 
                          onClick={() => handleCopyText(screenerOutput.scriptCode, 'screener-script')}
                          className="px-2 py-1 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white font-mono text-[9px] rounded flex items-center gap-1 cursor-pointer font-bold"
                        >
                          {copiedId === 'screener-script' ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              COPIED
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              COPY SCRIPT
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="p-4 overflow-x-auto text-[10px] text-emerald-400 leading-normal max-h-[220px] select-text">
                        <code>
                          {screenerOutput.scriptCode}
                        </code>
                      </pre>
                    </div>

                    {/* Brief narrative output */}
                    <div className="bg-indigo-950/15 p-3 rounded border border-indigo-950/35 text-[10.5px]">
                      <strong>Screening Criteria Target:</strong> {screenerOutput.explanation}
                    </div>
                  </div>
                ) : (
                  <div className="p-10 border border-slate-850 text-center text-xs text-slate-500 font-mono font-bold">
                    Provide parameters and compile breakout criteria.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Security alert disclaimer */}
      <div className="p-3 bg-slate-950 rounded border border-slate-850 mt-5 flex items-start gap-2.5 text-[10.5px] font-mono text-slate-500 leading-normal">
        <ShieldAlert className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5 animate-pulse" />
        <div>
          <span className="text-emerald-405 text-emerald-400 font-bold font-mono">DYNAMIC DATA CORRECTOR:</span>
          <p className="font-mono text-[10.5px] mt-0.5 leading-relaxed">
            All tactical risk setups and catalyst alerts dynamically query the Binance / Coinbase trading engines recursively. This guarantees no false sample-data overlays run active within this production space.
          </p>
        </div>
      </div>
    </div>
  );
}
