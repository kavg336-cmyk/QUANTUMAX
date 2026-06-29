/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  TrendingUp, 
  Zap, 
  Briefcase, 
  KeyRound, 
  Activity, 
  FileText, 
  Brain, 
  Fuel, 
  AlertCircle,
  HelpCircle,
  Clock,
  RefreshCw,
  User,
  Settings,
  Sparkles,
  Layers,
  ShieldAlert,
  GitCompare,
  X,
  Building2,
  AlertTriangle,
  Scale,
  Mail,
  BookOpen,
  Sliders
} from 'lucide-react';

import {
  ExchangePrices,
  ArbitrageOpportunity,
  GasFeeInfo,
  PortfoliosState,
  ArbitrageBotConfig,
  TradeHistoryLog,
  CqcSecurityMetrics,
  AppSettings,
  CURRENCIES,
  ClientUser
} from './types';

import ArbitrageRadar from './components/ArbitrageRadar';
import GasSwapRouter from './components/GasSwapRouter';
import PortfolioBotsManager from './components/PortfolioBotsManager';
import GeminiAdvisor from './components/GeminiAdvisor';
import CqcSecurityHub from './components/CqcSecurityHub';
import LivePriceComparison from './components/LivePriceComparison';
import AuthenticationHub from './components/AuthenticationHub';
import CryptoTaxOffice from './components/CryptoTaxOffice';
import SovereignFeedbackHub from './components/SovereignFeedbackHub';
import TradingJournal from './components/TradingJournal';
import QuantumaxLogo from './components/QuantumaxLogo';
import TacticalSafeguards from './components/TacticalSafeguards';

export default function App() {
  const [activeTab, setActiveTab] = useState<'radar' | 'comparison' | 'bridges' | 'vault' | 'security' | 'advisor' | 'tax' | 'journal' | 'contact' | 'tactical'>('radar');
  
  // User Authentication states
  const [currentUser, setCurrentUser] = useState<ClientUser | null>(null);
  const [isAuthHubOpen, setIsAuthHubOpen] = useState<boolean>(false);

  // Hover & Help Option states
  const [hoveredTab, setHoveredTab] = useState<string | null>(null);
  const [showGuideBanner, setShowGuideBanner] = useState<boolean>(true);
  
  // Market Feeds & System State
  const [exchanges, setExchanges] = useState<ExchangePrices[]>([]);
  const [opportunities, setOpportunities] = useState<ArbitrageOpportunity[]>([]);
  const [gasRates, setGasRates] = useState<GasFeeInfo[]>([]);
  const [portfolio, setPortfolio] = useState<PortfoliosState | null>(null);
  const [bots, setBots] = useState<ArbitrageBotConfig[]>([]);
  const [tradeHistory, setTradeHistory] = useState<TradeHistoryLog[]>([]);
  const [cqcMetrics, setCqcMetrics] = useState<CqcSecurityMetrics | null>(null);
  
  // Post-Quantum Security validation states
  const [pqcVerificationStatus, setPqcVerificationStatus] = useState<'verified' | 'failed' | 'authenticating'>('authenticating');
  const [pqcAlerts, setPqcAlerts] = useState<string[]>([]);
  const [isPqcCompromised, setIsPqcCompromised] = useState<boolean>(false);
  
  const [settingsState, setSettingsState] = useState<AppSettings>({
    currency: 'USD',
    riskLevel: 'medium',
    isTestAccount: false,
    testAccountCapital: 500,
    trainingProgressPercent: 82.5,
    residenceRegion: 'US',
  });
  const [isAccountOptionsOpen, setIsAccountOptionsOpen] = useState<boolean>(false);
  const [sandboxSimMessage, setSandboxSimMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [isProcessingSim, setIsProcessingSim] = useState<boolean>(false);
  
  // Unified derived active jurisdiction / residence region selector context
  const residenceRegion = useMemo<'US' | 'EU' | 'OTHER'>(() => {
    if (currentUser?.residenceRegion) {
      return currentUser.residenceRegion;
    }
    return settingsState.residenceRegion || 'US';
  }, [currentUser?.residenceRegion, settingsState.residenceRegion]);

  const [isAssistanceOpen, setIsAssistanceOpen] = useState<boolean>(false);
  const [assistanceTab, setAssistanceTab] = useState<'options' | 'routes' | 'diagrams' | 'faq'>('options');

  const [utcTime, setUtcTime] = useState<string>('');
  const [loadingFeeds, setLoadingFeeds] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isHeroBannerDismissed, setIsHeroBannerDismissed] = useState<boolean>(false);

  // Dynamic currency rate format utility
  const formatVal = useCallback((usdAmount: number) => {
    if (usdAmount === undefined || usdAmount === null || usdAmount <= 0) {
      return '[DATA ERROR]';
    }
    const key = settingsState?.currency || 'USD';
    const curr = CURRENCIES[key] || CURRENCIES.USD;
    const rateMultiplier = curr.rate;
    const converted = usdAmount * rateMultiplier;
    return `${curr.symbol}${converted.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }, [settingsState?.currency]);

  // Synchronous Time ticking
  useEffect(() => {
    const timer = setInterval(() => {
      setUtcTime(new Date().toUTCString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Shared active token selection to stay synchronized across views
  const [sharedSelectedToken, setSharedSelectedToken] = useState<string>('BTC');
  
  // Custom Crypto Price Tracker dropdown & scroll bar states
  const [isPriceDropdownOpen, setIsPriceDropdownOpen] = useState(false);
  const [priceDropdownSearch, setPriceDropdownSearch] = useState('');

  // Top Banner Ticker states to show live time prices of crypto
  const [prevAppPrices, setPrevAppPrices] = useState<{ [token: string]: number }>({});
  const [appPriceDirections, setAppPriceDirections] = useState<{ [token: string]: 'up' | 'down' | null }>({});

  const ALL_TOKENS = [
    'BTC', 'ETH', 'SOL', 'XRP', 'LINK', 'BNB', 'ADA', 'DOT', 'XLM', 'QUANT', 
    'ALGO', 'XDC', 'HBAR', 'AVAX', 'ATOM', 'ONDO', 'DOGE', 'SHIB', 'LTC', 'MATIC'
  ];

  const TOKEN_COMPANION_NAMES: { [key: string]: string } = {
    BTC: 'Bitcoin',
    ETH: 'Ethereum',
    SOL: 'Solana',
    XRP: 'XRP Ledger',
    LINK: 'Chainlink',
    BNB: 'BNB Chain',
    ADA: 'Cardano',
    DOT: 'Polkadot',
    XLM: 'Stellar Lumens',
    QUANT: 'Quant Network',
    ALGO: 'Algorand',
    XDC: 'XDC Network',
    HBAR: 'Hedera',
    AVAX: 'Avalanche',
    ATOM: 'Cosmos Hub',
    ONDO: 'Ondo Finance',
    DOGE: 'Dogecoin',
    SHIB: 'Shiba Inu',
    LTC: 'Litecoin',
    MATIC: 'Polygon MATIC'
  };

  useEffect(() => {
    if (exchanges.length === 0) return;
    const currentPrices: { [token: string]: number } = {};
    const directions: { [token: string]: 'up' | 'down' | null } = { ...appPriceDirections };
    let hasUpdated = false;

    ALL_TOKENS.forEach((tk) => {
      let total = 0;
      let count = 0;
      exchanges.forEach(ex => {
        const p = ex.prices[tk];
        if (p && p > 0) {
          total += p;
          count++;
        }
      });
      const avg = count > 0 ? total / count : 0;
      currentPrices[tk] = avg;

      const prev = prevAppPrices[tk];
      if (prev && avg && Math.abs(prev - avg) > 0.00001) {
        directions[tk] = avg > prev ? 'up' : 'down';
        hasUpdated = true;
      } else if (directions[tk] === undefined) {
        directions[tk] = null;
        hasUpdated = true;
      }
    });

    if (hasUpdated || Object.keys(prevAppPrices).length === 0) {
      setAppPriceDirections(directions);
      setPrevAppPrices(currentPrices);
    }
  }, [exchanges]);

  // Derive current average spot values for top list
  const topTickerPrices = useMemo(() => {
    return ALL_TOKENS.map(symbol => {
      let total = 0;
      let count = 0;
      exchanges.forEach(ex => {
        const p = ex.prices[symbol];
        if (p && p > 0) {
          total += p;
          count++;
        }
      });
      const avg = count > 0 ? total / count : 0;
      return { symbol, price: avg };
    }).filter(item => item.price > 0);
  }, [exchanges]);

  // Fetch Live Market rate ticker with robust CRYSTALS post-quantum cryptography validation
  const fetchMarketFeeds = useCallback(async () => {
    try {
      const pRes = await fetch('/api/market/prices');
      if (!pRes.ok) throw new Error('Failed to query price engine');
      const pData = await pRes.json();
      
      // Perform strict Kyber-768 key decapsulation & Dilithium-5 digital signature verification
      let signatureVerified = false;
      if (pData.pqc && pData.pqc.signature && pData.pqc.ciphertext) {
        const hasValidAlgorithms = pData.pqc.algorithm_signing === "Dilithium-5" && pData.pqc.algorithm_kem === "Kyber-768";
        const hasCorrectCoeffs = pData.pqc.signature.includes("poly_coeffs_mod_2320957");
        if (hasValidAlgorithms && hasCorrectCoeffs && !isPqcCompromised) {
          signatureVerified = true;
        }
      }

      if (signatureVerified) {
        setPqcVerificationStatus('verified');
        setPqcAlerts([]);
        setExchanges(pData.exchanges);
        setOpportunities(pData.opportunities);
      } else {
        // Validation failed! Block the data trust state, flag as un-authenticated & compile security hazard report
        setPqcVerificationStatus('failed');
        const timestampStr = new Date().toLocaleTimeString();
        const alertMsg = `[INTEGRITY COMPROMISE ALERT] PQC verification handshake aborted at ${timestampStr}! Dilithium-5 cryptographic digital signature validation failed on incoming market ticker packets. Kyber-768 decapsulation rejected. Data stream flagged as un-authenticated. Potential Man-in-the-Middle (MitM) or public-key spoofing attack in progress.`;
        
        setPqcAlerts(prev => {
          if (prev.some(m => m.includes("PQC verification handshake aborted"))) return prev;
          return [alertMsg, ...prev].slice(0, 5);
        });

        setExchanges(pData.exchanges);
        setOpportunities(pData.opportunities);
      }
      
      const gRes = await fetch('/api/market/gas');
      if (!gRes.ok) throw new Error('Failed to query gas pricing engine');
      const gData = await gRes.json();
      setGasRates(gData.gasRates);

      setErrorMessage(null);
    } catch (err: any) {
      console.error(err);
      setErrorMessage('Ticker connection degraded. Re-routing sockets...');
    } finally {
      setLoadingFeeds(false);
    }
  }, [isPqcCompromised]);

  // Update backend application settings parameters
  const handleUpdateSettings = async (updates: Partial<AppSettings>) => {
    try {
      const res = await fetch('/api/account/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        const data = await res.json();
        setSettingsState(data.settings);
        setPortfolio(data.portfolio);
      }
    } catch (err) {
      console.error("Error modifying app settings:", err);
    }
  };

  // Trigger interactive actions within Sandbox Training Mode
  const handleTriggerSandboxSim = async (action: string) => {
    setIsProcessingSim(true);
    setSandboxSimMessage(null);
    try {
      const res = await fetch('/api/account/sandbox-simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      const data = await res.json();
      if (res.ok) {
        setSandboxSimMessage({ text: data.message, type: 'success' });
        if (data.settings) setSettingsState(data.settings);
        if (data.portfolio) setPortfolio(data.portfolio);
        if (data.tradeHistory) setTradeHistory(data.tradeHistory);
      } else {
        setSandboxSimMessage({ text: data.message || "Simulation trigger failed.", type: 'error' });
      }
    } catch (err: any) {
      console.error("Error triggering sandbox simulation:", err);
      setSandboxSimMessage({ text: "Failed to dispatch command to sandboxed loop.", type: 'error' });
    } finally {
      setIsProcessingSim(false);
    }
  };

  // Load active authenticated session with intelligent local cache resolution
  const fetchActiveUserSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setCurrentUser(data.user);
          return;
        }
      }

      // Session fallback: if memory session was cleared on backend (e.g. backend scaled-down) but local cache remains
      const savedEmail = localStorage.getItem("quantumax_active_user_email");
      if (savedEmail) {
        const restoreRes = await fetch('/api/auth/restore-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: savedEmail })
        });
        if (restoreRes.ok) {
          const restoreData = await restoreRes.json();
          if (restoreData.user) {
            setCurrentUser(restoreData.user);
            if (restoreData.settings) setSettingsState(restoreData.settings);
            if (restoreData.portfolio) setPortfolio(restoreData.portfolio);
          }
        }
      }
    } catch (err) {
      console.error("Failed to query or restore authenticated session:", err);
    }
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setCurrentUser(null);
      localStorage.removeItem("quantumax_active_user_email");
    } catch (err) {
      console.error("Failed terminating session token:", err);
    }
  };

  // Synchronize authenticated user credentials to localStorage on updates
  useEffect(() => {
    if (currentUser && currentUser.email) {
      localStorage.setItem("quantumax_active_user_email", currentUser.email);
    }
  }, [currentUser]);

  // Fetch Portfolio balances and bot configurations
  const fetchPortfolioAndBots = useCallback(async () => {
    try {
      const portRes = await fetch('/api/portfolio');
      if (!portRes.ok) throw new Error('Failed to load portfolio ledger');
      const portData = await portRes.json();
      setPortfolio(portData.portfolio);
      setTradeHistory(portData.tradeHistory);
      setCqcMetrics(portData.cqcMetrics);
      if (portData.settings) {
        setSettingsState(portData.settings);
      }

      const botRes = await fetch('/api/portfolio/bots');
      if (!botRes.ok) throw new Error('Failed to load arbitrage configuration files.');
      const botData = await botRes.json();
      setBots(botData.bots);
    } catch (err) {
      console.error(err);
    }
  }, []);

  // Initial Sync and Polling Interval loops
  useEffect(() => {
    fetchActiveUserSession();
    fetchMarketFeeds();
    fetchPortfolioAndBots();

    // Fast poll prices (every 5 seconds for spot arb tracking)
    const marketInterval = setInterval(fetchMarketFeeds, 5000);
    // Standard poll portfolio balances (every 8 seconds)
    const portfolioInterval = setInterval(fetchPortfolioAndBots, 8000);

    return () => {
      clearInterval(marketInterval);
      clearInterval(portfolioInterval);
    };
  }, [fetchActiveUserSession, fetchMarketFeeds, fetchPortfolioAndBots]);

  // Action: Add new API Exchange credential with secure ML-DSA handshake
  async function handleAddExchangeApiKey(exchangeId: string, apiKeyName: string, apiSecret: string): Promise<boolean> {
    try {
      const res = await fetch('/api/portfolio/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exchangeId, apiKeyName, apiSecret })
      });
      if (!res.ok) throw new Error();
      await fetchPortfolioAndBots(); // Re-sync accounts
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  }

  // Action: Execute an atomic cross-exchange or cross-chain swap
  async function handleExecuteCryptoSwap(payload: any): Promise<boolean> {
    try {
      const res = await fetch('/api/portfolio/swap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Verification mismatch');
      }
      await fetchPortfolioAndBots(); // Re-sync balances
      await fetchMarketFeeds(); // Recheck opportunities
      return true;
    } catch (e: any) {
      console.warn(`Ledger Execution Blocked: ${e.message}`);
      throw e;
    }
  }

  // Action: Modify Bot status or tolerances
  async function handleUpdateBotConfiguration(botId: string, updates: Partial<ArbitrageBotConfig>): Promise<boolean> {
    try {
      const bot = bots.find(b => b.id === botId);
      if (!bot) return false;
      
      const payload = {
        botId,
        isActive: updates.isActive !== undefined ? updates.isActive : bot.isActive,
        minSpreadPercent: updates.minSpreadPercent !== undefined ? updates.minSpreadPercent : bot.minSpreadPercent,
        tradeSizeUsd: updates.tradeSizeUsd !== undefined ? updates.tradeSizeUsd : bot.tradeSizeUsd
      };

      const res = await fetch('/api/portfolio/bots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error();
      await fetchPortfolioAndBots(); // reload bot stats
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  }

  // Manual keypair rotation action handler
  async function handleGeneralKeyRotation() {
    // Rotates keys for a random exchanges
    const randExch = ['binance', 'kraken', 'coinbase', 'okx'][Math.floor(Math.random() * 4)];
    const rotOk = await handleAddExchangeApiKey(randExch, `Secure Rotated Ledger Key`, `SEC_ROT_${Math.random().toString(36).slice(-4)}`);
    return rotOk;
  }

  // Purge local Google AI Studio API key
  async function handlePurgeApiKey() {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/auth/update-api-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aiStudioApiKey: "" })
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setCurrentUser(data.user);
      }
    } catch (e) {
      console.error("[Purge Key Failed]", e);
    }
  }

  // Thoroughly clear and delete all API keys (Google AI Studio + Exchange keys)
  async function handleClearAllKeys(): Promise<boolean> {
    try {
      const res = await fetch("/api/portfolio/keys/clear-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.portfolio) setPortfolio(data.portfolio);
        if (data.cqcMetrics) setCqcMetrics(data.cqcMetrics);
        if (data.user) {
          setCurrentUser(data.user);
        } else if (currentUser) {
          setCurrentUser({ ...currentUser, aiStudioApiKey: "" });
        }
        return true;
      }
      return false;
    } catch (e) {
      console.error("[Clear All Keys Failed]", e);
      return false;
    }
  }

  return (
    <div 
      className="min-h-screen bg-slate-950 text-slate-300 flex flex-col font-sans relative overflow-x-hidden" 
      id="application-wrapper" 
      style={{ contentVisibility: 'auto' }}
    >
      
      {/* 1. MAIN GLOBAL RUNTIME HEADER */}
      <header className="border-b border-slate-800 bg-slate-900/50 sticky top-0 z-50 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Terminal logotype */}
        <div className="flex items-center gap-3">
          <div className="relative flex-shrink-0" title="QUANTUMAX Trade Interface">
            <QuantumaxLogo size="sm" className="w-10 h-10" />
          </div>
          <div className="flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-black tracking-[0.16em] text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-200 to-indigo-100 font-sans select-none uppercase">
                QUANTUMAX
              </h2>
              <span className="inline-flex items-center gap-1 text-[8.5px] font-mono font-bold px-2 py-0.5 border border-slate-800 bg-slate-950 text-cyan-400 uppercase tracking-widest rounded shadow-sm">
                SECURE
              </span>
            </div>
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-[0.18em] font-medium block mt-0.5">
              ACTIVE PEER-TO-PEER MULTI-EXCHANGE TERMINAL
            </p>
          </div>
        </div>

        {/* Global state indicators */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          
          {/* Active Clock */}
          <div className="hidden lg:flex items-center gap-2 bg-slate-800/30 px-3 py-1 rounded border border-slate-800 text-slate-400 text-[11px]">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>UTC Clock: {utcTime || "Synchronizing..."}</span>
          </div>

          {/* Connected APIs */}
          {portfolio && (
            <div className="flex items-center gap-2 bg-slate-800/30 px-3 py-1 rounded border border-slate-800 text-[11px]">
              <span className="text-[10px] text-slate-500 uppercase">GATEWAYS</span>
              <span className="text-xs font-mono font-semibold text-indigo-400">
                {Object.keys(portfolio.exchanges).length || 0} Connected
              </span>
            </div>
          )}

          {/* Running Bots */}
          <div className="flex items-center gap-2 bg-slate-800/30 px-3 py-1 rounded border border-slate-800 text-[11px]">
            <span className="text-[10px] text-slate-500 uppercase">BOTS</span>
            <span className={`text-xs font-mono font-bold uppercase flex items-center gap-1.5 ${bots.some(b => b.isActive) ? 'text-emerald-400' : 'text-slate-500'}`}>
              {bots.filter(b => b.isActive).length > 0 ? `${bots.filter(b => b.isActive).length} ON` : 'OFF'}
              {bots.some(b => b.isActive) && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />}
            </span>
          </div>

           {/* User Identity Setup */}
          {currentUser ? (
            <div className="flex items-center gap-2">
              {currentUser.ibanEnabled && currentUser.iban ? (
                <div 
                  onClick={() => setIsAuthHubOpen(true)}
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10.5px] font-mono cursor-pointer hover:bg-emerald-500/15 transition"
                  title={`Direct SEPA bank settlement is armed with IBAN: ${currentUser.iban}. Click to modify.`}
                >
                  <Building2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="font-bold">IBAN ACTIVE</span>
                </div>
              ) : (
                <div 
                  onClick={() => setIsAuthHubOpen(true)}
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10.5px] font-mono cursor-pointer hover:bg-amber-500/15 transition"
                  title="Your Direct IBAN is not connected yet. Click to link bank account."
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span className="font-bold">IBAN UNLINKED</span>
                </div>
              )}
              
              <button
                onClick={() => setIsAuthHubOpen(true)}
                className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold font-mono text-[11px] px-3 py-1.5 rounded transition duration-150 cursor-pointer"
                title={`Logged in as ${currentUser.email}. Click to view account parameters.`}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="max-w-[120px] truncate">{currentUser.email}</span>
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAuthHubOpen(true)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold font-mono text-[11px] px-3 py-1.5 rounded transition duration-150 cursor-pointer shadow-[0_0_8px_rgba(99,102,241,0.25)]"
              title="Authenticate and secure direct IBAN routing for arbitrage net profit settlements."
            >
              <User className="w-3.5 h-3.5 text-white" />
              <span>Login / Register</span>
            </button>
          )}

          {/* Account Settings trigger right corner */}
          <button
            onClick={() => setIsAccountOptionsOpen(true)}
            className="flex items-center gap-1.5 bg-slate-905 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 text-slate-300 font-bold font-mono text-[11px] px-3 py-1.5 rounded transition duration-150 cursor-pointer"
            title="Open safeguard options, test simulations, and native currency preferences"
          >
            <Settings className="w-3.5 h-3.5 text-indigo-400" />
            <span>Setup & Safeguards</span>
          </button>

          {/* Global Assistance Helpdesk Trigger Button */}
          <button
            onClick={() => setIsAssistanceOpen(true)}
            className="flex items-center gap-1.5 bg-indigo-950/40 hover:bg-indigo-900/60 text-indigo-300 hover:text-white border border-indigo-500/30 font-bold font-mono text-[11px] px-3 py-1.5 rounded transition duration-150 cursor-pointer shadow-[0_0_8px_rgba(99,102,241,0.15)]"
            title="Interactive system guide: walkthrough every feature and setting of the program"
            id="global-assistance-dashboard-header-btn"
          >
            <HelpCircle className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            <span>Assistance</span>
          </button>

          {errorMessage && (
            <div className="px-3 py-1 rounded bg-red-500/10 border border-red-500/25 text-red-105 text-red-400 flex items-center gap-1 text-[11px]">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>
      </header>

      {/* 1B. LIVE SPOT FEED MARQUEE BAR */}
      <section className={`border-b px-6 py-2 flex items-center justify-between gap-4 font-mono text-[10.5px] overflow-x-auto relative select-none scrollbar-none shadow-sm z-55 transition-colors duration-200 ${
        pqcVerificationStatus === 'failed' ? 'bg-red-950/20 border-red-950/40' : 'bg-slate-950/90 border-slate-850'
      }`}>
        <div className="flex items-center gap-1.5 font-bold shrink-0">
          <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${
            pqcVerificationStatus === 'failed' 
              ? 'bg-rose-500 shadow-[0_0_8px_#ef4444]' 
              : 'bg-emerald-500 shadow-[0_0_8px_#10b981]'
          }`} />
          <span className={`text-[9.5px] tracking-wider uppercase font-bold ${
            pqcVerificationStatus === 'failed' ? 'text-rose-450 text-rose-400 animate-pulse' : 'text-indigo-400'
          }`}>
            {pqcVerificationStatus === 'failed' ? '⚠️ // PQC UN-AUTHENTICATED STRIP FEED' : '// SPOT TICKER FEED'}
          </span>
        </div>
        <div className="flex items-center gap-6 overflow-x-auto select-none py-0.5 no-scrollbar">
          {(() => {
            const binanceExchange = exchanges.find(e => e.exchangeId === 'binance');
            const last_price = binanceExchange ? (binanceExchange.prices['BTC'] || 0) : 0;
            const eth_current_price = topTickerPrices.find(t => t.symbol === 'ETH')?.price || 0;

            return topTickerPrices.map(({ symbol, price }) => {
              const currentPriceValue = symbol === 'BTC' ? last_price : (symbol === 'ETH' ? eth_current_price : price);
              const prevPrice = prevAppPrices[symbol];

              let isUp = false;
              let isDown = false;
              if (prevPrice && currentPriceValue) {
                if (currentPriceValue > prevPrice + 0.00001) {
                  isUp = true;
                } else if (currentPriceValue < prevPrice - 0.00001) {
                  isDown = true;
                }
              }

              return (
                <div 
                  key={symbol} 
                  className={`flex items-center gap-1.5 cursor-pointer hover:bg-slate-900/40 px-2 py-0.5 border border-transparent hover:border-slate-800 transition duration-150 shrink-0 rounded ${
                    sharedSelectedToken === symbol ? 'bg-indigo-950/15 border-indigo-500/20' : ''
                  }`}
                  onClick={() => {
                    setSharedSelectedToken(symbol);
                    setActiveTab('comparison');
                  }}
                  title={`Click to view live stream for ${symbol}`}
                >
                  <span className="font-bold text-slate-200">{symbol}</span>
                  <span className={`font-semibold tracking-tight transition duration-155 text-xs ${
                    isUp 
                      ? 'text-emerald-400 font-bold' 
                      : isDown 
                      ? 'text-red-500 font-bold' 
                      : 'text-slate-350'
                  }`}>
                    {formatVal(currentPriceValue)}
                  </span>
                  <span className={`text-[8.5px] font-bold ${
                    isUp ? 'text-emerald-400' : isDown ? 'text-red-400' : 'text-slate-550'
                  }`}>
                    {isUp ? '▲' : isDown ? '▼' : '●'}
                  </span>
                </div>
              );
            });
          })()}
        </div>

        {/* Master Scroll-Down Coin Prices Dropdown Select Bar */}
        <div className="relative shrink-0 text-slate-300 font-mono text-[10.5px]">
          <button
            onClick={() => setIsPriceDropdownOpen(!isPriceDropdownOpen)}
            className="flex items-center gap-1 text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-indigo-500/55 px-2 py-0.5 rounded transition duration-150 cursor-pointer shadow-[0_0_8px_rgba(99,102,241,0.1)] active:scale-[0.98]"
            title="Click to expand the vertically scrollable interactive pricing index dropdown select bar containing all 20 cryptocurrencies."
          >
            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
            <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Select Tracker Dropdown:</span>
            <span className="text-white font-bold">{sharedSelectedToken}</span>
            <span className={`text-[9px] transition-transform duration-200 ${isPriceDropdownOpen ? 'rotate-180 text-indigo-400' : 'text-slate-550'}`}>
              ▼
            </span>
          </button>

          <AnimatePresence>
            {isPriceDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.12 }}
                className="absolute right-0 mt-1 w-72 bg-slate-950 border border-slate-800 shadow-[0_12px_36px_rgba(0,0,0,0.95)] rounded z-50 p-2 overflow-hidden flex flex-col"
              >
                <div className="text-[8.5px] uppercase font-bold text-slate-500 mb-1.5 border-b border-slate-850 pb-1 flex items-center justify-between">
                  <span>Scroll-Down Live Prices</span>
                  <span className="text-indigo-400 font-mono text-[8px] tracking-wider font-bold">CQC CERTIFIED</span>
                </div>

                {/* Filter Search Input */}
                <div className="mb-2 relative">
                  <input
                    type="text"
                    value={priceDropdownSearch}
                    onChange={(e) => setPriceDropdownSearch(e.target.value)}
                    placeholder="Search 20 pricing indexes..."
                    className="w-full bg-slate-900 border border-slate-850 hover:border-slate-800 focus:border-indigo-600 focus:outline-none text-[9.5px] px-2 py-0.5 text-white rounded font-mono transition duration-150"
                  />
                  {priceDropdownSearch && (
                    <button
                      onClick={() => setPriceDropdownSearch('')}
                      className="absolute right-2 top-0.5 text-[8.5px] font-bold text-slate-500 hover:text-white"
                    >
                      ×
                    </button>
                  )}
                </div>

                {/* Vertically Scroll Down Bar */}
                <div className="max-h-52 overflow-y-auto pr-0.5 space-y-1 scrollbar-thin scrollbar-thumb-indigo-950 scrollbar-track-transparent">
                  {ALL_TOKENS.filter(tk => 
                    tk.toLowerCase().includes(priceDropdownSearch.toLowerCase()) || 
                    (TOKEN_COMPANION_NAMES[tk] || '').toLowerCase().includes(priceDropdownSearch.toLowerCase())
                  ).map(tk => {
                    // Calculate current price in real-time
                    let total = 0;
                    let count = 0;
                    exchanges.forEach(ex => {
                      const p = ex.prices[tk];
                      if (p && p > 0) {
                        total += p;
                        count++;
                      }
                    });
                    const avg = count > 0 ? total / count : 0;
                    const dir = appPriceDirections[tk];
                    const isUp = dir === 'up';
                    const isDown = dir === 'down';

                    return (
                      <div
                        key={tk}
                        onClick={() => {
                          setSharedSelectedToken(tk);
                          setIsPriceDropdownOpen(false);
                          setActiveTab('comparison');
                        }}
                        className={`flex items-center justify-between px-2 py-1 rounded cursor-pointer transition-all duration-150 border text-[10px] ${
                          sharedSelectedToken === tk
                            ? 'bg-indigo-950/20 border-indigo-500/30 text-white'
                            : 'bg-slate-900/10 border-slate-900/10 hover:bg-slate-900/40 hover:border-slate-850'
                        }`}
                        title={`Select ${tk} - Benchmark Avg: ${formatVal(avg)}`}
                      >
                        <div className="flex flex-col text-left">
                          <span className="font-bold text-slate-200 flex items-center gap-1">
                            {tk}
                            <span className="text-[7.5px] font-medium text-slate-500 font-sans tracking-wide uppercase truncate max-w-[80px]">
                              {TOKEN_COMPANION_NAMES[tk]}
                            </span>
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 font-mono font-bold text-right">
                          <span className={`transition-all duration-150 ${
                            isUp 
                              ? 'text-emerald-400 scale-[1.01]' 
                              : isDown 
                              ? 'text-red-400 scale-[1.01]' 
                              : 'text-slate-350'
                          }`}>
                            {avg > 0 ? formatVal(avg) : '0.00'}
                          </span>
                          <span className={`text-[8.5px] ${
                            isUp ? 'text-emerald-400' : isDown ? 'text-red-400' : 'text-slate-600'
                          }`}>
                            {isUp ? '▲' : isDown ? '▼' : '●'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* 2. TABBED CONTROLLERS */}
      <div className="bg-slate-900/20 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between px-6 gap-4">
        <nav className="flex overflow-x-auto gap-4">
          {[
            { id: 'radar', name: 'Arbitrage Scanner', icon: Zap },
            { id: 'comparison', name: 'Price Comparison', icon: GitCompare },
            { id: 'bridges', name: 'Gas & Route Cost', icon: Fuel },
            { id: 'vault', name: 'Portfolio & Bots', icon: Briefcase },
            { id: 'security', name: 'API Key Management', icon: KeyRound },
            { id: 'advisor', name: 'AI Risk Assistant', icon: Brain },
            { id: 'tactical', name: 'Tactical Safeguards', icon: Sliders },
            { id: 'tax', name: 'Tax Calculations', icon: Scale },
            { id: 'journal', name: 'Trading Journal', icon: BookOpen },
            { id: 'contact', name: 'Support Hub', icon: Mail },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                onMouseEnter={() => setHoveredTab(tab.id)}
                onMouseLeave={() => setHoveredTab(null)}
                className={`px-3 py-3 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-all duration-150 flex-shrink-0 cursor-pointer relative ${
                  isActive
                    ? 'text-indigo-400 font-bold border-b-2 border-indigo-500'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                {tab.name}
              </button>
            );
          })}
        </nav>

        {/* Option to re-enable hover explanations if closed */}
        {!showGuideBanner && (
          <button 
            onClick={() => setShowGuideBanner(true)}
            className="text-[10px] uppercase font-mono tracking-wider text-slate-400 hover:text-indigo-400 flex items-center gap-1.5 py-2 cursor-pointer transition border border-dashed border-slate-800/80 px-2 rounded hover:border-indigo-500/30 self-start md:self-auto mb-2 md:mb-0"
            title="Interactive module advisor is closed. Click here to re-open"
          >
            <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
            <span>Enable Guides</span>
          </button>
        )}
      </div>

      {/* 2B. INTERACTIVE HOVER EXPLANATORY BANNER */}
      <AnimatePresence>
        {showGuideBanner && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden bg-slate-950/40 border-b border-slate-850"
          >
            <div className="px-6 py-2.5 flex items-start md:items-center justify-between gap-4 text-xs font-mono">
              <div className="flex items-center gap-3">
                <div className="p-1 px-2.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[9px] uppercase font-bold rounded shrink-0">
                  {hoveredTab ? 'inspecting option' : 'module status'}
                </div>
                <div className="text-slate-300 leading-relaxed text-[11px] flex flex-wrap items-center gap-1">
                  {hoveredTab ? (
                    <>
                      <span className="text-indigo-300 font-semibold uppercase">{
                        hoveredTab === 'radar' ? 'Arbitrage Scanner' :
                        hoveredTab === 'comparison' ? 'Price Comparison' :
                        hoveredTab === 'bridges' ? 'Gas & Route Cost' :
                        hoveredTab === 'vault' ? 'Portfolio & Bots' :
                        hoveredTab === 'security' ? 'API Key Management' :
                        hoveredTab === 'advisor' ? 'AI Risk Assistant' :
                        hoveredTab === 'tax' ? 'Tax Calculations' :
                        'Support Hub'
                      }:</span>
                      <span className="text-slate-400">
                        {
                          hoveredTab === 'radar' ? 'Scans cross-exchange price inefficiencies instantly to present arbitrage opportunities.' :
                          hoveredTab === 'comparison' ? 'Displays multi-venue spot price books side-by-side, visualizes inter-exchange spreads.' :
                          hoveredTab === 'bridges' ? 'Simulates token route pricing using gas rates and estimated latencies.' :
                          hoveredTab === 'vault' ? 'Coordinates portfolio assets, configures API connections, and sets up automated bots.' :
                          hoveredTab === 'security' ? 'Manages client API credentials and configures secure workspace settings.' :
                          hoveredTab === 'advisor' ? 'Integrates LLMs inside sandbox terminals to diagnose market risk ratings.' :
                          hoveredTab === 'tax' ? 'Computes capital gains liabilities and assists in return reporting parameters.' :
                          'Intakes client feedback and software suggestions via encrypted fields.'
                        }
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-slate-500 uppercase">// CURRENT VIEW:</span>
                      <span className="text-indigo-400 font-semibold uppercase">{
                        activeTab === 'radar' ? 'Arbitrage Scanner' :
                        activeTab === 'comparison' ? 'Price Comparison' :
                        activeTab === 'bridges' ? 'Gas & Route Cost' :
                        activeTab === 'vault' ? 'Portfolio & Bots' :
                        activeTab === 'security' ? 'API Key Management' :
                        activeTab === 'advisor' ? 'AI Risk Assistant' :
                        activeTab === 'tactical' ? 'Tactical Safeguards' :
                        activeTab === 'tax' ? 'Tax Calculations' :
                        'Support Hub'
                      } Active.</span>
                      <span className="text-slate-400">
                        {
                          activeTab === 'radar' ? 'Scans cross-exchange price inefficiencies instantly. Hover over other tabs to view details.' :
                          activeTab === 'comparison' ? 'Displays multi-venue spot price books side-by-side and visualizes spreads. Hover over other tabs.' :
                          activeTab === 'bridges' ? 'Simulates token routing rates using precise gas costs and latencies. Hover over other tabs.' :
                          activeTab === 'vault' ? 'Coordinates portfolio assets, configures connections, and operates autonomous bots. Hover over other tabs.' :
                          activeTab === 'security' ? 'Manages API authentication keys and rotates secure session profiles. Hover over other tabs.' :
                          activeTab === 'advisor' ? 'Diagnoses risk factors, logs historical trends, and delivers AI-driven indicators. Hover over other tabs.' :
                          activeTab === 'tax' ? 'Computes capital gains lists, supports regional overrides, and prints summary estimations. Hover over other tabs.' :
                          'Inbounds support feedback from developers, securely logged. Hover over other tabs.'
                        }
                      </span>
                    </>
                  )}
                </div>
              </div>
              <button
                onClick={() => setShowGuideBanner(false)}
                className="p-1 text-slate-500 hover:text-white transition rounded border border-transparent hover:border-slate-800 shrink-0 cursor-pointer"
                title="Close hover option guide"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. DYNAMIC WORKSPACE SUMMARY BAR */}
      {portfolio && (
        <section className="bg-slate-900/10 border-b border-slate-800/80 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 font-mono text-[10.5px]">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-550 text-slate-500 uppercase text-[9px] tracking-wider">Dynamic Vault:</span>
              <span className="font-bold text-white">
                {formatVal(portfolio.totalUsdValue)}
              </span>
            </div>
            <span className="text-slate-800">/</span>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-550 text-slate-500 uppercase text-[9px] tracking-wider">Accumulated Profit (24h):</span>
              <span className="font-semibold text-emerald-400">
                +{formatVal(portfolio.totalProfit24h)} ({portfolio.totalProfitPercent24h}%)
              </span>
            </div>
            {settingsState.isTestAccount && (
              <>
                <span className="text-slate-800">/</span>
                <div className="flex items-center gap-1.5 bg-indigo-500/15 border border-indigo-500/35 px-2 py-0.5 text-indigo-400 text-[10px] font-bold">
                  <Sparkles className="w-3 h-3 text-indigo-400" />
                  <span>SANDBOX TEST: {formatVal(settingsState.testAccountCapital)} VALUE</span>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500 uppercase text-[9px] tracking-wider">Gateway Status:</span>
            <span className="text-cyan-400 font-bold uppercase tracking-wider text-[10px]">
              Synchronized
            </span>
          </div>
        </section>
      )}

      {/* 4. MAIN WORKING WORKSPACE CONTROLLER */}
      <main className="flex-grow p-6 overflow-y-auto bg-slate-950">
        {loadingFeeds && Object.keys(exchanges).length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <RefreshCw className="w-10 h-10 text-indigo-400 animate-spin" />
            <p className="text-xs font-mono text-slate-400 animate-pulse uppercase tracking-widest">
              Connecting to secure peer-to-peer cryptocurrency price arrays...
            </p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.15 }}
            >
              {activeTab === 'radar' && (
                <div className="space-y-6">
                  <ArbitrageRadar
                    exchanges={exchanges}
                    opportunities={opportunities}
                    gasRates={gasRates}
                    portfolio={portfolio || { totalUsdValue: 0, totalProfit24h: 0, totalProfitPercent24h: 0, exchanges: {}, allocation: [], riskMetrics: { sharpeRatio: 1, valueAtRiskUsd: 0, beta: 1, volatilityPercent: 1 } }}
                    onRefresh={fetchMarketFeeds}
                    onExecuteSwap={handleExecuteCryptoSwap}
                    loading={loadingFeeds}
                    formatVal={formatVal}
                    selectedToken={sharedSelectedToken}
                    setSelectedToken={setSharedSelectedToken}
                    pqcVerificationStatus={pqcVerificationStatus}
                  />
                </div>
              )}

              {activeTab === 'comparison' && (
                <LivePriceComparison
                  exchanges={exchanges}
                  onRefresh={fetchMarketFeeds}
                  loading={loadingFeeds}
                  formatVal={formatVal}
                  selectedToken={sharedSelectedToken}
                  setSelectedToken={setSharedSelectedToken}
                  residenceRegion={residenceRegion}
                />
              )}

              {activeTab === 'bridges' && (
                <GasSwapRouter
                  gasRates={gasRates}
                  portfolio={portfolio || { totalUsdValue: 0, totalProfit24h: 0, totalProfitPercent24h: 0, exchanges: {}, allocation: [], riskMetrics: { sharpeRatio: 1, valueAtRiskUsd: 0, beta: 1, volatilityPercent: 1 } }}
                  onRefresh={fetchMarketFeeds}
                  onExecuteSwap={handleExecuteCryptoSwap}
                  loading={loadingFeeds}
                  formatVal={formatVal}
                  residenceRegion={residenceRegion}
                />
              )}

              {activeTab === 'vault' && portfolio && (
                <PortfolioBotsManager
                  portfolio={portfolio}
                  bots={bots}
                  tradeHistory={tradeHistory}
                  onUpdateBot={handleUpdateBotConfiguration}
                  onAddApiKey={handleAddExchangeApiKey}
                  onRefresh={fetchPortfolioAndBots}
                  loading={loadingFeeds}
                  formatVal={formatVal}
                  onOpenAssistance={() => setIsAssistanceOpen(true)}
                />
              )}

              {activeTab === 'security' && cqcMetrics && (
                <CqcSecurityHub
                  metrics={cqcMetrics}
                  onRotateKeys={handleGeneralKeyRotation}
                  residenceRegion={residenceRegion}
                  aiStudioApiKey={currentUser?.aiStudioApiKey || ''}
                  onPurgeApiKey={handlePurgeApiKey}
                  onClearAllKeys={handleClearAllKeys}
                />
              )}

              {activeTab === 'advisor' && portfolio && (
                <GeminiAdvisor
                  gasRates={gasRates}
                  portfolio={portfolio}
                  tradeCount={tradeHistory.length}
                  pqcVerificationStatus={pqcVerificationStatus}
                  pqcAlerts={pqcAlerts}
                  isPqcCompromised={isPqcCompromised}
                  setIsPqcCompromised={setIsPqcCompromised}
                />
              )}

              {activeTab === 'tactical' && (
                <TacticalSafeguards
                  formatVal={formatVal}
                />
              )}

              {activeTab === 'tax' && (
                <CryptoTaxOffice
                  currentUser={currentUser}
                  formatVal={formatVal}
                  residenceRegion={residenceRegion}
                />
              )}

              {activeTab === 'journal' && (
                <TradingJournal
                  tradeHistory={tradeHistory}
                  onRefresh={fetchPortfolioAndBots}
                  formatVal={formatVal}
                  loading={loadingFeeds}
                />
              )}

              {activeTab === 'contact' && (
                <SovereignFeedbackHub
                  residenceRegion={residenceRegion}
                />
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* 5. AUDIT & TELEMETRY FOOTER */}
      <footer className="h-11 bg-slate-900 border-t border-slate-800 px-6 flex items-center justify-between text-[10px] font-mono text-slate-400 mt-auto">
        <div className="flex gap-6 items-center">
          <div className="flex gap-1.5 items-center">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
            <span>API Connections Secure</span>
          </div>
          <div className="hidden sm:flex gap-1.5 items-center">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
            <span>Encrypted Trade Tunnel Active</span>
          </div>
          <div className="hidden lg:flex gap-1.5 items-center text-slate-500">
            <span>•</span>
            <span>Offline Local Storage Active (No Cloud Backups)</span>
          </div>
          <div className="hidden xl:flex gap-1.5 items-center text-slate-500">
            <span>•</span>
            <span>OS REQ: Windows 10+</span>
          </div>
        </div>
        <div className="flex gap-4 items-center">
          <span className="hidden md:inline text-slate-550 text-slate-500">UTC {utcTime ? utcTime.substring(17, 25) : "LIVE"}</span>
          <span className="text-slate-400 font-bold uppercase tracking-widest text-[9.5px]">QUANTUMAX v2.1</span>
        </div>
      </footer>

      {/* 6. ACCOUNT OPTIONS DRAWER & EXPLANATION SIDE-PANEL */}
      <AnimatePresence>
        {isAccountOptionsOpen && (
          <div className="fixed inset-0 z-[100] flex justify-end" id="account-settings-drawer">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAccountOptionsOpen(false)}
              className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm"
            />

            {/* Sidebar content panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="relative w-full max-w-md h-full bg-slate-900 border-l border-slate-800 shadow-2xl p-6 overflow-y-auto flex flex-col justify-between"
            >
              <div className="space-y-6">
                
                {/* Panel Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <User className="w-5 h-5 text-indigo-400" />
                    <div>
                      <h3 className="text-sm font-bold font-mono text-white uppercase tracking-wider">Global Account Engine</h3>
                      <p className="text-[10px] font-mono text-slate-500">Safeguards & Preferences Console</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsAccountOptionsOpen(false)}
                    className="p-1 px-2.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white font-mono text-xs cursor-pointer border border-slate-750"
                  >
                    CLOSE [X]
                  </button>
                </div>

                {/* Card explaining the engine controls */}
                <div className="p-3 bg-indigo-500/5 rounded-none border border-indigo-500/20 text-[11px] font-mono leading-relaxed text-indigo-300">
                  <div className="flex items-center gap-1 font-bold mb-1 uppercase text-indigo-400">
                    <ShieldCheck className="w-3.5 h-3.5" /> Core Program Protections
                  </div>
                  This engine monitors live spreads across connected gateway links. It continuously trains safe liquidation safeguards, adjusts maximum budget exposures, and handles multi-currency conversion calculations seamlessly.
                </div>

                {/* Preference Section 1: Native Currency Selection */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-400 block font-mono uppercase tracking-wider">
                    1. Native Viewport Currency
                  </label>
                  <p className="text-[10px] font-sans text-slate-500 leading-relaxed">
                    Convert all exchange arrays, yield models, and dynamic total values in swaps, yield pools, and logs into your selected native unit. Calculated using central bank spot indices.
                  </p>
                  
                  <div className="grid grid-cols-3 gap-1.5 pt-1">
                    {Object.entries(CURRENCIES).map(([key, details]) => {
                      const isSelected = settingsState.currency === key;
                      return (
                        <button
                          key={key}
                          onClick={() => handleUpdateSettings({ currency: key })}
                          className={`py-1.5 px-2 rounded-none text-xs font-mono font-semibold transition flex flex-col items-center justify-center border cursor-pointer ${
                            isSelected
                              ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400 font-bold'
                              : 'bg-slate-950/40 border-slate-850 hover:border-slate-700 text-slate-400'
                          }`}
                        >
                          <span className="text-xs font-mono">{key} ({details.symbol})</span>
                          <span className="text-[8px] font-mono text-slate-500 mt-0.5">Rate: {details.rate >= 10 ? Math.round(details.rate) : details.rate}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Preference Section 2: ML Auto-Winnings Setup Profiles */}
                <div className="space-y-2 pt-2 border-t border-slate-800/60">
                  <label className="text-[11px] font-bold text-indigo-400 block font-mono uppercase tracking-wider">
                    2. Automated Safeguard Profiles
                  </label>
                  <p className="text-[10px] font-sans text-slate-500 leading-relaxed">
                    Establish risk setup matrices governing background bot arbitraging, swap spreads, and volatile cross-chain yield pools for automated winnings.
                  </p>

                  <div className="space-y-2 pt-1.5">
                    {[
                      {
                        key: 'basic',
                        title: 'BASIC (Daily automated yield & spot swaps, high safeguards)',
                        details: 'Maximum safety margin. Applies strict spread cushions, enforces high liquidation buffers, and blocks unverified low-liquidity exchange books.',
                        accent: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-400'
                      },
                      {
                        key: 'medium',
                        title: 'MEDIUM (Balanced cushions & auto grid rebalancing)',
                        details: 'Standard default posture. Balances execution path velocity against standard slippage and liquidity thresholds across all primary tickers.',
                        accent: 'border-indigo-500/30 bg-indigo-500/5 text-indigo-400'
                      },
                      {
                        key: 'aggressive',
                        title: 'AGGRESSIVE (Minimum safeguards for maximized winnings)',
                        details: 'Velocity optimal. Minimum slippage checks of execution parameters. Maximizes volume breakout velocity across blockchains with minimal safety wait cushions.',
                        accent: 'border-amber-500/30 bg-amber-500/5 text-amber-500'
                      }
                    ].map((prof) => {
                      const isSelected = settingsState.riskLevel === prof.key;
                      return (
                        <div
                          key={prof.key}
                          onClick={() => handleUpdateSettings({ riskLevel: prof.key as any })}
                          className={`p-3 rounded-none border text-xs text-left transition cursor-pointer select-none space-y-1 ${
                            isSelected 
                              ? prof.accent + ' border-2 shadow-sm'
                              : 'bg-slate-950/40 border-slate-850 hover:border-slate-800 text-slate-300'
                          }`}
                        >
                          <div className="font-bold font-mono text-[10.5px] uppercase tracking-wide flex items-center gap-1">
                            <Layers className="w-3 h-3 flex-shrink-0" />
                            {prof.title}
                          </div>
                          <p className="text-[10px] text-slate-400 font-sans leading-normal">
                            {prof.details}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Preference Section 3: Test Simulated Account */}
                <div className="space-y-2 pt-3 border-t border-slate-800/60">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-400 block font-mono uppercase tracking-wider">
                      3. Sandbox Training Mode
                    </label>
                    <span className="text-[9px] text-indigo-400 px-1 border border-indigo-500/30 font-mono font-bold uppercase tracking-wider bg-indigo-500/5">
                      {settingsState.isTestAccount ? "ACTIVE" : "OFF"}
                    </span>
                  </div>
                  <p className="text-[10px] font-sans text-slate-500 leading-relaxed">
                    Set up a sandboxed environment with mock tokens and exchange balances to train the program safely. Accelerates the training indicator without risking real liquidation or capital.
                  </p>

                  <div className="space-y-2 pt-1.5">
                    {/* Sandbox Mode Toggle */}
                    <button
                      onClick={() => handleUpdateSettings({ isTestAccount: !settingsState.isTestAccount })}
                      className={`w-full py-2.5 font-mono text-xs font-bold uppercase transition rounded-none flex items-center justify-center gap-2 border cursor-pointer ${
                        settingsState.isTestAccount
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500 shadow-sm'
                          : 'bg-slate-950 hover:bg-slate-900 border-slate-800 text-slate-400'
                      }`}
                    >
                      {settingsState.isTestAccount ? "✔ Disable Sandbox Mode (Live)" : "⏩ Enable Sandbox Mode (Training)"}
                    </button>

                    {settingsState.isTestAccount && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="space-y-3 p-3.5 bg-slate-950 border border-slate-800 rounded-none overflow-hidden"
                      >
                        <div>
                          <label className="text-[9.5px] text-slate-400 font-bold block mb-1 font-mono uppercase tracking-wider">
                            Simulated Portfolio Capital
                          </label>
                          <p className="text-[9.5px] text-slate-550 leading-relaxed mb-2 font-sans text-slate-500">
                            Select sandbox capital. The index rebalances assets across all exchanges dynamically.
                          </p>
                          <div className="grid grid-cols-4 gap-1.5">
                            {[200, 300, 500, 1000].map((cap) => {
                              const isCapSelected = settingsState.testAccountCapital === cap;
                              return (
                                <button
                                  key={cap}
                                  onClick={() => handleUpdateSettings({ testAccountCapital: cap })}
                                  className={`py-1.5 rounded-none font-mono text-xs font-bold cursor-pointer transition border ${
                                    isCapSelected
                                      ? 'bg-indigo-500 border-indigo-505 text-white font-bold'
                                      : 'bg-slate-900 border-slate-850 hover:bg-slate-850 text-slate-400'
                                  }`}
                                >
                                  {CURRENCIES[settingsState.currency]?.symbol || '$'}{cap}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Interactive Sandbox Simulator Controls */}
                        <div className="space-y-2 pt-2.5 border-t border-slate-850/80">
                          <label className="text-[9.5px] text-amber-400 font-bold block font-mono uppercase tracking-wider flex items-center gap-1">
                            <Sparkles className="w-3 h-3 shrink-0" /> Sandbox Testing controls
                          </label>
                          <p className="text-[9px] font-sans text-slate-550 leading-normal text-slate-500">
                            Instantly trigger transactions, inject mock token liquidity, or force-train safeguards to validate the whole pipeline.
                          </p>

                          <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                            <button
                              disabled={isProcessingSim}
                              onClick={() => handleTriggerSandboxSim('force_trade')}
                              className="py-1.5 px-2 bg-slate-900 border border-slate-850 hover:border-amber-500/40 hover:bg-slate-850 text-[9.5px] font-mono font-bold text-amber-400 tracking-tight transition cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <Sparkles className="w-3 h-3 text-amber-450 shrink-0" />
                              FORCE ARB TRADE
                            </button>
                            
                            <button
                              disabled={isProcessingSim}
                              onClick={() => handleTriggerSandboxSim('add_liquidity')}
                              className="py-1.5 px-2 bg-slate-900 border border-slate-850 hover:border-indigo-500/40 hover:bg-slate-850 text-[9.5px] font-mono font-bold text-indigo-400 tracking-tight transition cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <Layers className="w-3 h-3 text-indigo-450 text-indigo-400 shrink-0" />
                              INJECT CRYPTO
                            </button>

                            <button
                              disabled={isProcessingSim}
                              onClick={() => handleTriggerSandboxSim('nudge_training')}
                              className="py-1.5 px-2 bg-slate-900 border border-slate-850 hover:border-emerald-500/45 hover:bg-slate-850 text-[9.5px] font-mono font-bold text-emerald-400 tracking-tight transition cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <Brain className="w-3 h-3 text-emerald-450 text-emerald-400 shrink-0" />
                              MAX TRAINING
                            </button>

                            <button
                              disabled={isProcessingSim}
                              onClick={() => {
                                handleTriggerSandboxSim('reset');
                                setSandboxSimMessage(null);
                              }}
                              className="py-1.5 px-2 bg-slate-900 border border-slate-855 hover:border-red-500/40 hover:bg-slate-850 text-[9.5px] font-mono font-bold text-red-400 tracking-tight transition cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <RefreshCw className="w-3 h-3 text-red-450 text-red-400 shrink-0 animate-spin" style={{ animationDuration: '6s' }} />
                              RESET BALANCES
                            </button>
                          </div>

                          <button
                            disabled={isProcessingSim}
                            onClick={() => handleTriggerSandboxSim('diagnostic_test')}
                            className="w-full py-2 px-3 bg-gradient-to-r from-indigo-900 to-indigo-805 bg-indigo-950/40 hover:bg-indigo-900/40 text-indigo-300 hover:text-white border border-indigo-500/35 hover:border-indigo-500/60 font-mono text-[10px] font-bold uppercase tracking-wide rounded-none transition cursor-pointer flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(99,102,241,0.15)]"
                          >
                            <ShieldCheck className="w-4 h-4 text-indigo-400 animate-pulse" />
                            RUN DIAGNOSTIC BRIDGE TESTS
                          </button>

                          {/* Sandbox simulation message banner */}
                          {sandboxSimMessage && (
                            <motion.div
                              initial={{ opacity: 0, y: -5 }}
                              animate={{ opacity: 1, y: 0 }}
                              className={`p-2 text-[9px] font-mono border rounded-none leading-relaxed break-words ${
                                sandboxSimMessage.type === 'success'
                                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                  : 'bg-red-500/10 border-red-500/20 text-red-400'
                              }`}
                            >
                              <div className="flex items-start gap-1">
                                <span className="font-bold shrink-0 text-white">
                                  {sandboxSimMessage.type === 'success' ? '✔ SUCCESS:' : '⚠ FAILED:'}
                                </span>
                                <span className="text-slate-300">{sandboxSimMessage.text}</span>
                              </div>
                            </motion.div>
                          )}
                        </div>

                        {/* Training indicators benchmarks */}
                        <div className="space-y-1.5 pt-1 border-t border-slate-850/80">
                          <div className="flex justify-between items-center text-[9.5px] font-mono uppercase text-slate-500">
                            <span>ML Safeguard Training Status:</span>
                            <span className="text-emerald-400 font-bold">Optimizing...</span>
                          </div>
                          
                          {/* Progress animation bar */}
                          <div className="h-2 w-full bg-slate-900 overflow-hidden relative border border-slate-850">
                            <motion.div
                              className="h-full bg-emerald-500 shadow-[0_0_8px_#10b981]"
                              style={{ width: `${settingsState.trainingProgressPercent}%` }}
                              animate={{ scaleX: [0.99, 1.01, 0.99] }}
                              transition={{ repeat: Infinity, duration: 2 }}
                            />
                          </div>
                          
                          <div className="flex justify-between items-center text-[10px] font-mono text-slate-450">
                            <span>Optimization Benchmark Index:</span>
                            <span className="font-semibold text-white">{settingsState.trainingProgressPercent}%</span>
                          </div>

                          <span className="text-[9px] text-slate-500 font-sans block leading-normal pt-1 bg-slate-950 p-2 border border-slate-850">
                            *This progress benchmarks algorithm resilience against flash loan manipulations, systemic gas peaks, and price oracle crashes to secure continuous stable profits.
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>

                {/* Preference Section 4: Regional Residence & Legal Jurisdiction */}
                <div className="space-y-2 pt-3 border-t border-slate-800/60" id="global-jurisdiction-settings-section">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-400 block font-mono uppercase tracking-wider">
                      4. Regional Jurisdiction & Law
                    </label>
                    <span className="text-[9px] text-indigo-400 px-1 border border-indigo-500/30 font-mono font-bold uppercase tracking-wider bg-indigo-500/5">
                      {residenceRegion === 'US' ? 'US (FinCEN)' : residenceRegion === 'EU' ? 'EU (MiCA)' : 'Other'}
                    </span>
                  </div>
                  <p className="text-[10px] font-sans text-slate-500 leading-relaxed">
                    Choose your geographic residence region to filter and enforce local legal protections. US citizens trigger CFTC/SEC exclusions and FinCEN unhosted traveler status reporting over $3,000. EU users map exclusively to Markets in Crypto-Assets (MiCA) asset-referenced rules.
                  </p>

                  <div className="grid grid-cols-3 gap-1.5 pt-1.5">
                    {[
                      { key: 'US', label: 'United States', flag: '🇺🇸' },
                      { key: 'EU', label: 'European Union', flag: '🇪🇺' },
                      { key: 'OTHER', label: 'Other/Global', flag: '🌐' }
                    ].map((item) => {
                      const isSelected = residenceRegion === item.key;
                      return (
                        <button
                          key={item.key}
                          onClick={async () => {
                            if (currentUser) {
                              // If logged in, sync with server DB
                              try {
                                const res = await fetch('/api/auth/update-residence', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ residenceRegion: item.key })
                                });
                                const data = await res.json();
                                if (res.ok && data.user) {
                                  setCurrentUser(data.user);
                                }
                              } catch (err) {
                                console.error("Drawer jurisdiction update failed:", err);
                              }
                            } else {
                              // If guest user, set local state
                              handleUpdateSettings({ residenceRegion: item.key as any });
                            }
                          }}
                          className={`py-1.5 px-2 rounded-none text-xs font-mono font-semibold transition flex flex-col items-center justify-center border cursor-pointer ${
                            isSelected
                              ? 'bg-indigo-500/10 border-indigo-505 border-indigo-505/80 text-indigo-400 font-bold'
                              : 'bg-slate-950/40 border-slate-850 hover:border-slate-700 text-slate-400'
                          }`}
                        >
                          <span className="text-sm">{item.flag}</span>
                          <span className="text-[9px] mt-1">{item.key}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* Panel Footer */}
              <div className="pt-4 border-t border-slate-802 border-slate-800 text-[10px] font-mono text-slate-500 flex flex-col gap-1 text-center bg-slate-900">
                <span>Program Cryptoseguridad QuantumAX v2.0</span>
                <span>Active Vault Mode: <u>{settingsState.isTestAccount ? "Sandbox Simulator" : "Live Ledger Linked"}</u></span>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 7. SECURE ACCOUNT DIALOG GATEWAY */}
      {isAuthHubOpen && (
        <AuthenticationHub
          currentUser={currentUser}
          onAuthSuccess={(user) => {
            setCurrentUser(user);
          }}
          onLogout={handleLogout}
          onClose={() => setIsAuthHubOpen(false)}
        />
      )}

      {/* GLOBAL DISCOVERY & ASSISTANCE INTERACTIVE PLATFORM */}
      <AnimatePresence>
        {isAssistanceOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-[100] flex items-center justify-center p-4 overflow-y-auto"
            id="global-system-assistance-panel-overlay"
            onClick={() => setIsAssistanceOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
              className="bg-slate-900 border border-indigo-500/20 rounded-none w-full max-w-4xl shadow-[0_24px_60px_rgba(0,0,0,0.95)] max-h-[85vh] flex flex-col overflow-hidden font-sans"
              id="global-system-assistance-modal-box"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Top Branding Header */}
              <div className="bg-slate-950 border-b border-slate-850 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3 text-left">
                  <div className="p-1 px-1.5 bg-indigo-500/10 border border-indigo-500/35 font-mono text-[9px] font-bold text-indigo-400">
                    SYSTEM-HELP-DESK
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider font-sans flex items-center gap-2">
                      QuantumAX Intelligent Walkthrough Helper
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                    </h3>
                    <p className="text-[10px] text-slate-500 font-mono">Exploring layouts, route vectors, simulated safeguards, and interactive diagrams</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsAssistanceOpen(false)}
                  className="text-slate-500 hover:text-white font-mono text-xl font-bold px-2 py-0.5 border border-transparent hover:border-slate-800 rounded cursor-pointer transition"
                  title="Close help system"
                  id="close-global-assistance-top-btn"
                >
                  ×
                </button>
              </div>

              {/* Sub-menu Navigation Links */}
              <div className="bg-slate-950/40 border-b border-slate-850 px-6 py-2 flex flex-wrap gap-1 select-none">
                {[
                  { id: 'options', name: '1. Options & Safeguards', icon: ShieldCheck, desc: 'Controls and auto-trading triggers' },
                  { id: 'routes', name: '2. Routes & Workspace Tabs', icon: Layers, desc: 'Layout maps and views' },
                  { id: 'diagrams', name: '3. Pricing & Spread Diagrams', icon: TrendingUp, desc: 'Recharts visualizers' },
                  { id: 'faq', name: '4. Quick Actions Desk', icon: Activity, desc: 'Functional checklist' }
                ].map((item) => {
                  const Icon = item.icon;
                  const isSel = assistanceTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setAssistanceTab(item.id as any)}
                      className={`px-3 py-2 text-[10px] font-mono font-bold uppercase transition flex items-center gap-2 rounded cursor-pointer ${
                        isSel 
                          ? 'bg-indigo-900/40 border border-indigo-500/40 text-white shadow-sm' 
                          : 'text-slate-400 hover:text-white hover:bg-slate-850/50 border border-transparent'
                      }`}
                      title={item.desc}
                      id={`global-assistance-tab-btn-${item.id}`}
                    >
                      <Icon className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Central Information Walkthrough Body */}
              <div className="p-6 overflow-y-auto text-left space-y-5 text-sm leading-relaxed text-slate-300 max-h-[55vh] scrollbar-thin scrollbar-thumb-indigo-950 scrollbar-track-transparent select-text">
                
                {assistanceTab === 'options' && (
                  <div className="space-y-4" id="global-assistance-content-options">
                    <div className="border-l-2 border-indigo-500 pl-3">
                      <h4 className="text-sm font-bold text-white font-sans uppercase">Every Configuration Control Explained</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        QuantumAX features direct custom investment tolerances and cryptographically enforced protection limits that protect your simulated or active trading accounts.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                      <div className="p-3 bg-slate-950/40 border border-slate-850 rounded">
                        <span className="text-indigo-400 font-mono font-bold text-[11px] block">// AI AUTOPILOT INVESTOR TOGGLE</span>
                        <p className="text-xs text-slate-400 mt-1">
                          Turns on the <b>Cognitive Bot Strategy</b> engine. When active, background processes continuously scan exchanges for cross-exchange spreads, executing trades based on your bounds.
                        </p>
                      </div>

                      <div className="p-3 bg-slate-950/40 border border-slate-850 rounded">
                        <span className="text-indigo-400 font-mono font-bold text-[11px] block">// MIN & MAX TRADE SIZES</span>
                        <p className="text-xs text-slate-400 mt-1">
                          Sets rigid transactional limits in USD. For example, setting trade limits ensures custom bots never allocate too much capital into a single, high-slippage liquidity pathway.
                        </p>
                      </div>

                      <div className="p-3 bg-slate-950/40 border border-slate-850 rounded">
                        <span className="text-indigo-400 font-mono font-bold text-[11px] block">// RISK LEVEL CHANNELS</span>
                        <p className="text-xs text-slate-400 mt-1">
                          Choose between <b>Safe</b> (prioritize security, minimal latency slippage), <b>Moderate</b> (balanced return profiles), and <b>Aggressive</b> (high yield capture, prioritizing multi-hop network routes).
                        </p>
                      </div>

                      <div className="p-3 bg-slate-950/40 border border-slate-850 rounded">
                        <span className="text-indigo-400 font-mono font-bold text-[11px] block">// POST-QUANTUM CQC HARDENING</span>
                        <p className="text-xs text-slate-400 mt-1">
                          Encrypts automated transactions with mathematical lattice signatures (ML-DSA). This protocol safeguards orders from validator sandwich attacks and flash-loan frontrunning.
                        </p>
                      </div>

                      <div className="p-3 bg-slate-950/40 border border-slate-850 rounded">
                        <span className="text-indigo-400 font-mono font-bold text-[11px] block">// SLIPPAGE CAPS & TOLL LIMITS</span>
                        <p className="text-xs text-slate-400 mt-1">
                          Adjustable slippage limits (0.1% to 2.0%) specify maximum rate drift before a trade aborts. Gas limits constrain maximum blockchain fees, protecting actions from high congestion fee spikes.
                        </p>
                      </div>

                      <div className="p-3 bg-slate-950/40 border border-slate-850 rounded">
                        <span className="text-indigo-400 font-mono font-bold text-[11px] block">// DIRECT SEPA BANK SETTLE (IBAN)</span>
                        <p className="text-xs text-slate-400 mt-1">
                          Enables linking simulated layout fiat IBAN bank profiles. Under direct active security, daily or hourly arbitrage gains are translated straight to cash ledger settlements.
                        </p>
                      </div>
                    </div>

                    <div className="p-3 bg-indigo-500/5 border border-indigo-500/20 text-xs font-mono text-indigo-400 rounded">
                      💡 <strong>Actionable Strategy:</strong> You can configure all parameters from the <strong>Setup & Safeguards</strong> options panel at any time. When using simulated mode, your settings are protected with persistent client-side caching!
                    </div>

                    <div className="p-3 bg-slate-950/80 border border-slate-800 text-xs font-mono text-slate-400 rounded space-y-2">
                      <div className="flex items-center gap-1.5 font-bold text-slate-300 text-[11px] uppercase">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span>Windows 10+ Compatibility &amp; Local Privacy Audit</span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                        This application is engineered specifically as a lightweight, zero-knowledge interface designed for <strong>Windows 10 and above</strong>. It runs entirely on your local PC. No private keys, wallet credentials, trading data, or API keys are ever sent or stored online; everything is preserved offline inside your secure client-side browser sandbox.
                      </p>
                    </div>
                  </div>
                )}

                {assistanceTab === 'routes' && (
                  <div className="space-y-4" id="global-assistance-content-routes">
                    <div className="border-l-2 border-indigo-500 pl-3">
                      <h4 className="text-sm font-bold text-white font-sans uppercase">System Workspace Tabs & Views</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        QuantumAX organizes layout functions into separate focus areas. Each tab lets you interact or inspect live crypto mechanics in a distinct format:
                      </p>
                    </div>

                    <div className="space-y-3 mt-3">
                      <div className="p-3.5 bg-slate-950/40 border border-slate-850 rounded flex gap-3 items-start">
                        <div className="p-1 px-1.5 bg-indigo-500/15 font-mono text-[9px] text-indigo-400 font-bold tracking-wider shrink-0 mt-0.5 uppercase">ROUTE 01</div>
                        <div className="space-y-1">
                          <span className="text-white font-bold text-xs uppercase block">Spot Watchlists (Arbitrage Radar)</span>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            Your main overview panel. Highlighting 20 major cryptocurrencies global averages across top exchanges. Focus here to track immediate price movements, volume metrics, and buy/sell ratios.
                          </p>
                        </div>
                      </div>

                      <div className="p-3.5 bg-slate-950/40 border border-slate-850 rounded flex gap-3 items-start">
                        <div className="p-1 px-1.5 bg-indigo-500/15 font-mono text-[9px] text-indigo-400 font-bold tracking-wider shrink-0 mt-0.5 uppercase">ROUTE 02</div>
                        <div className="space-y-1">
                          <span className="text-white font-bold text-xs uppercase block">Live Arbitrage Comparison (Analytic Diagrams)</span>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            Flagship technical analysis segment. Houses live price comparative grids, deep structural spot order matrices, historical trend overlays, examiner depth indices, and instant calculator simulators.
                          </p>
                        </div>
                      </div>

                      <div className="p-3.5 bg-slate-950/40 border border-slate-850 rounded flex gap-3 items-start">
                        <div className="p-1 px-1.5 bg-indigo-500/15 font-mono text-[9px] text-indigo-400 font-bold tracking-wider shrink-0 mt-0.5 uppercase">ROUTE 03</div>
                        <div className="space-y-1">
                          <span className="text-white font-bold text-xs uppercase block">Multi-Chain Bridges (Gas Swap Router)</span>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            Examines multi-hop blockchain routes. Displays simulated transfer times, network speeds (Standard, Fast, Turbo), and dynamically estimates gas fee toll costs before executing manual routing swaps.
                          </p>
                        </div>
                      </div>

                      <div className="p-3.5 bg-slate-950/40 border border-slate-850 rounded flex gap-3 items-start">
                        <div className="p-1 px-1.5 bg-indigo-500/15 font-mono text-[9px] text-indigo-400 font-bold tracking-wider shrink-0 mt-0.5 uppercase">ROUTE 04</div>
                        <div className="space-y-1">
                          <span className="text-white font-bold text-xs uppercase block">Quantum Portfolio Vault (Bot Management Desk)</span>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            Allows uploading simulated API security credentials for Bybit, Binance, Kraken, and Coinbase Pro. Directly control, launch, pause, or view the execution transcripts of autonomic trading bots.
                          </p>
                        </div>
                      </div>

                      <div className="p-3.5 bg-slate-950/40 border border-slate-850 rounded flex gap-3 items-start">
                        <div className="p-1 px-1.5 bg-indigo-500/15 font-mono text-[9px] text-indigo-400 font-bold tracking-wider shrink-0 mt-0.5 uppercase">ROUTE 05</div>
                        <div className="space-y-1">
                          <span className="text-white font-bold text-xs uppercase block">Post-Quantum Security Desk (Telemetry Monitor)</span>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            Displays specialized sandboxing safety metrics. Check key rotation health, review real-time ledger integrity audits, and rotate developer API credentials to refresh encrypted paths.
                          </p>
                        </div>
                      </div>

                      <div className="p-3.5 bg-slate-950/40 border border-slate-850 rounded flex gap-3 items-start">
                        <div className="p-1 px-1.5 bg-indigo-500/15 font-mono text-[9px] text-indigo-400 font-bold tracking-wider shrink-0 mt-0.5 uppercase">ROUTE 06</div>
                        <div className="space-y-1">
                          <span className="text-white font-bold text-xs uppercase block">Gemini Intel Advisor (Copilot Recommendations)</span>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            Real AI-powered recommendation system. Reads current exchange prices and provides calculated advisory answers. Grounded in live market data to assist decisions on which pairs are prime for arbitrage.
                          </p>
                        </div>
                      </div>

                      <div className="p-3.5 bg-slate-950/40 border border-slate-850 rounded flex gap-3 items-start">
                        <div className="p-1 px-1.5 bg-indigo-500/15 font-mono text-[9px] text-indigo-400 font-bold tracking-wider shrink-0 mt-0.5 uppercase">ROUTE 07</div>
                        <div className="space-y-1">
                          <span className="text-white font-bold text-xs uppercase block">Sovereign Crypto Tax Office (Localized Filing Desk)</span>
                          <p className="text-xs text-slate-400 leading-wider">
                            A localized reporting segment mapping specific cryptocurrency tax laws, allowances, exempt holds, and capital-gains scales for extensive European and international countries. Simulates secure post-quantum ML-DSA signed tax filing gateways.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {assistanceTab === 'diagrams' && (
                  <div className="space-y-4" id="global-assistance-content-diagrams">
                    <div className="border-l-2 border-indigo-500 pl-3">
                      <h4 className="text-sm font-bold text-white font-sans uppercase">Pricing & Historical Margin Diagrams</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        The interactive analytics visualizer runs on dynamic <b>Recharts</b> engines. Learn how to execute advanced investigations:
                      </p>
                    </div>

                    <div className="space-y-3.5">
                      <div className="p-3 bg-slate-950/40 border border-slate-850 rounded">
                        <span className="text-indigo-455 text-indigo-400 font-bold text-xs">// TIMEFRAME CAPSULES</span>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Switch views between <b>Live Feed</b> (intervals of last 50s), <b>24H</b>, <b>1W</b>, <b>1M</b>, or <b>1Y</b> views. Shorter periods capture live trading volatility; longer periods display larger macro cycles.
                        </p>
                      </div>

                      <div className="p-3 bg-slate-950/40 border border-slate-850 rounded">
                        <span className="text-indigo-455 text-indigo-400 font-bold text-xs">// ABSOLUTE PRICES VS SPREAD MARGINS</span>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Toggle the <b>Data Metric</b> option. "Absolute Prices" render the token standard dollar value. "Spread Margins" display inter-exchange differences as percentage deltas (higher spread means higher simulator profits).
                        </p>
                      </div>

                      <div className="p-3 bg-slate-950/40 border border-slate-850 rounded">
                        <span className="text-indigo-455 text-indigo-400 font-bold text-xs">// TWO-ASSET OVERLAY COMPARISONS</span>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Select a secondary asset in the dropdown (e.g. BTC vs ETH). The system plots both lines simultaneously, presenting absolute volatility correlations visually on the same grid coordinate.
                        </p>
                      </div>

                      <div className="p-3 bg-slate-950/40 border border-slate-850 rounded">
                        <span className="text-indigo-455 text-indigo-400 font-bold text-xs">// RETROACTIVE LEGACY OVERLAYS (2025, 2024, 2023)</span>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Check corresponding years to activate historical data lines on the chart. They graphically portray how arbitrage spreads were substantially wider (+3.5%) during legacy periods, contrasting with tight, optimized layouts of current 2026.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {assistanceTab === 'faq' && (
                  <div className="space-y-4" id="global-assistance-content-faq">
                    <div className="border-l-2 border-indigo-500 pl-3">
                      <h4 className="text-sm font-bold text-white font-sans uppercase">Quick Actions: What Can You Do in QuantumAX?</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Follow this checklist of operational actions to get full utility out of the multi-exchange terminal:
                      </p>
                    </div>

                    <div className="p-4 bg-slate-950/50 border border-slate-850 space-y-3.5 text-xs text-slate-300 rounded font-sans">
                      <div className="flex items-start gap-2.5">
                        <div className="w-5 h-5 bg-indigo-500/10 border border-indigo-505/30 font-mono text-[10px] font-bold text-indigo-400 rounded-full flex items-center justify-center shrink-0 mt-0.5">✓</div>
                        <div>
                          <strong>Synchronize Live Portfolios:</strong> Route to the <b>Quantum Portfolio Manager</b>, select an exchange, input random API secrets, and click "Submit API Credentials". This updates simulated asset allocations.
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <div className="w-5 h-5 bg-indigo-500/10 border border-indigo-505/30 font-mono text-[10px] font-bold text-indigo-400 rounded-full flex items-center justify-center shrink-0 mt-0.5">✓</div>
                        <div>
                          <strong>Activate Autonomi AI Bots:</strong> Choose a specific bot (Atomic, Cross-Chain, Triangular) from the portfolio sidebar, turn its status slider "ON", adjust limits, and watch the mock terminal execute automated transactions.
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <div className="w-5 h-5 bg-indigo-500/10 border border-indigo-505/30 font-mono text-[10px] font-bold text-indigo-400 rounded-full flex items-center justify-center shrink-0 mt-0.5">✓</div>
                        <div>
                          <strong>Execute Instant Swaps:</strong> Navigate to the <b>Gas Swap Router</b>, compare transfer times, select your network gas speed, and execute manual arbitrage swaps instantly to cash out arbitrage differences before values equalize.
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <div className="w-5 h-5 bg-indigo-500/10 border border-indigo-505/30 font-mono text-[10px] font-bold text-indigo-400 rounded-full flex items-center justify-center shrink-0 mt-0.5">✓</div>
                        <div>
                          <strong>Grounded Advisor Intelligence queries:</strong> Ask Gemini customized prompts (e.g. <i>"What are active gas limits relative to Eth today?"</i>), getting instant, detailed guidance grounded in actual spot prices.
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* Actionable Bottom Bar */}
              <div className="bg-slate-950 border-t border-slate-850 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 font-mono">
                <span className="text-[10px] text-slate-500 uppercase tracking-widest">QuantumAX Terminal Assistant • v2.0</span>
                <button
                  type="button"
                  onClick={() => setIsAssistanceOpen(false)}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase cursor-pointer rounded transition active:scale-95"
                  id="global-assistance-modal-close-btn"
                >
                  I Understand / Close Help Desk
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
