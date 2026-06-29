/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Brain, 
  TrendingUp, 
  RefreshCw, 
  Lock, 
  HelpCircle, 
  Info,
  Shield,
  Clock,
  ShieldAlert
} from 'lucide-react';
import { GasFeeInfo, PortfoliosState } from '../types';

interface GeminiAdvisorProps {
  gasRates: GasFeeInfo[];
  portfolio: PortfoliosState;
  tradeCount: number;
  pqcVerificationStatus?: 'verified' | 'failed' | 'authenticating';
  pqcAlerts?: string[];
  isPqcCompromised?: boolean;
  setIsPqcCompromised?: (val: boolean) => void;
}

export default function GeminiAdvisor({ 
  gasRates, 
  portfolio, 
  tradeCount,
  pqcVerificationStatus = 'verified',
  pqcAlerts = [],
  isPqcCompromised = false,
  setIsPqcCompromised
}: GeminiAdvisorProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [advisorText, setAdvisorText] = useState<string>('');
  const [lastRefreshed, setLastRefreshed] = useState<string>('');

  async function fetchGeminiAnalysis(isAuto = false) {
    setLoading(true);
    try {
      const response = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentCongestion: gasRates.map(g => ({ network: g.networkName, gwei: g.baseFeeGwei, usd: g.swapCostUsd })),
          holdings: portfolio.totalUsdValue,
          tradeCount
        })
      });

      const data = await response.json();
      setAdvisorText(data.analysis || 'No analysis could be gathered at this time.');
      setLastRefreshed(new Date().toLocaleTimeString());
    } catch(err) {
      console.error(err);
      setAdvisorText('### **Offline Security Advisory**\nUnable to reach server proxy. Please verify your GEMINI_API_KEY inside AI Studio settings.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchGeminiAnalysis(true);
  }, []);

  // A light-weight parser that can convert markdown headers, bullet points, and strong nodes into elegant JSX elements
  function parseAdvisoryToJSX(text: string) {
    if (!text) return null;
    
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      const trimmed = line.trim();
      
      // Blockquotes
      if (trimmed.startsWith('>')) {
        const rawContent = trimmed.replace(/^>\s*/, '');
        return (
          <blockquote key={idx} className="p-2 bg-amber-500/10 border-l-2 border-amber-500 text-[11px] font-mono text-amber-350 leading-relaxed my-2">
            {renderLineWithInlineFormatting(rawContent)}
          </blockquote>
        );
      }

      // H3 headers
      if (trimmed.startsWith('###')) {
        return (
          <h4 key={idx} className="text-xs font-bold text-white mt-5 mb-2.5 font-mono uppercase tracking-wider border-l-2 border-indigo-500 pl-2">
            {trimmed.replace(/###\s*/, '').replace(/\*\*/g, '')}
          </h4>
        );
      }
      
      // H4 headers
      if (trimmed.startsWith('####')) {
        return (
          <h5 key={idx} className="text-xs font-bold text-indigo-400 mt-4 mb-2 font-mono uppercase tracking-widest">
            {trimmed.replace(/####\s*/, '').replace(/\*\*/g, '')}
          </h5>
        );
      }

      // H2 headers
      if (trimmed.startsWith('##')) {
        return (
          <h3 key={idx} className="text-sm font-bold text-indigo-300 mt-6 mb-3 border-b border-slate-800 pb-2 font-mono uppercase">
            {trimmed.replace(/##\s*/, '').replace(/\*\*/g, '')}
          </h3>
        );
      }

      // Bullet points
      if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
        const rawContent = trimmed.replace(/^[-*]\s*/, '');
        return (
          <li key={idx} className="text-xs font-mono text-slate-300 leading-relaxed ml-4 list-disc pl-1 mb-2">
            {renderLineWithInlineFormatting(rawContent)}
          </li>
        );
      }

      // Regular text or empty spacer
      if (trimmed === '') return <div key={idx} className="h-2" />;

      return (
        <p key={idx} className="text-xs font-mono text-slate-350 leading-relaxed mb-3">
          {renderLineWithInlineFormatting(trimmed)}
        </p>
      );
    });
  }

  // Parses inline bolding (e.g. **text**)
  function renderLineWithInlineFormatting(line: string) {
    const parts = line.split('**');
    if (parts.length <= 1) return line;

    return parts.map((part, i) => {
      // Every odd element was enclosed in **
      if (i % 2 === 1) {
        return <strong key={i} className="text-indigo-400 font-bold">{part}</strong>;
      }
      return part;
    });
  }

  return (
    <div className="bg-slate-900/55 border border-slate-800/90 rounded-none p-6 shadow-xl animate-fadeIn" id="gemini-advisor-root">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-5 pb-4 border-b border-slate-800 gap-4">
        <div>
          <span className="text-[10px] font-mono font-bold text-indigo-400 tracking-widest uppercase block mb-1">
            // QUANTITATIVE ADVISORY ENGINE
          </span>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Brain className="w-5 h-5 text-indigo-400" />
            AI Market Advisory & Risk Modeler
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {lastRefreshed && (
            <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Recalculated: {lastRefreshed}
            </span>
          )}
          <button
            onClick={() => fetchGeminiAnalysis()}
            disabled={loading}
            className="p-2 rounded-none bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-505 hover:bg-indigo-500/15 transition cursor-pointer flex items-center gap-1.5 text-xs font-mono font-bold"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
            REFRESH AUDIT
          </button>
        </div>
      </div>

      {/* PQC Hardening Dashboard status banner holding the simulate integrity threat toggle */}
      <div className="mb-5 p-4 bg-slate-950 border border-slate-800 rounded-none flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10.5px] uppercase font-bold text-slate-300 flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-indigo-400" /> CQC-PQC Shield Matrix (CRYSTALS)
            </span>
            <span className={`px-1.5 py-0.5 text-[9px] font-bold uppercase rounded-none border ${
              pqcVerificationStatus === 'failed' 
                ? 'bg-rose-500/15 text-rose-400 border-rose-550 border-rose-500/25 animate-pulse' 
                : 'bg-emerald-500/15 text-emerald-400 border-emerald-550 border-emerald-500/25'
            }`}>
              {pqcVerificationStatus === 'failed' ? 'UN-AUTHENTICATED' : 'ACTIVE / ENCAPSULATED'}
            </span>
          </div>
          <p className="text-slate-400 leading-relaxed text-[10.5px]">
            Incoming market price feeds are actively verified for authenticity against MitM intrusion vectors via Kyber-768 key encapsulation and Dilithium-5 cryptographic signatures.
          </p>
        </div>
        
        {setIsPqcCompromised && (
          <label className="flex items-center gap-2.5 cursor-pointer select-none bg-slate-900 border border-slate-800 hover:border-indigo-550 hover:border-indigo-500/55 p-2 transition duration-200">
            <input 
              type="checkbox" 
              checked={!!isPqcCompromised}
              onChange={(e) => setIsPqcCompromised(e.target.checked)}
              className="accent-indigo-500 cursor-pointer h-3.5 w-3.5 shrink-0"
            />
            <div className="text-left font-mono">
              <span className="text-white block font-bold text-[9.5px]">CORRUPT PQC SIGNATURE</span>
              <span className="text-[8.5px] text-slate-550 block">Simulate MitM spoofing vector</span>
            </div>
          </label>
        )}
      </div>

      {/* ⚠️ HIGH PRIORITY PQC ALERT PANEL */}
      {pqcVerificationStatus === 'failed' && (
        <div className="mb-5 p-4 border border-rose-500/35 bg-rose-500/10 rounded-none text-rose-400 font-mono animate-fadeIn">
          <div className="flex items-center gap-2 mb-2 text-rose-400 font-bold">
            <ShieldAlert className="w-5 h-5 text-rose-500 animate-bounce shrink-0" />
            <span className="text-xs tracking-widest uppercase">// QUANTUM TRANSACTIONAL THREAT ALERT (CQC VERIFY ENVELOPE)</span>
          </div>
          <p className="text-[11px] leading-relaxed mb-3">
            CRYPTOGRAPHIC INTEGRITY VIOLATION: Input live rate packet rejected during active post-quantum peer checks. 
            Dilithium-5 lattice signature failed matching or Kyber-768 ciphertext decapsulation rejected. 
            The system is warning that pricing feeds could be altered!
          </p>
          <div className="p-2.5 bg-slate-950 border border-rose-955 border-rose-500/20 rounded-none">
            <span className="text-[9px] text-rose-400 uppercase block font-bold mb-1.5">🚨 Threat Diagnostic Log Entries:</span>
            <div className="max-h-[85px] overflow-y-auto space-y-1.5 text-[10px] text-slate-300">
              {pqcAlerts && pqcAlerts.length > 0 ? pqcAlerts.map((alt, ai) => (
                <div key={ai} className="border-l border-rose-500/40 pl-2 leading-relaxed font-mono">
                  {alt}
                </div>
              )) : (
                <p className="text-slate-500 italic">No packet log entries available.</p>
              )}
            </div>
          </div>
        </div>
      )}

      <p className="text-xs text-slate-400 font-mono leading-relaxed mb-4">
        This advisor connects directly to Gemini Generative models to compute real-time risk weights. It parses exchange rate gaps, liquidity fee structures, network gas levels, and API handshake parameters to synthesize trading models.
      </p>

      {/* Report area */}
      <div className="p-5 rounded-none border border-slate-850 bg-slate-950/50 relative overflow-hidden min-h-[220px]">
        {loading ? (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex flex-col items-center justify-center space-y-3 z-10">
            <Brain className="w-8 h-8 text-indigo-500 animate-pulse" />
            <p className="text-xs font-mono text-slate-400 animate-pulse">Running Monte Carlo simulations and LLM portfolio validation...</p>
            <span className="h-1 w-32 bg-slate-800 rounded-none overflow-hidden block">
              <span className="bg-indigo-500 h-full rounded-none animate-progress-mock w-2/3" />
            </span>
          </div>
        ) : null}

        <div className="prose prose-invert max-w-none">
          {parseAdvisoryToJSX(advisorText)}
        </div>
      </div>

      {/* Security notice disclaimer */}
      <div className="p-3 bg-slate-950 rounded-none border border-slate-850/60 mt-5 flex items-start gap-2.5 text-[10.5px] font-mono text-slate-500 leading-normal">
        <Shield className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
        <div>
          <span className="text-indigo-400 font-bold font-mono">WORKSPACE DATA BOUNDARY SECURE:</span>
          <p className="font-mono text-[10.5px] mt-0.5 leading-relaxed">
            All AI-derived analysis metrics are kept private. Advisory reports can be read and reviewed dynamically inside this sandboxed terminal with absolute confidentiality and no external tracking databases.
          </p>
        </div>
      </div>

    </div>
  );
}
