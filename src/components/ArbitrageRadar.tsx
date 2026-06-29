/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  ArrowRight, 
  AlertTriangle, 
  Coins, 
  Settings, 
  Zap, 
  RefreshCw, 
  ShieldAlert, 
  CheckCircle2, 
  Lock
} from 'lucide-react';
import { ExchangePrices, ArbitrageOpportunity, GasFeeInfo, PortfoliosState } from '../types';

interface ArbitrageRadarProps {
  exchanges: ExchangePrices[];
  opportunities: ArbitrageOpportunity[];
  gasRates: GasFeeInfo[];
  portfolio: PortfoliosState;
  onRefresh: () => void;
  onExecuteSwap: (payload: any) => Promise<boolean>;
  loading: boolean;
  formatVal?: (usd: number) => string;
  selectedToken?: string;
  setSelectedToken?: (tk: string) => void;
  pqcVerificationStatus?: 'verified' | 'failed' | 'authenticating';
}

export default function ArbitrageRadar({
  exchanges,
  opportunities,
  gasRates,
  portfolio,
  onRefresh,
  onExecuteSwap,
  loading,
  formatVal = (v) => `$${v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`,
  selectedToken: propSelectedToken,
  setSelectedToken: propSetSelectedToken,
  pqcVerificationStatus = 'verified'
}: ArbitrageRadarProps) {
  const [localSelectedToken, setLocalSelectedToken] = useState<string>('BTC');
  const selectedToken = propSelectedToken || localSelectedToken;
  const setSelectedToken = propSetSelectedToken || setLocalSelectedToken;
  
  const [selectedOppId, setSelectedOppId] = useState<string | null>(null);
  const [executingTx, setExecutingTx] = useState<boolean>(false);
  const [txSuccess, setTxSuccess] = useState<string | null>(null);
  const [txError, setTxError] = useState<string | null>(null);
  const [tradingQtyUsd, setTradingQtyUsd] = useState<number>(1500);

  // Auto-select best opportunity for selected token
  useEffect(() => {
    const matchingOpps = opportunities.filter(o => o.token === selectedToken);
    if (matchingOpps.length > 0) {
      setSelectedOppId(matchingOpps[0].id);
    } else {
      setSelectedOppId(null);
    }
  }, [selectedToken, opportunities]);

  const tokens = ['BTC', 'ETH', 'SOL', 'XRP', 'LINK', 'BNB', 'ADA', 'DOT', 'XLM', 'QUANT', 'ALGO', 'XDC', 'HBAR', 'AVAX', 'ATOM', 'ONDO', 'DOGE', 'SHIB', 'LTC', 'MATIC'];

  const matchedOpp = opportunities.find(o => o.id === selectedOppId);

  async function handleInstantTradeExecute() {
    if (!matchedOpp) return;
    setExecutingTx(true);
    setTxSuccess(null);
    setTxError(null);

    // Calculate actual swap properties relative to tradingQtyUsd
    const scaleFactor = tradingQtyUsd / 1500; // Opp calculations bases on 1500 USD reference
    const actualQty = (tradingQtyUsd / matchedOpp.buyPrice);
    const netProfitUsd = matchedOpp.netSpread * (tradingQtyUsd / 100);

    const payload = {
      type: 'ARBITRAGE',
      token: matchedOpp.token,
      buyExchange: matchedOpp.buyExchange,
      sellExchange: matchedOpp.sellExchange,
      amount: actualQty,
      gasCostUsd: matchedOpp.routeGasCostUsd,
      feesUsd: tradingQtyUsd * 0.001 * 2, // 0.1% spot fee per leg
      netProfitUsd: parseFloat(netProfitUsd.toFixed(2))
    };

    try {
      const ok = await onExecuteSwap(payload);
      if (ok) {
        setTxSuccess(`Arbitrage trade executed successfully! Dynamic spread of +${matchedOpp.netSpread.toFixed(3)}% captured. Profit of ${formatVal(netProfitUsd)} credited to simulated balance.`);
        setTimeout(() => setTxSuccess(null), 8000);
      }
    } catch (err: any) {
      console.error(err);
      setTxError(err?.message || "Execution verification mismatch. Please link API key.");
      setTimeout(() => setTxError(null), 8000);
    } finally {
      setExecutingTx(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn" id="arbitrage-radar-root">
      {/* 1. EXCHANGE PRICING MATRIX GRID (2 COLS LARGE) */}
      <div className="lg:col-span-2 bg-slate-900/55 border border-slate-800/90 rounded-none p-6 flex flex-col shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 pb-4 border-b border-slate-800 gap-4">
          <div>
            <span className="text-[10px] font-mono font-bold text-indigo-450 text-indigo-450 text-indigo-400 tracking-widest uppercase block mb-1">
              // SPOT COMPARE ENGINE
            </span>
            <h2 className="text-lg font-bold text-white flex items-center gap-2 tracking-tight">
              <Coins className="w-4 h-4 text-indigo-400" />
              Real-Time Cross-Exchange Matrix
            </h2>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={onRefresh}
              disabled={loading}
              className="px-3 py-1.5 rounded-none bg-slate-850 border border-slate-750 hover:bg-slate-800 text-slate-300 hover:text-white transition duration-150 disabled:opacity-50 flex items-center gap-1.5 text-xs font-mono cursor-pointer"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
              RE-SYNC TICKERS
            </button>
          </div>
        </div>

        {pqcVerificationStatus === 'failed' && (
          <div className="mb-5 p-4 border border-rose-500/35 bg-rose-500/10 rounded-none text-rose-400 font-mono text-xs flex items-start gap-3 animate-fadeIn">
            <ShieldAlert className="w-5 h-5 text-rose-500 mt-0.5 shrink-0 animate-bounce" />
            <div className="space-y-1">
              <span className="font-bold text-rose-400 uppercase tracking-widest block text-[10.5px]">⚠️ ATTENTION OPERATOR: POST-QUANTUM VERIFICATION FAILURE</span>
              <p className="text-slate-350 leading-relaxed text-[11px]">
                The incoming live ticker feed failed CRYSTALS Dilithium-5 digital signature validation and Kyber-768 ciphertext key decapsulation. 
                Data integrity state is flagged as <span className="text-rose-400 font-bold underline">UN-AUTHENTICATED</span>. High probability of MitM price injection attack. Check details in "AI Risk Assistant" tab.
              </p>
            </div>
          </div>
        )}

        {/* Token selection pills */}
        <div className="flex flex-wrap gap-1.5 mb-6">
          {tokens.map((t) => {
            const hasAnOpp = opportunities.some(o => o.token === t);
            return (
              <button
                key={t}
                onClick={() => setSelectedToken(t)}
                className={`px-3 py-1.5 rounded-none text-xs font-mono transition-all duration-150 relative overflow-hidden cursor-pointer ${
                  selectedToken === t
                    ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/40 font-bold'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850/50'
                }`}
              >
                {t}
                {hasAnOpp && (
                  <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                )}
              </button>
            );
          })}
        </div>

        {/* Interactive Pricing Grid */}
        <div className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950/40">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="bg-slate-800/40 text-slate-400 uppercase tracking-widest text-[10px] border-b border-slate-800">
                <th className="py-4 px-4 font-semibold text-slate-300">Exchange (Maker / Taker)</th>
                <th className="py-4 px-4 font-semibold text-right text-emerald-450 text-emerald-400">Best Bid (Depth)</th>
                <th className="py-4 px-4 font-semibold text-right text-rose-450 text-rose-400">Best Ask (Depth)</th>
                <th className="py-4 px-4 font-semibold text-right text-slate-300">Spreads (vs Base)</th>
                <th className="py-4 px-4 font-semibold text-right text-slate-300">Liquidity Index</th>
                <th className="py-4 px-4 font-semibold text-center text-slate-300">API Handshake</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {exchanges.map((ex) => {
                const tokenPrice = ex.prices[selectedToken] || 0;
                const tokenBid = ex.bids ? (ex.bids[selectedToken] || tokenPrice * 0.9995) : tokenPrice * 0.9995;
                const tokenAsk = ex.asks ? (ex.asks[selectedToken] || tokenPrice * 1.0005) : tokenPrice * 1.0005;
                const isConfigured = !!portfolio.exchanges[ex.exchangeId];
                const isQuantum = portfolio.exchanges[ex.exchangeId]?.isQuantumHardened;
                const basePrice = ex.prices[selectedToken] || 1;
                // Calculate percentage deviation against Binance as basis
                const binancePrice = exchanges.find(e => e.exchangeId === 'binance')?.prices[selectedToken] || basePrice;
                const devPercent = ((tokenPrice - binancePrice) / binancePrice) * 100;

                return (
                  <tr key={ex.exchangeId} className="hover:bg-slate-800/20 group transition duration-150">
                    <td className="py-3 px-4 font-sans font-medium text-slate-200">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-100">{ex.exchangeName}</span>
                        <span className="text-[10px] font-mono text-slate-500 px-1 bg-slate-800 rounded">
                          {(ex.fees.maker * 100).toFixed(2)}%/{(ex.fees.taker * 100).toFixed(2)}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-emerald-400 font-mono text-sm">
                      {formatVal(tokenBid)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-rose-400 font-mono text-sm">
                      {formatVal(tokenAsk)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {devPercent === 0 ? (
                        <span className="text-slate-500 text-xs">Baseline</span>
                      ) : devPercent > 0 ? (
                        <span className="text-emerald-400 font-bold font-mono">+{devPercent.toFixed(2)}%</span>
                      ) : (
                        <span className="text-red-400 font-bold font-mono">{devPercent.toFixed(2)}%</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5 justify-end">
                        <span className="h-1 w-16 bg-slate-800 overflow-hidden block">
                          <span 
                            className="bg-indigo-500 h-full block shadow-[0_0_6px_#6366f1]" 
                            style={{ width: `${ex.liquidityScore}%` }}
                          />
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold">{ex.liquidityScore}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {isQuantum ? (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 text-[9px] font-mono font-bold border border-indigo-500/20 uppercase tracking-wider">
                          <Lock className="w-2 h-2 text-indigo-400" />
                          CQC SEALED
                        </span>
                      ) : isConfigured ? (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-amber-500/10 text-amber-500 text-[9px] font-mono border border-amber-500/20 uppercase tracking-wider">
                          <CheckCircle2 className="w-2 h-2 text-amber-500" />
                          STANDARD
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-slate-800 text-slate-550 text-[9px] font-mono uppercase tracking-wider">
                          UNLINKED
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. LIVE ARBITRAGE SCANNER & TRADE EXECUTOR (1 COL LARGE) */}
      <div className="bg-slate-900/55 border border-slate-800/90 rounded-none p-6 flex flex-col shadow-xl justify-between">
        <div className="flex flex-col h-full justify-between">
          <div>
            <div className="mb-4 pb-2 border-b border-slate-850">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-none bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] font-mono uppercase font-semibold mb-2">
                ⚡ REAL-TIME ARBITRAGE SIGNALS
              </span>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-indigo-400" />
                Atomic Cross-Spread Router
              </h3>
            </div>

            {/* List current opportunities */}
            <div className="space-y-2.5 max-h-[220px] overflow-y-auto mb-4 pr-1">
              {opportunities.filter(o => o.token === selectedToken).length === 0 ? (
                <div className="py-8 text-center bg-slate-950/40 rounded-none border border-slate-850 flex flex-col items-center justify-center">
                  <ShieldAlert className="w-8 h-8 text-slate-600 mb-2" />
                  <p className="text-xs text-slate-400 font-mono">No spreads found of high profit threshold for {selectedToken}</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-1">Maker fees offset the live quote spreads currently.</p>
                </div>
              ) : (
                opportunities
                  .filter(o => o.token === selectedToken)
                  .map((opp) => (
                    <button
                      key={opp.id}
                      onClick={() => setSelectedOppId(opp.id)}
                      className={`text-left w-full p-3 rounded-none flex items-center justify-between border transition duration-150 relative cursor-pointer ${
                        selectedOppId === opp.id
                          ? 'bg-indigo-500/5 border-indigo-500/40 shadow-sm'
                          : 'bg-slate-950/30 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="text-xs">
                          <div className="flex items-center gap-1 font-semibold text-slate-200 uppercase font-sans">
                            <span className="text-emerald-400">{opp.buyExchange}</span>
                            <ArrowRight className="w-3 h-3 text-slate-500" />
                            <span className="text-indigo-400">{opp.sellExchange}</span>
                          </div>
                          <span className="text-[10px] font-mono text-slate-500 block mt-0.5">
                            Gross: +{opp.grossSpread.toFixed(2)}% | Net: +{opp.netSpread.toFixed(3)}%
                          </span>
                        </div>
                      </div>
                      <div className="text-right font-mono">
                        <span className="text-sm font-bold text-indigo-400 block">+{formatVal(opp.netSpread * (tradingQtyUsd / 100))}</span>
                        <span className={`text-[9px] font-bold px-1 rounded-none uppercase ${opp.riskLevel === 'Low' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                          {opp.riskLevel} Risk
                        </span>
                      </div>
                    </button>
                  ))
              )}
            </div>

            {/* Simulated execution parameters */}
            {matchedOpp && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-slate-950/60 rounded-none border border-slate-800 space-y-3"
              >
                <div className="flex justify-between items-center text-[11px] pb-2 border-b border-slate-800">
                  <span className="text-slate-400 uppercase tracking-wider font-mono">Target Asset / Value</span>
                  <span className="font-semibold text-slate-200 font-mono">{matchedOpp.token} Router</span>
                </div>

                {/* Amount input controller */}
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1.5 font-mono uppercase tracking-wider">
                    Trading Capacity Allocation (USD)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="100"
                      min="100"
                      max="10000"
                      value={tradingQtyUsd}
                      onChange={(e) => setTradingQtyUsd(Math.max(100, parseFloat(e.target.value) || 0))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-none px-2.5 py-1.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                    />
                    <div className="flex gap-1">
                      {[1500, 3000].map(v => (
                        <button
                          key={v}
                          onClick={() => setTradingQtyUsd(v)}
                          className={`px-2 py-1 text-[10px] font-mono rounded-none cursor-pointer border ${
                            tradingQtyUsd === v ? 'bg-indigo-500 border-indigo-500 text-white font-bold' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {formatVal(v)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Routing Flow summary */}
                <div className="space-y-1.5 pt-1 text-[11px] font-mono text-slate-400">
                  <div className="flex justify-between items-center text-[10px] text-slate-500">
                    <span>Spot Buy rate on {matchedOpp.buyExchange}:</span>
                    <span className="text-slate-300">{formatVal(matchedOpp.buyPrice)}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-500">
                    <span>Spot Sell rate on {matchedOpp.sellExchange}:</span>
                    <span className="text-slate-300">{formatVal(matchedOpp.sellPrice)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Maker/Taker Dual leg fees:</span>
                    <span className="text-red-400">{formatVal(tradingQtyUsd * 0.001 * 2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Transfer Route withdrawal gas:</span>
                    <span className="text-red-400">{formatVal(matchedOpp.routeGasCostUsd)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-slate-800">
                    <span className="text-xs font-semibold text-slate-300">Net Estimated Profit:</span>
                    <span className="text-sm font-bold text-indigo-400">
                      +{formatVal(matchedOpp.netSpread * (tradingQtyUsd / 100))}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-850">
            {txSuccess && (
              <div className="p-3 mb-3 bg-emerald-500/10 border border-emerald-500/20 rounded-none text-[11px] text-emerald-400 font-medium flex gap-2 font-mono">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>{txSuccess}</span>
              </div>
            )}

            {txError && (
              <div className="p-3 mb-3 bg-rose-500/10 border border-rose-500/20 rounded-none text-[11px] text-rose-400 font-medium flex gap-2 font-mono">
                <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span>{txError}</span>
              </div>
            )}

            <button
              onClick={handleInstantTradeExecute}
              disabled={!matchedOpp || executingTx || !portfolio.exchanges[matchedOpp.buyExchange] || !portfolio.exchanges[matchedOpp.sellExchange]}
              className={`w-full py-3 px-4 rounded-none text-xs font-bold font-mono tracking-wide uppercase transition-all duration-200 flex items-center justify-center gap-2 ${
                !matchedOpp
                  ? 'bg-slate-900 border border-slate-800 text-slate-600 cursor-not-allowed'
                  : !portfolio.exchanges[matchedOpp.buyExchange] || !portfolio.exchanges[matchedOpp.sellExchange]
                  ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20 hover:bg-amber-500/25 cursor-not-allowed text-[11px]'
                  : 'bg-indigo-500 hover:bg-indigo-450 text-white shadow-[0_0_15px_rgba(99,102,241,0.3)] hover:shadow-[0_0_20px_rgba(99,102,241,0.5)] active:translate-y-0.5 cursor-pointer font-bold'
              }`}
            >
              {executingTx ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  HANDSHAKE CONTRACT SIGNING...
                </>
              ) : !matchedOpp ? (
                'SELECT SPREAD CORE'
              ) : !portfolio.exchanges[matchedOpp.buyExchange] || !portfolio.exchanges[matchedOpp.sellExchange] ? (
                <span className="text-center font-semibold text-amber-500 normal-case flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                  Configure API credentials first inside Portfolios
                </span>
              ) : (
                <>
                  <Zap className="w-4 h-4 fill-white text-white" />
                  EXECUTE QUANTUM SWAP ROUTE
                </>
              )}
            </button>
            {matchedOpp && (portfolio.exchanges[matchedOpp.buyExchange] && portfolio.exchanges[matchedOpp.sellExchange]) && (
              <span className="text-[10px] text-slate-600 block text-center mt-2 font-mono">
                Signed automatically with active ML-DSA-87 asymmetric keypair hashes.
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
