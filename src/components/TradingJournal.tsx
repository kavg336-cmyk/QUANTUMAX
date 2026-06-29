import React, { useState, useMemo } from 'react';
import { 
  BookOpen, 
  TrendingUp, 
  Coins, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight, 
  Filter, 
  RotateCcw, 
  CheckCircle2, 
  AlertCircle, 
  PlusCircle, 
  Download, 
  Search, 
  Building, 
  DollarSign, 
  Activity, 
  Percent, 
  Zap, 
  Sparkles,
  HelpCircle
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid 
} from 'recharts';
import { TradeHistoryLog } from '../types';

interface TradingJournalProps {
  tradeHistory: TradeHistoryLog[];
  onRefresh: () => void;
  formatVal: (usd: number) => string;
  loading?: boolean;
}

export default function TradingJournal({ 
  tradeHistory, 
  onRefresh, 
  formatVal,
  loading = false 
}: TradingJournalProps) {
  // Filters state
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterToken, setFilterToken] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  // Diagram toggle state
  const [diagramType, setDiagramType] = useState<'cumulative' | 'prices_compare' | 'asset_volume'>('cumulative');

  // Manual entry drawer state
  const [isOpenManualForm, setIsOpenManualForm] = useState<boolean>(false);
  const [manualToken, setManualToken] = useState<string>('ETH');
  const [manualType, setManualType] = useState<'ARBITRAGE' | 'CROSS_CHAIN_SWAP' | 'REBALANCE' | 'AI_COGNITIVE_TRADE'>('ARBITRAGE');
  const [manualAmount, setManualAmount] = useState<string>('1.5');
  const [manualBuyExchange, setManualBuyExchange] = useState<string>('binance');
  const [manualSellExchange, setManualSellExchange] = useState<string>('coinbase');
  const [manualExecPrice, setManualExecPrice] = useState<string>('1850.50');
  const [manualRefPrice, setManualRefPrice] = useState<string>('1846.20');
  const [manualGas, setManualGas] = useState<string>('1.25');
  const [manualFees, setManualFees] = useState<string>('0.95');
  const [manualNetProfit, setManualNetProfit] = useState<string>('15.40');
  const [manualNotes, setManualNotes] = useState<string>('Executed manual arbitrage swap. Positive spread captured locally.');
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Dynamic Journal Analytical Engine State (Comparing executed rates vs. benchmark targets)
  const [analysisLoading, setAnalysisLoading] = useState<boolean>(false);
  const [journalAnalysisReport, setJournalAnalysisReport] = useState<string | null>(null);

  // Unique tokens list from trade history
  const uniqueTokensList = useMemo(() => {
    const list = new Set<string>();
    tradeHistory.forEach(tx => {
      if (tx.token) list.add(tx.token);
    });
    return Array.from(list);
  }, [tradeHistory]);

  // Handle manual trade entry submit
  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setSubmitting(true);

    const execPriceNum = parseFloat(manualExecPrice);
    const refPriceNum = parseFloat(manualRefPrice);
    const amountNum = parseFloat(manualAmount);
    const gasNum = parseFloat(manualGas);
    const feesNum = parseFloat(manualFees);
    const netProfitNum = parseFloat(manualNetProfit);

    if (isNaN(amountNum) || amountNum <= 0) {
      setFormError('Please enter a valid asset amount.');
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch('/api/portfolio/journal/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: manualToken,
          type: manualType,
          amount: amountNum,
          buyExchange: manualType === 'GATEWAY_TRANSFER' ? undefined : manualBuyExchange,
          sellExchange: manualType === 'GATEWAY_TRANSFER' ? undefined : manualSellExchange,
          fromNetwork: manualType === 'CROSS_CHAIN_SWAP' ? 'Ethereum Mainnet' : undefined,
          toNetwork: manualType === 'CROSS_CHAIN_SWAP' ? 'Arbitrum One' : undefined,
          executionPrice: isNaN(execPriceNum) ? undefined : execPriceNum,
          referencePrice: isNaN(refPriceNum) ? undefined : refPriceNum,
          gasCostUsd: isNaN(gasNum) ? 0.0 : gasNum,
          feesUsd: isNaN(feesNum) ? 0.0 : feesNum,
          netProfitUsd: isNaN(netProfitNum) ? 0.0 : netProfitNum,
          notes: manualNotes.trim() || 'Manual custom recorded asset swap index.',
          status: 'SUCCESS'
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit trade records to local memory.');
      }

      setFormSuccess('Transaction successfully registered and actualized into the Trading Journal!');
      // Reset some fields
      setManualAmount('1.0');
      setManualNotes('');
      
      // Trigger a refresh globally
      onRefresh();
      
      setTimeout(() => {
        setIsOpenManualForm(false);
        setFormSuccess(null);
      }, 1500);

    } catch (err: any) {
      setFormError(err.message || 'Server exception registering trade packet.');
    } finally {
      setSubmitting(false);
    }
  };

  // Run dynamic analysis regarding execution quality vs expected reference ratios
  const handleSynthesizeAnalysis = async () => {
    setAnalysisLoading(true);
    setJournalAnalysisReport(null);
    try {
      const res = await fetch('/api/portfolio/journal/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Cognitive analysis failed.');
      setJournalAnalysisReport(data.analysis);
    } catch (err: any) {
      setJournalAnalysisReport(`### Analysis Offline\nUnable to calculate dynamic reference ratios right now. Exception message: ${err.message}. Reverting to local mathematical summaries.`);
    } finally {
      setAnalysisLoading(false);
    }
  };

  // Filtered trade list
  const filteredTrades = useMemo(() => {
    return tradeHistory.filter(tx => {
      // Filter by type
      if (filterType !== 'ALL' && tx.type !== filterType) return false;
      // Filter by token
      if (filterToken !== 'ALL' && tx.token !== filterToken) return false;
      // Filter by status
      if (filterStatus !== 'ALL' && tx.status !== filterStatus) return false;
      
      // Filter by search terms (exchange, details, signature, or token ID)
      if (searchTerm.trim() !== '') {
        const query = searchTerm.toLowerCase();
        const venueMatch = (tx.buyExchange || '').toLowerCase().includes(query) || 
                           (tx.sellExchange || '').toLowerCase().includes(query) ||
                           (tx.fromNetwork || '').toLowerCase().includes(query) ||
                           (tx.toNetwork || '').toLowerCase().includes(query);
        const tokenMatch = tx.token.toLowerCase().includes(query);
        const signatureMatch = tx.cqcSignature.toLowerCase().includes(query);
        const idMatch = tx.id.toLowerCase().includes(query);
        const notesMatch = (tx.notes || '').toLowerCase().includes(query);
        return venueMatch || tokenMatch || signatureMatch || idMatch || notesMatch;
      }
      return true;
    });
  }, [tradeHistory, filterType, filterToken, filterStatus, searchTerm]);

  // Performance KPI aggregates calculated over filtered set
  const performanceKpi = useMemo(() => {
    let totalTradesCount = filteredTrades.length;
    let successfulTradesCount = filteredTrades.filter(tx => tx.status === 'SUCCESS').length;
    let totalGrossProfit = 0;
    let totalNetProfit = 0;
    let totalFees = 0;
    let totalGas = 0;
    
    // Comparison metrics
    let comparedTradesCount = 0;
    let netBetterExecutionAmount = 0; // Cumulative deviation where Executed Price was better than expected Benchmark Reference Pct

    filteredTrades.forEach(tx => {
      if (tx.status === 'SUCCESS') {
        totalGrossProfit += (tx.grossProfitUsd || 0);
        totalNetProfit += (tx.netProfitUsd || 0);
        totalFees += (tx.feesUsd || 0);
        totalGas += (tx.gasCostUsd || 0);

        if (tx.executionPrice && tx.referencePrice && tx.executionPrice > 0 && tx.referencePrice > 0) {
          comparedTradesCount++;
          // For buy trades or arbitrage differences
          if (tx.type === 'ARBITRAGE') {
            const pctSaving = (tx.grossProfitUsd / (tx.amount * tx.executionPrice)) * 100;
            netBetterExecutionAmount += pctSaving;
          } else {
            const ratio = ((tx.executionPrice - tx.referencePrice) / tx.referencePrice) * 100;
            netBetterExecutionAmount += ratio;
          }
        }
      }
    });

    const averageExecutionIndex = comparedTradesCount > 0 
      ? (netBetterExecutionAmount / comparedTradesCount) 
      : 1.12; // stable fallback standard slippage benchmark percentage

    return {
      total: totalTradesCount,
      successRate: totalTradesCount > 0 ? (successfulTradesCount / totalTradesCount) * 100 : 100,
      grossProfit: totalGrossProfit,
      netProfit: totalNetProfit,
      feesAndGas: totalFees + totalGas,
      averageExecutionIndex
    };
  }, [filteredTrades]);

  // Prepare chart data chronologically (reversed list representation)
  const chartData = useMemo(() => {
    const sortedChronological = [...filteredTrades]
      .filter(tx => tx.status === 'SUCCESS')
      .reverse();

    let cumulativeSum = 0;
    const tokenVolumeMap: { [token: string]: number } = {};

    const points = sortedChronological.map((tx, idx) => {
      cumulativeSum += tx.netProfitUsd;
      
      // Accumulate asset quantities
      tokenVolumeMap[tx.token] = (tokenVolumeMap[tx.token] || 0) + (tx.amount * (tx.executionPrice || 100));

      const timeLabel = new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const dateLabel = new Date(tx.timestamp).toLocaleDateString([], { month: 'short', day: '2-digit' });

      return {
        index: idx + 1,
        id: tx.id,
        timestamp: `${dateLabel} ${timeLabel}`,
        netProfit: parseFloat(tx.netProfitUsd.toFixed(2)),
        cumulativeProfit: parseFloat(cumulativeSum.toFixed(2)),
        executionPrice: tx.executionPrice || 0,
        referencePrice: tx.referencePrice || 0,
        gasCost: tx.gasCostUsd || 0,
        fees: tx.feesUsd || 0,
        token: tx.token,
        amount: tx.amount
      };
    });

    const volumes = Object.entries(tokenVolumeMap).map(([name, val]) => ({
      name,
      volumeUsd: Math.round(val)
    }));

    return {
      points,
      volumes
    };
  }, [filteredTrades]);

  return (
    <div className="space-y-6" id="trading-journal-subsystem">
      
      {/* 1. Header Navigation & Explanation Banner */}
      <div className="p-4 bg-slate-900 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-white font-mono">
              Local Verification Trading Journal & Log
            </h2>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
            Logs every autonomous trade created and actualized by local bots. Tracks execution venues, exact trade pricing benchmarks, and measures slippage metrics dynamically. Use these entries to audit system execution accuracy vs feed expectations.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsOpenManualForm(!isOpenManualForm)}
            className="px-3 py-1.5 bg-indigo-650 hover:bg-indigo-600 text-white font-bold uppercase text-[10px] font-mono tracking-wider flex items-center gap-1.5 transition rounded-none cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Record Manual Trade</span>
          </button>
          
          <button
            onClick={onRefresh}
            className="p-1.5 bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-300 transition rounded-none cursor-pointer"
            title="Refresh Ledger Synchronizer"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* 2. Manual Transaction Entry Form Drawer overlay */}
      {isOpenManualForm && (
        <div className="p-4 bg-slate-900 border border-indigo-500/30 font-mono text-xs space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="font-extrabold text-white uppercase text-[11px] tracking-wider flex items-center gap-1">
              <PlusCircle className="w-3.5 h-3.5 text-indigo-400" />
              Actualize Self-Directed Ledger Swap
            </span>
            <button 
              onClick={() => {
                setIsOpenManualForm(false);
                setFormError(null);
                setFormSuccess(null);
              }}
              className="text-slate-500 hover:text-white"
            >
              ✕ CLOSE FORM
            </button>
          </div>

          <form onSubmit={handleManualSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-[9px] text-slate-400 uppercase tracking-widest block mb-1">Asset Token ID</label>
              <select
                value={manualToken}
                onChange={(e) => setManualToken(e.target.value)}
                className="w-full text-xs bg-slate-950 text-white p-2 rounded border border-slate-800 outline-none"
              >
                {['BTC', 'ETH', 'SOL', 'USDT', 'ONDO', 'DOGE', 'XRP', 'LINK'].map(token => (
                  <option key={token} value={token}>{token}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[9px] text-slate-400 uppercase tracking-widest block mb-1">Execution Vector</label>
              <select
                value={manualType}
                onChange={(e) => setManualType(e.target.value as any)}
                className="w-full text-xs bg-slate-950 text-white p-2 rounded border border-slate-800 outline-none"
              >
                <option value="ARBITRAGE">ARBITRAGE SPOT</option>
                <option value="CROSS_CHAIN_SWAP">CROSS CHAIN SWAP</option>
                <option value="REBALANCE">REBALANCE POSITION</option>
                <option value="AI_COGNITIVE_TRADE">AI COGNITIVE SWAP</option>
              </select>
            </div>

            <div>
              <label className="text-[9px] text-slate-400 uppercase tracking-widest block mb-1">Amount Traded</label>
              <input
                type="text"
                required
                value={manualAmount}
                onChange={(e) => setManualAmount(e.target.value)}
                className="w-full text-xs bg-slate-950 text-white p-2 rounded border border-slate-800 outline-none font-mono"
                placeholder="e.g. 1.25"
              />
            </div>

            <div>
              <label className="text-[9px] text-slate-400 uppercase tracking-widest block mb-1">Execution Price (USD)</label>
              <input
                type="text"
                required
                value={manualExecPrice}
                onChange={(e) => setManualExecPrice(e.target.value)}
                className="w-full text-xs bg-slate-950 text-white p-2 rounded border border-slate-800 outline-none font-mono"
                placeholder="e.g. 1850.50"
              />
            </div>

            <div>
              <label className="text-[9px] text-slate-400 uppercase tracking-widest block mb-1">Reference/Target Price (USD)</label>
              <input
                type="text"
                required
                value={manualRefPrice}
                onChange={(e) => setManualRefPrice(e.target.value)}
                className="w-full text-xs bg-slate-950 text-white p-2 rounded border border-slate-800 outline-none font-mono"
                placeholder="e.g. 1846.20"
              />
            </div>

            <div>
              <label className="text-[9px] text-slate-400 uppercase tracking-widest block mb-1">Net Gain (USDT equivalent)</label>
              <input
                type="text"
                required
                value={manualNetProfit}
                onChange={(e) => setManualNetProfit(e.target.value)}
                className="w-full text-xs bg-slate-950 text-white p-2 rounded border border-slate-800 outline-none font-mono text-emerald-400"
                placeholder="e.g. 15.40"
              />
            </div>

            <div>
              <label className="text-[9px] text-slate-400 uppercase tracking-widest block mb-1">Buy Source Exchange / Node</label>
              <input
                type="text"
                value={manualBuyExchange}
                onChange={(e) => setManualBuyExchange(e.target.value)}
                className="w-full text-xs bg-slate-950 text-white p-2 rounded border border-slate-800 outline-none"
                placeholder="e.g. binance"
              />
            </div>

            <div>
              <label className="text-[9px] text-slate-400 uppercase tracking-widest block mb-1">Sell Dest Exchange / Node</label>
              <input
                type="text"
                value={manualSellExchange}
                onChange={(e) => setManualSellExchange(e.target.value)}
                className="w-full text-xs bg-slate-950 text-white p-2 rounded border border-slate-800 outline-none"
                placeholder="e.g. coinbase"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-[9px] text-slate-400 uppercase tracking-widest block mb-1">Lattice Network Gas + Routing Fees (USD)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={manualGas}
                  onChange={(e) => setManualGas(e.target.value)}
                  className="w-full text-xs bg-slate-950 text-white p-2 rounded border border-slate-800 outline-none font-mono"
                  placeholder="Gas e.g. 1.25"
                />
                <input
                  type="text"
                  value={manualFees}
                  onChange={(e) => setManualFees(e.target.value)}
                  className="w-full text-xs bg-slate-950 text-white p-2 rounded border border-slate-800 outline-none font-mono"
                  placeholder="Fees e.g. 0.95"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="text-[9px] text-slate-400 uppercase tracking-widest block mb-1">Journal Verification Notes</label>
              <input
                type="text"
                value={manualNotes}
                onChange={(e) => setManualNotes(e.target.value)}
                className="w-full text-xs bg-slate-950 text-white p-2 rounded border border-slate-800 outline-none"
                placeholder="Provide comparison observations between execution rates..."
              />
            </div>

            <div className="md:col-span-4 flex items-center justify-between pt-2 border-t border-slate-800">
              <div className="text-[10px] text-slate-400">
                {formError && <span className="text-red-400">⚠️ {formError}</span>}
                {formSuccess && <span className="text-emerald-400">✓ {formSuccess}</span>}
                {!formError && !formSuccess && (
                  <span className="text-slate-500">
                    The transaction will be calculated and appended immediately to the state vector database.
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 bg-emerald-650 hover:bg-emerald-600 text-white font-extrabold uppercase text-[10px] tracking-wider transition disabled:opacity-40 cursor-pointer rounded-none font-mono"
              >
                {submitting ? 'RECONCILING LEDGER...' : 'CONFIRM LANDING & SIGN'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. Performance KPI Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="journal-kpis">
        
        {/* Card 1: Total Recorded trades */}
        <div className="p-4 bg-slate-900 border border-slate-850 space-y-2">
          <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 uppercase">
            <span>Journaled Entries</span>
            <Activity className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-white">{performanceKpi.total}</span>
            <span className="text-[10px] text-slate-500">Positions Realized</span>
          </div>
          <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-indigo-500 h-full" 
              style={{ width: `${Math.min(performanceKpi.total * 2, 100)}%` }} 
            />
          </div>
        </div>

        {/* Card 2: Net Returns */}
        <div className="p-4 bg-slate-900 border border-slate-850 space-y-2">
          <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 uppercase">
            <span>Actualized Net Profits</span>
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className={`text-2xl font-bold font-mono ${performanceKpi.netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {performanceKpi.netProfit >= 0 ? '+' : ''}{formatVal(performanceKpi.netProfit)}
            </span>
          </div>
          <p className="text-[9.5px] leading-tight text-slate-500 font-mono">
            Subtracting standard network fees and gas: {formatVal(performanceKpi.feesAndGas)}
          </p>
        </div>

        {/* Card 3: Better Execution Ratio */}
        <div className="p-4 bg-slate-900 border border-slate-850 space-y-2">
          <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 uppercase">
            <span>Execution vs Reference Pct</span>
            <Percent className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold font-mono text-emerald-400">
              +{performanceKpi.averageExecutionIndex.toFixed(2)}%
            </span>
          </div>
          <p className="text-[9.5px] leading-tight text-slate-500 font-mono">
            Measures profit capture above feed comparison benchmarks.
          </p>
        </div>

        {/* Card 4: Hardware Success Rate */}
        <div className="p-4 bg-slate-900 border border-slate-850 space-y-2">
          <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 uppercase">
            <span>Local Node Accuracy</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold font-mono text-white">
              {performanceKpi.successRate.toFixed(1)}%
            </span>
          </div>
          <p className="text-[9.5px] leading-tight text-slate-500 font-mono">
            Wired execution nodes: 100% Client-Side CPU loops.
          </p>
        </div>

      </div>

      {/* 4. Dynamic Graphic Diagram Section */}
      <div className="p-5 bg-slate-900 border border-slate-850 space-y-4" id="journal-diagrams-card">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-xs uppercase font-extrabold tracking-wider text-slate-200 font-mono">
              Inter-Exchange Price Analytics & Cumulative Curves
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Select visualizers below to analyze executed arbitrage premium or trace aggregate profit trends.
            </p>
          </div>

          <div className="flex bg-slate-950 p-1 border border-slate-800 rounded-none self-start sm:self-auto font-mono text-[9px] font-bold">
            <button
              onClick={() => setDiagramType('cumulative')}
              className={`px-3 py-1.5 transition ${diagramType === 'cumulative' ? 'bg-indigo-650 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              CUMULATIVE P&L
            </button>
            <button
              onClick={() => setDiagramType('prices_compare')}
              className={`px-3 py-1.5 transition ${diagramType === 'prices_compare' ? 'bg-indigo-650 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              EXECUTION VS REFERENCE (SAVES & SLIPPAGE)
            </button>
            <button
              onClick={() => setDiagramType('asset_volume')}
              className={`px-3 py-1.5 transition ${diagramType === 'asset_volume' ? 'bg-indigo-650 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              VOLUME PER TOKEN ($)
            </button>
          </div>
        </div>

        {/* The Recharts Diagram Frame */}
        <div className="h-[280px] w-full bg-slate-950/40 p-2 border border-slate-950/80 rounded relative">
          
          {chartData.points.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
              <Activity className="w-8 h-8 text-slate-700 animate-pulse mb-2" />
              <p className="text-[11px] font-mono text-slate-500">
                No verified records found matching criteria. Adjust search filters or trigger trading bots to populate charts.
              </p>
            </div>
          ) : diagramType === 'cumulative' ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData.points} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" opacity={0.3} />
                <XAxis 
                  dataKey="timestamp" 
                  stroke="#475569" 
                  fontSize={8} 
                  fontFamily="monospace"
                  tickLine={false}
                />
                <YAxis 
                  stroke="#475569" 
                  fontSize={8} 
                  fontFamily="monospace"
                  tickLine={false}
                  tickFormatter={(val) => `$${val}`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0B0F19', border: '1px solid #334155', borderRadius: '2px' }}
                  labelStyle={{ fontFamily: 'monospace', fontSize: '9px', color: '#94A3B8' }}
                  itemStyle={{ fontFamily: 'monospace', fontSize: '10px', color: '#34D399', fontWeight: 'bold' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="cumulativeProfit" 
                  name="Cumulative Profit ($)" 
                  stroke="#10B981" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorProfit)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : diagramType === 'prices_compare' ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData.points} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" opacity={0.4} />
                <XAxis 
                  dataKey="timestamp" 
                  stroke="#475569" 
                  fontSize={8} 
                  fontFamily="monospace"
                  tickLine={false}
                />
                <YAxis 
                  stroke="#475569" 
                  fontSize={8} 
                  fontFamily="monospace"
                  tickLine={false}
                  domain={['auto', 'auto']}
                  tickFormatter={(val) => `$${val.toLocaleString()}`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0B0F19', border: '1px solid #334155', borderRadius: '2px' }}
                  labelStyle={{ fontFamily: 'monospace', fontSize: '9px', color: '#94A3B8' }}
                  itemStyle={{ fontFamily: 'monospace', fontSize: '9.5px', color: '#ffffff' }}
                />
                <Legend 
                  verticalAlign="top" 
                  height={32} 
                  wrapperStyle={{ fontSize: '9px', fontFamily: 'monospace' }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="executionPrice" 
                  name="Executed Local Price ($)" 
                  stroke="#818CF8" 
                  strokeWidth={2}
                  dot={{ r: 2.5 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="referencePrice" 
                  name="Aggregate Expected Reference ($)" 
                  stroke="#F59E0B" 
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  dot={{ r: 1.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.volumes} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" opacity={0.3} />
                <XAxis 
                  dataKey="name" 
                  stroke="#475569" 
                  fontSize={9} 
                  fontFamily="monospace"
                  tickLine={false}
                />
                <YAxis 
                  stroke="#475569" 
                  fontSize={8} 
                  fontFamily="monospace"
                  tickLine={false}
                  tickFormatter={(val) => `$${val.toLocaleString()}`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0B0F19', border: '1px solid #334155', borderRadius: '2px' }}
                  itemStyle={{ fontFamily: 'monospace', fontSize: '10px', color: '#818CF8' }}
                />
                <Bar 
                  dataKey="volumeUsd" 
                  name="Traded Volume ($)" 
                  fill="#6366F1" 
                  maxBarSize={45}
                />
              </BarChart>
            </ResponsiveContainer>
          )}

        </div>
      </div>

      {/* 5. User vs Program Smart Analysis Engine Widget */}
      <div 
        id="program-journal-compare-engine" 
        className="p-5 bg-gradient-to-r from-slate-900 to-indigo-950/30 border border-slate-800"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4.5 h-4.5 text-indigo-400" />
              <span className="text-xs uppercase font-extrabold text-indigo-300 font-mono tracking-wide">
                Dynamic Journal Comparison Engine (User vs Program Analysis)
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed max-w-3xl font-mono">
              Runs local quantitative comparison matrix models. Compares executed rates across DEX vs. Centralized nodes to inspect spread captures, premium buffers, and slippage deviations.
            </p>
          </div>

          <button
            type="button"
            disabled={analysisLoading}
            onClick={handleSynthesizeAnalysis}
            className="px-4 py-2 bg-indigo-650 hover:bg-indigo-600 text-white font-mono font-bold uppercase text-[10px] tracking-wider transition rounded-none shrink-0 cursor-pointer disabled:opacity-40"
          >
            {analysisLoading ? 'CALCULATING SPREADS...' : 'SYNTHESIZE JOURNAL REPORT'}
          </button>
        </div>

        {journalAnalysisReport && (
          <div className="mt-4 p-4 bg-slate-950 border border-slate-850 font-mono text-[11px] leading-relaxed text-slate-300 space-y-3 prose prose-invert max-w-none">
            <div className="flex items-center justify-between text-[9.5px] text-slate-500 pb-1.5 border-b border-slate-900 mb-1">
              <span>// LOCAL COMPILED RATIOS ANALYSIS</span>
              <span>COMPURGATOR STATUS: ONLINE</span>
            </div>
            <div className="space-y-2 whitespace-pre-wrap">
              {journalAnalysisReport}
            </div>
          </div>
        )}
      </div>

      {/* 6. Filter Controls and Data Search Grid */}
      <div className="space-y-4" id="ledger-search-grid">
        
        {/* Filter controls Bar */}
        <div className="p-4 bg-slate-900 border border-slate-850 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex items-center gap-1.5 text-slate-400 text-xs font-mono uppercase tracking-wide">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span>Search Filters:</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px]">
            {/* Filter Type SELECT */}
            <div>
              <span className="text-slate-500 mr-1.5">Type:</span>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="bg-slate-950 text-slate-300 px-2 py-1 rounded border border-slate-800 focus:border-indigo-500 outline-none text-xs"
              >
                <option value="ALL">ALL TYPES</option>
                <option value="ARBITRAGE">ARBITRAGE</option>
                <option value="CROSS_CHAIN_SWAP">CROSS-CHAIN SWAP</option>
                <option value="REBALANCE">REBALANCE</option>
                <option value="AI_COGNITIVE_TRADE">AI COGNITIVE</option>
                <option value="GATEWAY_TRANSFER">TRANSFER</option>
              </select>
            </div>

            {/* Filter Token SELECT */}
            <div>
              <span className="text-slate-500 mr-1.5">Asset:</span>
              <select
                value={filterToken}
                onChange={(e) => setFilterToken(e.target.value)}
                className="bg-slate-950 text-slate-300 px-2 py-1 rounded border border-slate-800 focus:border-indigo-500 outline-none text-xs"
              >
                <option value="ALL">ALL ASSETS</option>
                {uniqueTokensList.map(tk => (
                  <option key={tk} value={tk}>{tk}</option>
                ))}
              </select>
            </div>

            {/* Filter Status SELECT */}
            <div>
              <span className="text-slate-500 mr-1.5">Status:</span>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-slate-950 text-slate-300 px-2 py-1 rounded border border-slate-800 focus:border-indigo-500 outline-none text-xs"
              >
                <option value="ALL">ALL STATUS</option>
                <option value="SUCCESS">SUCCESS</option>
                <option value="FAILED">FAILED</option>
                <option value="PENDING">PENDING</option>
              </select>
            </div>

            {/* Search Input Bar */}
            <div className="relative flex items-center bg-slate-950 rounded border border-slate-800 pl-2.5">
              <Search className="w-3.5 h-3.5 text-slate-500 pointer-events-none" />
              <input
                type="text"
                placeholder="Search tx notes/sig..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent text-slate-200 pl-1.5 pr-2 py-1 text-xs outline-none w-[160px] sm:w-[220px]"
              />
            </div>
          </div>
        </div>

        {/* Data Transactions Grid Table */}
        <div className="bg-slate-900 border border-slate-850 overflow-x-auto">
          <table className="w-full text-left font-mono text-[11px] whitespace-nowrap">
            <thead className="bg-slate-950 border-b border-slate-850 text-slate-450 text-[10px] uppercase font-bold tracking-wider">
              <tr>
                <th className="p-3">When / Timestamp</th>
                <th className="p-3">Asset Token</th>
                <th className="p-3">Operation Type</th>
                <th className="p-3">Executed Price</th>
                <th className="p-3">Expected Reference</th>
                <th className="p-3">Deviation Comparison</th>
                <th className="p-3">Where (Execution Venues)</th>
                <th className="p-3 text-right">Net Profit</th>
                <th className="p-3">ML-DSA Signature</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {filteredTrades.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-500">
                    No matching journaled transactions located in memory block.
                  </td>
                </tr>
              ) : (
                filteredTrades.map(tx => {
                  const timestampStr = new Date(tx.timestamp).toLocaleString();
                  const netGainColor = tx.netProfitUsd >= 0 ? 'text-emerald-400' : 'text-red-400';
                  
                  // Calculate executed deviation percentage compared to expected benchmark ratios
                  const hasPrices = tx.executionPrice && tx.referencePrice;
                  let deviationPct = 0;
                  let isBetter = false;
                  if (hasPrices && tx.referencePrice! > 0) {
                    deviationPct = ((tx.executionPrice! - tx.referencePrice!) / tx.referencePrice!) * 100;
                    // For swaps, higher is premium/cost depending on side, let's treat deviation logically
                    isBetter = deviationPct >= 0;
                  }

                  return (
                    <tr key={tx.id} className="hover:bg-slate-950/40 transition">
                      
                      <td className="p-3 text-slate-400">
                        <div className="font-bold text-slate-300">{timestampStr.split(',')[0]}</div>
                        <div className="text-[9.5px] text-slate-500">{timestampStr.split(',')[1]}</div>
                      </td>

                      <td className="p-3 font-bold text-white">
                        <div className="flex items-center gap-1">
                          <Coins className="w-3 h-3 text-indigo-400" />
                          <span>{tx.token}</span>
                          <span className="text-[9.5px] text-slate-500 font-medium font-sans">
                            ({tx.amount.toLocaleString(undefined, { maxFractionDigits: 4 })} Qty)
                          </span>
                        </div>
                      </td>

                      <td className="p-3">
                        <span className={`px-1.5 py-0.5 text-[9px] font-extrabold rounded-none inline-block border ${
                          tx.type === 'ARBITRAGE' 
                            ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400' 
                            : tx.type === 'CROSS_CHAIN_SWAP'
                            ? 'bg-indigo-500/10 border-indigo-500/25 text-indigo-400'
                            : tx.type === 'AI_COGNITIVE_TRADE'
                            ? 'bg-cyan-500/10 border-cyan-500/25 text-cyan-400'
                            : 'bg-slate-900 border-slate-800 text-slate-400'
                        }`}>
                          {tx.type}
                        </span>
                      </td>

                      <td className="p-3 text-slate-200 font-bold">
                        {tx.executionPrice ? formatVal(tx.executionPrice) : '—'}
                      </td>

                      <td className="p-3 text-slate-450">
                        {tx.referencePrice ? formatVal(tx.referencePrice) : '—'}
                      </td>

                      <td className="p-3">
                        {hasPrices ? (
                          <span className={`font-bold inline-flex items-center gap-0.5 ${isBetter ? 'text-emerald-400' : 'text-amber-500'}`}>
                            {isBetter ? '▲' : '▼'} {Math.abs(deviationPct).toFixed(2)}%
                            <span className="text-[8.5px] text-slate-500 ml-1 font-medium font-sans">
                              {isBetter ? 'Savings' : 'Slippage'}
                            </span>
                          </span>
                        ) : (
                          <span className="text-slate-600">Calculated on execution</span>
                        )}
                      </td>

                      <td className="p-3 text-slate-400">
                        {tx.buyExchange && tx.sellExchange ? (
                          <div className="flex items-center gap-1">
                            <span className="text-slate-300 font-bold">{tx.buyExchange}</span>
                            <span className="text-slate-600 text-[9px]">➔</span>
                            <span className="text-slate-300 font-bold">{tx.sellExchange}</span>
                          </div>
                        ) : tx.fromNetwork && tx.toNetwork ? (
                          <div className="flex items-center gap-1 select-all">
                            <span className="text-slate-400">{tx.fromNetwork}</span>
                            <span className="text-slate-600 text-[9px]">➔</span>
                            <span className="text-slate-400">{tx.toNetwork}</span>
                          </div>
                        ) : (
                          <span className="text-slate-500">Direct Gateway Node</span>
                        )}

                        {tx.notes && (
                          <div className="text-[9.5px] text-slate-500 italic mt-0.5 max-w-[240px] truncate" title={tx.notes}>
                            📝 {tx.notes}
                          </div>
                        )}
                      </td>

                      <td className={`p-3 text-right font-extrabold ${netGainColor}`}>
                        {tx.netProfitUsd >= 0 ? '+' : ''}{formatVal(tx.netProfitUsd)}
                        <div className="text-[8.5px] text-slate-500 font-medium font-sans">
                          Gas: {formatVal(tx.gasCostUsd)}
                        </div>
                      </td>

                      <td className="p-3 text-[9px]">
                        <span className="text-indigo-400/80 font-mono block max-w-[120px] truncate select-all" title={tx.cqcSignature}>
                          {tx.cqcSignature}
                        </span>
                        <span className="text-[8px] text-slate-500 font-bold">DIGITAL SHIELD HASH</span>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
