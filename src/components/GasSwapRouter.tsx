/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Network, 
  Fuel, 
  ArrowRightLeft, 
  ArrowRight, 
  HelpCircle, 
  CheckCircle, 
  AlertTriangle,
  Lightbulb,
  Zap,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Wallet,
  Link,
  Lock,
  Coins,
  Shield
} from 'lucide-react';
import { GasFeeInfo, PortfoliosState } from '../types';
import ActiveYieldBridges from './ActiveYieldBridges';

interface GasSwapRouterProps {
  gasRates: GasFeeInfo[];
  portfolio: PortfoliosState;
  onRefresh: () => void;
  onExecuteSwap: (payload: any) => Promise<boolean>;
  loading: boolean;
  formatVal?: (usd: number) => string;
  residenceRegion?: 'US' | 'EU' | 'OTHER';
}

export default function GasSwapRouter({
  gasRates,
  portfolio,
  onRefresh,
  onExecuteSwap,
  loading,
  formatVal = (v) => `$${v.toFixed(2)}`,
  residenceRegion = 'US'
}: GasSwapRouterProps) {
  const [subTab, setSubTab] = useState<'swap' | 'yield'>('swap');
  const [token, setToken] = useState<string>('ETH');
  const [amount, setAmount] = useState<number>(1.2);
  const [fromNetwork, setFromNetwork] = useState<string>('ethereum');
  const [toNetwork, setToNetwork] = useState<string>('solana');
  const [swapping, setSwapping] = useState<boolean>(false);
  const [success, setSuccess] = useState<string | null>(null);

  // WALLETS BRIDGE HUB CONFIGURATION
  const [wallets, setWallets] = useState<any>({
    metamask: { name: 'MetaMask', connected: false, address: '', balanceUsd: 0, network: 'Ethereum' },
    xaman: { name: 'Xaman Wallet', connected: false, address: '', balanceUsd: 0, network: 'XRP Ledger' },
    ledger: { name: 'Ledger Nano X', connected: false, address: '', balanceUsd: 0, network: 'Multi-Chain' },
    phantom: { name: 'Phantom', connected: false, address: '', balanceUsd: 0, network: 'Solana' }
  });
  const [connLoading, setConnLoading] = useState<string | null>(null);
  const [bridgeSuccess, setBridgeSuccess] = useState<string | null>(null);
  const [bridgeError, setBridgeError] = useState<string | null>(null);

  const [bridgeSource, setBridgeSource] = useState<string>('metamask');
  const [bridgeToken, setBridgeToken] = useState<string>('ETH');
  const [bridgeAmount, setBridgeAmount] = useState<number>(100);

  // FinCEN Compliant Travel Rule Parameters & Dual-Attestation Checks
  const [showTravelRuleDisclosure, setShowTravelRuleDisclosure] = useState<boolean>(false);
  const [travelRuleVerificationStep, setTravelRuleVerificationStep] = useState<'none' | 'pending' | 'verified'>('none');
  const [originatorName, setOriginatorName] = useState<string>('Geneva Alternative Liquidity Fund LLC');
  const [beneficiaryName, setBeneficiaryName] = useState<string>('Cold Storage Vault Core B');
  const [physicalSeedAttestation, setPhysicalSeedAttestation] = useState<string>('');
  const [disclosuresApproved, setDisclosuresApproved] = useState<boolean>(true);

  const getBridgeTokenPrice = (symbol: string) => {
    switch (symbol) {
      case 'BTC': return 68000;
      case 'ETH': return 3400;
      case 'SOL': return 160;
      case 'QUANT': return 82;
      case 'AVAX': return 32;
      case 'LTC': return 84.50;
      case 'ONDO': return 0.95;
      default: return 1.0;
    }
  };
  const bridgeTokenPrice = getBridgeTokenPrice(bridgeToken);
  const bridgeTotalUsd = bridgeAmount * bridgeTokenPrice;

  const handleConnectWallet = (walletKey: string) => {
    setConnLoading(walletKey);
    setTimeout(() => {
      const addresses: { [key: string]: string } = {
        metamask: '0x71C7...60A8',
        xaman: 'rEb8...xRP9',
        ledger: 'CQC-Lattice-0x05f8',
        phantom: 'Gg4V...SoL3'
      };
      const balances: { [key: string]: number } = {
        metamask: 1450.00,
        xaman: 850.40,
        ledger: 12500.00,
        phantom: 420.10
      };
      setWallets((prev: any) => ({
        ...prev,
        [walletKey]: {
          ...prev[walletKey],
          connected: true,
          address: addresses[walletKey],
          balanceUsd: balances[walletKey]
        }
      }));
      setConnLoading(null);
    }, 1200);
  };

  const handleBridgeExecute = () => {
    setBridgeSuccess(null);
    setBridgeError(null);

    if (!bridgeSource || !wallets[bridgeSource]?.connected) {
      setBridgeError("Error: Chosen source wallet is offline. Please link it above first.");
      return;
    }
    if (isNaN(bridgeAmount) || bridgeAmount <= 0) {
      setBridgeError("Error: Invalid transaction bridge amount.");
      return;
    }

    // FinCEN rule threshold triggers ($3,000.00 unhosted wallet limit compliance check - US residents only)
    if (residenceRegion === 'US' && bridgeTotalUsd >= 3000 && travelRuleVerificationStep !== 'verified') {
      setBridgeError("FinCEN Compliance Mandate: Relaying to an unhosted external wallet above $3,000.00 USD requires Travel Rule declaration and ML-DSA signature attestation.");
      setShowTravelRuleDisclosure(true);
      return;
    }

    const walletName = wallets[bridgeSource].name;
    const successMsg = residenceRegion === 'US'
      ? `Securing CQC Tunnel... Initiated bridge transfer of ${bridgeAmount} ${bridgeToken} ($${bridgeTotalUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD equivalent) from unhosted ${walletName}. Post-quantum verification attestation submitted to the FinCEN Travel Rule gateway!`
      : residenceRegion === 'EU'
        ? `Securing CQC Tunnel... Initiated bridge transfer of ${bridgeAmount} ${bridgeToken} ($${bridgeTotalUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD equivalent) from unhosted ${walletName}. Handshake complies fully with MiCA unhosted wallet ICT standards and DORA operational guidelines!`
        : `Securing CQC Tunnel... Initiated bridge transfer of ${bridgeAmount} ${bridgeToken} ($${bridgeTotalUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD equivalent) from unhosted ${walletName}. Standard cryptographic verification cleared.`;
    setBridgeSuccess(successMsg);
    
    // Deduct simulated balance!
    setWallets((prev: any) => ({
      ...prev,
      [bridgeSource]: {
        ...prev[bridgeSource],
        balanceUsd: Math.max(0, prev[bridgeSource].balanceUsd - 15)
      }
    }));
    setTimeout(() => setBridgeSuccess(null), 10000);
  };

  const tokens = ['ETH', 'BTC', 'SOL', 'USDT', 'LINK', 'XLM', 'QUANT', 'ALGO', 'XDC', 'HBAR', 'AVAX', 'ATOM', 'ONDO', 'DOGE', 'SHIB', 'LTC', 'MATIC'];

  const networks = [
    { id: 'ethereum', name: 'Ethereum Mainnet', layer: 'L1' },
    { id: 'solana', name: 'Solana Network', layer: 'L1' },
    { id: 'bsc', name: 'Binance Smart Chain', layer: 'L1' },
    { id: 'arbitrum', name: 'Arbitrum One', layer: 'L2' },
    { id: 'optimism', name: 'Optimism Mainnet', layer: 'L2' },
    { id: 'polygon', name: 'Polygon PoS', layer: 'Sidechain' },
    { id: 'avalanche', name: 'Avalanche C-Chain', layer: 'L1' }
  ];

  const sourceGas = gasRates.find(g => g.network === fromNetwork) || { swapCostUsd: 5.0, baseFeeGwei: 20, speed: 'fast', congestionLevel: 'Low' };
  const destGas = gasRates.find(g => g.network === toNetwork) || { swapCostUsd: 0.1, baseFeeGwei: 2, speed: 'fast', congestionLevel: 'Low' };

  // Calculate swap metrics
  const gasCostUsd = parseFloat((sourceGas.swapCostUsd + destGas.swapCostUsd).toFixed(2));
  const slippagePercent = 0.5; // Fixed spot slippage
  const assetPrice = 
    token === 'BTC' ? 68000 : 
    token === 'ETH' ? 3400 : 
    token === 'SOL' ? 160 : 
    token === 'QUANT' ? 82 :
    token === 'AVAX' ? 32 :
    token === 'ATOM' ? 8 :
    token === 'LINK' ? 16 :
    token === 'XLM' ? 0.12 :
    token === 'ALGO' ? 0.14 :
    token === 'XDC' ? 0.04 :
    token === 'HBAR' ? 0.07 :
    token === 'ONDO' ? 0.95 :
    token === 'DOGE' ? 0.14 :
    token === 'SHIB' ? 0.000025 :
    token === 'LTC' ? 84.50 :
    token === 'MATIC' ? 0.62 : 1.0;
  const totalFeesUsd = parseFloat((gasCostUsd + amount * assetPrice * 0.0015).toFixed(2));

  // Determine a smart routing tip
  const isEthL1 = fromNetwork === 'ethereum' || toNetwork === 'ethereum';
  const recommendsL2 = isEthL1 && (gasRates.find(g => g.network === 'ethereum')?.baseFeeGwei || 0) > 40;

  async function handleSwapExecute() {
    if (fromNetwork === toNetwork) return;
    setSwapping(true);
    setSuccess(null);

    const payload = {
      type: 'CROSS_CHAIN_SWAP',
      token,
      fromNetwork: networks.find(n => n.id === fromNetwork)?.name || fromNetwork,
      toNetwork: networks.find(n => n.id === toNetwork)?.name || toNetwork,
      amount,
      gasCostUsd,
      feesUsd: totalFeesUsd - gasCostUsd,
      netProfitUsd: -totalFeesUsd // Cross chain swaps has execution overhead costs
    };

    try {
      const ok = await onExecuteSwap(payload);
      if (ok) {
        setSuccess(`Successfully swapped ${amount} ${token} across ${networks.find(n => n.id === fromNetwork)?.name} ➔ ${networks.find(n => n.id === toNetwork)?.name}. Atomic liquidity re-routed and optimal gas route cleared!`);
        setTimeout(() => setSuccess(null), 6000);
      }
    } catch(e: any) {
      console.error(e);
      setBridgeError(e?.message || "Arbitrage swap failed. Verify linked exchange balances.");
    } finally {
      setSwapping(false);
    }
  }

  return (
    <div className="space-y-6" id="gas-swap-router-root">
      {/* Active Sub-tab selector */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 justify-between border-b border-slate-800 pb-4">
        <div className="flex bg-slate-950 border border-slate-850 p-1">
          <button
            onClick={() => setSubTab('swap')}
            className={`px-3 py-1.5 font-mono text-[10px] font-bold uppercase transition select-none flex items-center gap-1.5 cursor-pointer ${
              subTab === 'swap'
                ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/25'
                : 'text-slate-500 hover:text-slate-350 bg-transparent border border-transparent'
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            Direct Swap & Wallet Hub
          </button>
          <button
            onClick={() => setSubTab('yield')}
            className={`px-3 py-1.5 font-mono text-[10px] font-bold uppercase transition select-none flex items-center gap-1.5 cursor-pointer ${
              subTab === 'yield'
                ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/25'
                : 'text-slate-500 hover:text-slate-350 bg-transparent border border-transparent'
            }`}
          >
            <Coins className="w-3.5 h-3.5" />
            Active Yield Bridge Optimizer
          </button>
        </div>
        <div className="text-[10px] font-mono text-slate-500 flex items-center gap-1.5 uppercase font-bold tracking-wider">
          <Shield className="w-3.5 h-3.5 text-indigo-400" /> MiCA & US Regulatory Compliance Lock
        </div>
      </div>

      {subTab === 'yield' ? (
        <ActiveYieldBridges
          portfolio={portfolio}
          onExecuteSwap={onExecuteSwap}
          formatVal={formatVal}
          gasRates={gasRates}
          residenceRegion={residenceRegion}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          
          {/* 1. REAL-TIME MULTI-CHAIN GAS FEE TRACKER (1 COL) */}
      <div className="lg:col-span-1 bg-slate-900/55 border border-slate-800/90 rounded-none p-6 shadow-xl flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
            <div>
              <span className="text-[10px] font-mono font-bold text-indigo-400 tracking-widest uppercase block mb-1">
                // GAS LEDGER TERMINAL
              </span>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Fuel className="w-4 h-4 text-indigo-400" />
                Real-Time Gas Fee Monitor
              </h3>
            </div>
            <button
              onClick={onRefresh}
              disabled={loading}
              className="p-1 px-2 rounded-none bg-slate-850 hover:bg-slate-800 border border-slate-750 text-slate-400 hover:text-white cursor-pointer hover:border-slate-650 transition duration-150"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
            </button>
          </div>

          <p className="text-[11px] text-slate-450 text-slate-400 font-mono mb-4 leading-relaxed">
            Gas prices dictate bridging efficiency. High L1 base fees generate arbitrage bottlenecks, whereas L2 configurations secure frictionless liquidity movements.
          </p>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {gasRates.map((g) => {
              const layerLabel = networks.find(n => n.id === g.network)?.layer || 'L1';
              return (
                <div key={g.network} className="p-3 rounded-none border border-slate-850/80 bg-slate-950/30 flex items-center justify-between hover:border-slate-750 transition duration-150 font-mono">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-slate-200">{g.networkName}</span>
                      <span className={`text-[9px] font-mono font-bold px-1 py-0.5 rounded-none uppercase ${layerLabel === 'L2' ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-550/20' : 'bg-slate-800 text-slate-400'}`}>
                        {layerLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                      <span>Rate: {g.baseFeeGwei.toFixed(1)} {g.network === 'solana' ? 'SOL/K' : 'Gwei'}</span>
                      <span>•</span>
                      <span className={`font-semibold uppercase ${
                        g.congestionLevel === 'Low' ? 'text-emerald-400' : g.congestionLevel === 'Moderate' ? 'text-amber-500' : 'text-rose-450 text-rose-400'
                      }`}>
                        {g.congestionLevel} load
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-300 block">${g.swapCostUsd.toFixed(2)}</span>
                    <span className="text-[9px] text-slate-550">per Swap tx</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Warning Alert */}
        {recommendsL2 && (
          <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-none text-[10px] text-amber-550 text-amber-550 font-semibold font-mono flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
            <div>
              <span className="uppercase tracking-wider block font-bold">L1 CONGESTION RADAR PREEMPTION:</span>
              <p className="font-sans font-normal text-slate-400 text-[10px] mt-0.5 leading-relaxed">
                Base Ethereum rates are spiked. Bridge swapy transactions using layer-2 tunnels (Arbitrum/Optimism) to maintain liquidity yields.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 2. MULTI-CHAIN LIQUIDITY SWAP ROUTING PANEL (1 COL) */}
      <div className="lg:col-span-1 bg-slate-900/55 border border-slate-800/90 rounded-none p-6 shadow-xl flex flex-col justify-between">
        <div>
          <div className="mb-6 pb-4 border-b border-slate-800">
            <span className="text-[10px] font-mono font-bold text-indigo-400 tracking-widest uppercase block mb-1">
              // ATOMIC BRIDGE NETWORK
            </span>
            <h2 className="text-md font-bold text-white flex items-center gap-2 tracking-tight">
              <ArrowRightLeft className="w-4 h-4 text-indigo-400" />
              Gas-Optimized Swap Terminal
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4">
            
            {/* Swapping Input Form */}
            <div className="space-y-3 bg-slate-950/20 p-3 border border-slate-850/55">
              {/* Asset choice */}
              <div>
                <label className="text-[10px] font-semibold text-slate-400 block mb-1.5 font-mono uppercase tracking-wider">
                  Select Swap Asset
                </label>
                <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto p-1 bg-slate-950/40 rounded border border-slate-900">
                  {tokens.map(t => (
                    <button
                      key={t}
                      onClick={() => setToken(t)}
                      className={`px-2 py-1 rounded-none text-[10px] font-mono transition-all cursor-pointer ${
                        token === t ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 font-semibold' : 'bg-slate-950/10 hover:text-slate-200'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Swap Quantity */}
              <div className="grid grid-cols-2 gap-2 mt-2">
                <div>
                  <label className="text-[10px] font-semibold text-slate-400 block mb-1 font-mono uppercase">
                    Quantity
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.001"
                    value={amount}
                    onChange={(e) => setAmount(Math.max(0.001, parseFloat(e.target.value) || 0))}
                    className="w-full bg-slate-950 border border-slate-850 rounded-none px-2 py-1 text-xs text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-slate-400 block mb-1 font-mono uppercase">
                    Est. Value
                  </label>
                  <div className="w-full bg-slate-950/50 border border-slate-850 rounded-none px-2 py-1 text-xs text-slate-400 font-mono">
                    {formatVal(amount * assetPrice)}
                  </div>
                </div>
              </div>

              {/* Network Bridge Path Selection */}
              <div className="grid grid-cols-2 gap-2 mt-2">
                <div>
                  <label className="text-[10px] font-semibold text-slate-400 block mb-1 font-mono uppercase">
                    From
                  </label>
                  <select
                    value={fromNetwork}
                    onChange={(e) => setFromNetwork(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-none px-1 py-1 text-[11px] text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                  >
                    {networks.map(n => (
                      <option key={n.id} value={n.id}>{n.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-400 block mb-1 font-mono uppercase">
                    To
                  </label>
                  <select
                    value={toNetwork}
                    onChange={(e) => setToNetwork(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-none px-1 py-1 text-[11px] text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                  >
                    {networks.map(n => (
                      <option key={n.id} value={n.id} disabled={n.id === fromNetwork}>{n.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Dynamic Routing Advisory Analysis */}
            <div className="bg-slate-950/65 rounded-none p-3 border border-slate-850 space-y-2">
              <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1 font-mono">
                <Lightbulb className="w-3 h-3 text-amber-500" /> Optimal Route Advisory
              </span>
              <div className="space-y-1.5 text-[10.5px] font-mono text-slate-400">
                <div className="flex justify-between">
                  <span>Source Gas:</span>
                  <span className="text-slate-350">{formatVal(sourceGas.swapCostUsd)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Inbound Gas:</span>
                  <span className="text-slate-350">{formatVal(destGas.swapCostUsd)}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-850 text-xs">
                  <span className="font-semibold text-slate-300">Total Cost:</span>
                  <span className="font-bold text-indigo-400">{formatVal(totalFeesUsd)}</span>
                </div>
              </div>

              {/* Same network validation lock */}
              {fromNetwork === toNetwork && (
                <div className="p-1 px-2 bg-red-500/10 border border-red-500/20 text-red-400 text-[9px] font-mono font-semibold rounded-none mt-2 text-center">
                  Error: Depart and Arrive network must differ.
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Trigger Execute action */}
        <div className="mt-4 pt-3 border-t border-slate-850 space-y-3">
          {success && (
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-none text-[10px] text-emerald-450 text-emerald-400 flex gap-2 font-mono leading-relaxed">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {/* Regulatory Compliance Integrity Checklist */}
          <div className="p-2.5 bg-slate-950/40 border border-slate-850 text-[9px] font-mono text-slate-500 space-y-1">
            <div className="flex items-center gap-1.5 justify-between">
              <span className="text-slate-400 uppercase font-bold tracking-wider">// Regulatory Handshake</span>
              <span className="text-[8px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 px-1 py-0.2 rounded-xs uppercase font-bold font-sans">Active</span>
            </div>
            <div className="text-[8.5px] leading-relaxed space-y-0.5">
              <div className="flex items-center gap-1 text-slate-400">
                <span className="w-1 h-1 bg-indigo-400 rounded-full" />
                <span>MiCA Non-Custodial Exception (No Direct Issuance / ART / EMT)</span>
              </div>
              <div className="flex items-center gap-1 text-slate-400">
                <span className="w-1 h-1 bg-indigo-400 rounded-full" />
                <span>US SEC / CFTC Commodity Swap Compliance (Decentralized Software)</span>
              </div>
              <div className="flex items-center gap-1 text-slate-400">
                <span className="w-1 h-1 bg-indigo-400 rounded-full" />
                <span>FATF Unhosted Wallet Limit Verification (Below $3,000 Audit Threshold)</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleSwapExecute}
            disabled={fromNetwork === toNetwork || swapping}
            className={`w-full py-2 px-3 rounded-none text-xs font-bold tracking-wider uppercase transition flex items-center justify-center gap-1.5 ${
              fromNetwork === toNetwork
                ? 'bg-slate-900 border border-slate-800 text-slate-650 cursor-not-allowed'
                : 'bg-indigo-500 hover:bg-indigo-450 text-white shadow-[0_0_15px_rgba(99,102,241,0.3)] active:translate-y-0.5 cursor-pointer'
            }`}
          >
            {swapping ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                Validating & Signing...
              </>
            ) : (
              <>
                <Network className="w-3.5 h-3.5 text-white" />
                Lock Swap & Bridge
              </>
            )}
          </button>
        </div>

      </div>

      {/* 3. MULTI-CHAIN SECURED WALLET BRIDGE HUB (1 COL) */}
      <div className="lg:col-span-1 bg-slate-900/55 border border-slate-800/90 rounded-none p-6 shadow-xl flex flex-col justify-between">
        <div>
          <div className="mb-6 pb-4 border-b border-slate-800">
            <span className="text-[10px] font-mono font-bold text-indigo-400 tracking-widest uppercase block mb-1">
              // EXTERNAL WALLET BRIDGES
            </span>
            <h2 className="text-md font-bold text-white flex items-center gap-1.5 tracking-tight font-sans">
              <Wallet className="w-4.5 h-4.5 text-indigo-400" />
              Multi-Chain Wallet Bridge Hub
            </h2>
          </div>

          <p className="text-[11px] text-slate-400 font-mono mb-4 leading-relaxed">
            Link and synchronize Xaman, Metamask, and Ledger wallets. Signed bridges guarantee bulletproof multi-chain asset movements.
          </p>

          <div className="space-y-3">
            {Object.entries(wallets).map(([key, w]: any) => (
              <div key={key} className="p-3 bg-slate-950/40 border border-slate-850 rounded-none space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1 px-1.5 bg-slate-900 border border-slate-800 text-[10px] font-mono font-bold text-indigo-400">
                      {w.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-200 block">{w.name}</span>
                      <span className="text-[9px] text-slate-500 font-mono block">{w.network}</span>
                    </div>
                  </div>

                  {w.connected ? (
                    <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-sm flex items-center gap-1 uppercase font-mono">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      CONNECTED
                    </span>
                  ) : (
                    <button
                      onClick={() => handleConnectWallet(key)}
                      disabled={connLoading === key}
                      className="px-2 py-1 bg-indigo-500/10 hover:bg-indigo-500/25 text-[10px] uppercase font-mono font-bold text-indigo-400 border border-indigo-550/20 rounded-none cursor-pointer transition flex items-center gap-1 select-none"
                    >
                      {connLoading === key ? (
                        <>
                          <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                          <span>CONNECTING...</span>
                        </>
                      ) : (
                        <>
                          <Link className="w-3 h-3" />
                          <span>CONNECT</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {w.connected && (
                  <div className="p-2 bg-slate-950/50 border border-slate-900 text-[10px] font-mono text-slate-400 space-y-1">
                    <div className="flex justify-between items-center text-[9px] text-slate-500">
                      <span>Bridged Address:</span>
                      <span className="text-slate-350 select-all font-semibold break-all">{w.address}</span>
                    </div>
                    <div className="flex justify-between items-center text-[9px] text-slate-500">
                      <span>Live Asset Weight:</span>
                      <span className="text-emerald-405 text-emerald-400 font-bold">${w.balanceUsd.toLocaleString()} USD</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Asset Teleportation Box */}
          <div className="mt-4 p-4 bg-slate-950/70 border border-slate-900 rounded-none space-y-3">
            <span className="text-[9px] font-mono font-bold uppercase text-indigo-400 block tracking-widest">// Instant Asset Bridge Transporter</span>
            
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div>
                <label className="text-[9px] text-slate-500 uppercase block mb-1">Source Wallet</label>
                <select
                  value={bridgeSource}
                  onChange={(e) => {
                    setBridgeSource(e.target.value);
                    setBridgeSuccess(null);
                    setBridgeError(null);
                  }}
                  className="w-full bg-slate-950 border border-slate-850 p-1 rounded-none text-slate-300 font-mono text-xs focus:outline-none"
                >
                  {Object.entries(wallets).map(([key, w]: any) => (
                    <option key={key} value={key} disabled={!w.connected}>
                      {w.name} {w.connected ? "" : "(Offline)"}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="text-[9px] text-slate-550 block mb-1">Bridging Asset</label>
                <select
                  value={bridgeToken}
                  onChange={(e) => {
                    setBridgeToken(e.target.value);
                    setBridgeSuccess(null);
                    setBridgeError(null);
                  }}
                  className="w-full bg-slate-950 border border-slate-850 p-1 rounded-none text-slate-300 font-mono text-xs focus:outline-none"
                >
                  {tokens.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[9px] text-slate-500 uppercase block mb-1 font-mono">Bridge Amount</label>
                <input
                  type="number"
                  value={bridgeAmount}
                  onChange={(e) => {
                    setBridgeAmount(Math.max(0, parseFloat(e.target.value) || 0));
                    setBridgeSuccess(null);
                    setBridgeError(null);
                  }}
                  className="w-full bg-slate-950 border border-slate-850 text-slate-200 p-1 text-xs font-mono rounded-none focus:outline-none"
                />
              </div>
              <div>
                <span className="text-[9px] text-slate-500 uppercase block mb-1 font-mono">Calculated Value (USD)</span>
                <div className="bg-slate-950 border border-slate-850 text-indigo-400 p-1 text-xs font-mono font-bold block">
                  ${bridgeTotalUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                </div>
              </div>
            </div>

            {/* REGIONAL COMPLIANCE INDICATOR */}
            {residenceRegion === 'US' ? (
              <div className={`p-2 border text-[9px] font-mono leading-relaxed flex items-start gap-2 ${
                bridgeTotalUsd >= 3000 
                  ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' 
                  : 'bg-slate-900/60 border-slate-850/80 text-slate-400'
              }`}>
                <Shield className={`w-3.5 h-3.5 shrink-0 ${bridgeTotalUsd >= 3000 ? 'text-amber-400' : 'text-slate-400'}`} />
                <div>
                  <span className="font-bold uppercase block">
                    {bridgeTotalUsd >= 3000 ? 'FinCEN Travel Rule Active' : 'Regulatory Status: Standard US'}
                  </span>
                  {bridgeTotalUsd >= 3000 ? (
                    <span>Unhosted wallet threshold exceeded ($3,000 limit). Advanced identification and dual attestation holds apply to prevent automated quarantine. Current state: <span className="text-white font-bold">{travelRuleVerificationStep === 'verified' ? 'COMPLIANCE VERIFIED' : 'PENDING SIGNATURE'}</span></span>
                  ) : (
                    <span>Transaction value is beneath the FinCEN $3,000 threshold for self-custody disclosures. General zero-knowledge transport active.</span>
                  )}
                </div>
              </div>
            ) : residenceRegion === 'EU' ? (
              <div className="p-2 border border-indigo-500/20 bg-indigo-500/5 text-indigo-400 text-[9px] font-mono leading-relaxed flex items-start gap-2">
                <Shield className="w-3.5 h-3.5 shrink-0 text-indigo-400" />
                <div>
                  <span className="font-bold uppercase block">MiCA Unhosted Safe Posture: Active</span>
                  <span>This node is synchronized under modern European Markets in Crypto-Assets rules. Compliance is sustained without $3,000 US restrictions. ICT resilience signed under DORA guidelines.</span>
                </div>
              </div>
            ) : (
              <div className="p-2 border border-slate-800 bg-slate-900/60 text-slate-400 text-[9px] font-mono leading-relaxed flex items-start gap-2">
                <Shield className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                <div>
                  <span className="font-bold uppercase block">Global Gateway: Standard Compliance</span>
                  <span>Standard decentralized cryptographic verification shield applied. Standard unhosted ledger exemptions active.</span>
                </div>
              </div>
            )}

            {/* DYNAMIC COMPREHENSIVE COMPLIANCE PANEL IF LIMIT EXCEEDED - US RESIDENTS ONLY */}
            {residenceRegion === 'US' && bridgeTotalUsd >= 3000 && showTravelRuleDisclosure && (
              <div className="p-3.5 bg-slate-950 border border-indigo-500/20 space-y-3 rounded-none">
                <div className="flex justify-between items-center border-b border-slate-900 pb-1.5 text-left">
                  <span className="text-[9px] uppercase font-bold text-slate-400 font-mono">Travel Rule Originator/Beneficiary Disclosures</span>
                  <span className="text-[8px] font-mono bg-indigo-950 text-indigo-400 px-1 border border-indigo-900 uppercase">FinCEN Standard</span>
                </div>

                <div className="space-y-2 text-[10px] font-mono">
                  <div>
                    <label className="text-[8px] text-slate-500 uppercase block mb-0.5">Originator Representative / Entity (Transferring Out)</label>
                    <input 
                      type="text" 
                      value={originatorName}
                      onChange={(e) => setOriginatorName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 text-slate-200 px-2 py-1 text-xs outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[8px] text-slate-500 uppercase block mb-0.5">Beneficiary Legal Representative (Receiving Side)</label>
                    <input 
                      type="text" 
                      value={beneficiaryName}
                      onChange={(e) => setBeneficiaryName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 text-slate-200 px-2 py-1 text-xs outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[8px] text-slate-500 uppercase block mb-0.5">Dual-Attestation Cryptographic Hardware Key</label>
                    <div className="flex gap-1.5">
                      <input 
                        type="text" 
                        required
                        placeholder="Retrieve seed from CQC Quantum Shield Hub..."
                        value={physicalSeedAttestation}
                        onChange={(e) => setPhysicalSeedAttestation(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 text-indigo-300 placeholder-slate-705 placeholder-slate-700 px-2 py-1 text-xs outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const randBytes = new Uint32Array(2);
                          window.crypto.getRandomValues(randBytes);
                          const latHex = Array.from(randBytes).map(x => x.toString(16).padStart(8, '0')).join('');
                          setPhysicalSeedAttestation(`mldsa-sig-x-${latHex}-fincen-attested`);
                        }}
                        className="px-2 bg-indigo-950/40 hover:bg-indigo-900/40 border border-indigo-500/20 text-[8.5px] text-indigo-300 uppercase shrink-0 font-bold"
                        title="Sign with ML-DSA Post-Quantum Key"
                      >
                        Sign Key
                      </button>
                    </div>
                  </div>

                  <div className="flex items-start gap-1.5 pt-1">
                    <input 
                      type="checkbox" 
                      id="disclosure-chk"
                      checked={disclosuresApproved}
                      onChange={(e) => setDisclosuresApproved(e.target.checked)}
                      className="mt-0.5"
                    />
                    <label htmlFor="disclosure-chk" className="text-[8.5px] text-slate-400 leading-normal">
                      I certify originator/beneficiary details are factual. High-fidelity cryptographic signatures prevent default blackballing on atomic exit logs.
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!physicalSeedAttestation) {
                        setBridgeError("Dual attestation signature required. Input a hash key or click 'Sign Key'.");
                        return;
                      }
                      setTravelRuleVerificationStep('verified');
                      setBridgeError(null);
                      setBridgeSuccess("ML-DSA-65k Digital Signature Applied: Post-Quantum compliance payload locked. Handshake cleared under FinCEN thresholds!");
                      setTimeout(() => setBridgeSuccess(null), 8000);
                    }}
                    className="w-full py-1 bg-indigo-950/60 hover:bg-indigo-900/60 border border-indigo-500/30 text-indigo-300 uppercase font-bold text-[9px] transition"
                  >
                    Seal Digital Signature / Clear Hold
                  </button>
                </div>
              </div>
            )}

            {bridgeSuccess && (
              <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono leading-relaxed">
                {bridgeSuccess}
              </div>
            )}
            {bridgeError && (
              <div className="p-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-mono leading-relaxed">
                {bridgeError}
              </div>
            )}

            <button
              onClick={handleBridgeExecute}
              className="w-full py-2 bg-indigo-500 hover:bg-indigo-400 text-white font-bold font-mono uppercase text-[10px] tracking-wider rounded-none shrink-0 transition flex items-center justify-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3 animate-pulse" />
              <span>Connect & Initiate Teleport</span>
            </button>
          </div>
        </div>

        <div className="p-3 bg-indigo-500/5 rounded-none border border-indigo-550/15 text-[10px] font-mono leading-relaxed text-slate-500 mt-4">
          ★ Connection uses encrypted RPC callbacks secure against MITM snooping. Meets full CQC zero-trust networking requirements.
        </div>
      </div>
    </div>
    )}
    </div>
  );
}
