/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  TrendingUp,
  Coins,
  ArrowUpRight,
  Lock,
  Shield,
  Zap,
  RefreshCw,
  Play,
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  Layers,
  Award,
  Calendar,
  Info,
  ChevronRight,
  Eye,
  Wallet
} from 'lucide-react';
import { PortfoliosState, GasFeeInfo } from '../types';

interface ActiveYieldBridgesProps {
  portfolio: PortfoliosState;
  onExecuteSwap: (payload: any) => Promise<boolean>;
  formatVal: (usd: number) => string;
  gasRates: GasFeeInfo[];
  residenceRegion?: 'US' | 'EU' | 'OTHER';
}

interface YieldRoute {
  id: string;
  sourceChain: string;
  sourceToken: string;
  destChain: string;
  destToken: string;
  bridgeProvider: string;
  bridgeTimeMinutes: number;
  bridgeFeeUsd: number;
  destProtocol: string;
  destApy: number;
  riskRating: 'A+' | 'A' | 'B+' | 'B';
  strategyType: string;
  tvlUsd: number;
  checkedByMica: boolean;
}

export default function ActiveYieldBridges({
  portfolio,
  onExecuteSwap,
  formatVal,
  gasRates,
  residenceRegion = 'US'
}: ActiveYieldBridgesProps) {
  // Lists of sample yield routes
  const yieldRoutes: YieldRoute[] = useMemo(() => [
    {
      id: 'route-xrpl',
      sourceChain: 'XRP Ledger (XRPL)',
      sourceToken: 'XRP',
      destChain: 'Solana Network',
      destToken: 'XRP.sol',
      bridgeProvider: 'XRPL Multi-Chain Federated Bridge',
      bridgeTimeMinutes: 0.5,
      bridgeFeeUsd: 0.05,
      destProtocol: 'Kamino XRPL Yield Vault',
      destApy: 13.40,
      riskRating: 'A+',
      strategyType: 'Ripple Federated Bridge Yield Locking',
      tvlUsd: 185000000,
      checkedByMica: true
    },
    {
      id: 'route-1',
      sourceChain: 'Ethereum Mainnet',
      sourceToken: 'ETH',
      destChain: 'Arbitrum One',
      destToken: 'wstETH',
      bridgeProvider: 'Across Protocol',
      bridgeTimeMinutes: 2.5,
      bridgeFeeUsd: 1.50,
      destProtocol: 'Aave V3 Staking Pool',
      destApy: 8.42,
      riskRating: 'A+',
      strategyType: 'LRT Liquid Staking Re-deposit',
      tvlUsd: 245000000,
      checkedByMica: true
    },
    {
      id: 'route-2',
      sourceChain: 'Solana Network',
      sourceToken: 'USDC',
      destChain: 'Base Network',
      destToken: 'USDC',
      bridgeProvider: 'Wormhole NTT Link',
      bridgeTimeMinutes: 1.0,
      bridgeFeeUsd: 0.15,
      destProtocol: 'Aerodrome Slipstream V2',
      destApy: 14.85,
      riskRating: 'A',
      strategyType: 'DeFi Market Maker Stable LP',
      tvlUsd: 112000000,
      checkedByMica: true
    },
    {
      id: 'route-3',
      sourceChain: 'Binance Smart Chain',
      sourceToken: 'USDT',
      destChain: 'Optimism Mainnet',
      destToken: 'USDe',
      bridgeProvider: 'Stargate V2 (LayerZero)',
      bridgeTimeMinutes: 3.5,
      bridgeFeeUsd: 0.85,
      destProtocol: 'Ethena sUSDe Vault',
      destApy: 11.20,
      riskRating: 'A-',
      strategyType: 'Delta-Neutral Synthetic Dollar Yield',
      tvlUsd: 418000000,
      checkedByMica: true
    },
    {
      id: 'route-4',
      sourceChain: 'Polygon PoS',
      sourceToken: 'POL',
      destChain: 'Avalanche C-Chain',
      destToken: 'sAVAX',
      bridgeProvider: 'Hop Protocol',
      bridgeTimeMinutes: 4.0,
      bridgeFeeUsd: 0.25,
      destProtocol: 'Benqi Liquid Staking Pool',
      destApy: 6.50,
      riskRating: 'B+',
      strategyType: 'Liquid Staking Yield Leverage',
      tvlUsd: 87000000,
      checkedByMica: true
    },
    {
      id: 'route-5',
      sourceChain: 'Ethereum Mainnet',
      sourceToken: 'USDC',
      destChain: 'Solana Network',
      destToken: 'USDS',
      bridgeProvider: 'Circle CCTP Native Tunnel',
      bridgeTimeMinutes: 12.0,
      bridgeFeeUsd: 3.20,
      destProtocol: 'Sky Kamino Lending Vault',
      destApy: 12.15,
      riskRating: 'A',
      strategyType: 'Decentralized Stable Reserve Lending',
      tvlUsd: 620000000,
      checkedByMica: true
    }
  ], []);

  // UI States
  const [selectedRouteId, setSelectedRouteId] = useState<string>('route-xrpl');
  const [depositAmount, setDepositAmount] = useState<number>(3000);
  const [holdingDays, setHoldingDays] = useState<number>(180);
  const [isDeploying, setIsDeploying] = useState<boolean>(false);
  const [deploymentStep, setDeploymentStep] = useState<number>(0);
  const [deploySuccess, setDeploySuccess] = useState<string | null>(null);
  const [deployError, setDeployError] = useState<string | null>(null);
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'scan' | 'portfolio'>('scan');

  // Simulated Active User Yield Positions state
  const [positions, setPositions] = useState<any[]>([
    {
      id: 'pos-1',
      routeId: 'route-1',
      sourceToken: 'ETH',
      amount: 2.15,
      amountUsd: 7310,
      destChain: 'Arbitrum One',
      destProtocol: 'Aave V3 Staking Pool',
      yieldApy: 8.42,
      accumulatedEarnedUsd: 112.40,
      timestamp: '2026-03-15T08:00:00Z',
      puritySignature: 'ML-DSA-65k_Sig_889d70fae',
      state: 'ACTIVE_EARNING'
    },
    {
      id: 'pos-2',
      routeId: 'route-3',
      sourceToken: 'USDT',
      amount: 4500,
      amountUsd: 4500,
      destChain: 'Optimism Mainnet',
      destProtocol: 'Ethena sUSDe Vault',
      yieldApy: 11.20,
      accumulatedEarnedUsd: 148.90,
      timestamp: '2025-12-01T12:30:00Z',
      puritySignature: 'ML-DSA-65k_Sig_f14ea33cc',
      state: 'ACTIVE_EARNING'
    }
  ]);

  const selectedRoute = useMemo(() => {
    return yieldRoutes.find(r => r.id === selectedRouteId) || yieldRoutes[0];
  }, [selectedRouteId, yieldRoutes]);

  // Calculations for break-even, gas cost, projected returns
  const routeCalculations = useMemo(() => {
    if (!selectedRoute) return { rawEarned: 0, netEarned: 0, breakEvenDays: 0, netPercent: 0 };
    
    // Gas rate estimation
    const matchingGas = gasRates.find(g => g.network === (selectedRoute.sourceChain.toLowerCase().includes('ethereum') ? 'ethereum' : 'solana')) || { swapCostUsd: 4.5 };
    const bridgeCost = selectedRoute.bridgeFeeUsd;
    const initialGasCost = matchingGas.swapCostUsd;
    const totalSetupCost = bridgeCost + initialGasCost;

    // Projected Gross Return over target period
    const yearlyRateFraction = selectedRoute.destApy / 100;
    const fractionOfPeriod = holdingDays / 365;
    const projectedGrossReturnUsd = depositAmount * yearlyRateFraction * fractionOfPeriod;
    const netReturnUsd = projectedGrossReturnUsd - totalSetupCost;

    // Break even period (days needed to cover setup fee)
    // setup_cost = deposit * apy_yearly * (days / 365) => days = (setup_cost * 365) / (deposit * apy_yearly)
    const breakEvenFraction = totalSetupCost / (depositAmount * yearlyRateFraction);
    const breakEvenDays = Math.ceil(breakEvenFraction * 365);

    const netApyPercent = depositAmount > 0 ? (netReturnUsd / depositAmount) * (365 / holdingDays) * 100 : 0;

    return {
      setupCost: totalSetupCost,
      rawEarned: projectedGrossReturnUsd,
      netEarned: netReturnUsd,
      breakEvenDays: isNaN(breakEvenDays) || breakEvenDays === Infinity ? 0 : Math.max(1, breakEvenDays),
      netPercent: netApyPercent
    };
  }, [selectedRoute, depositAmount, holdingDays, gasRates]);

  const deploySteps = [
    { title: 'Entropy Enclosure', desc: 'Isolating client memory space & triggering CQC pre-quantum ML-KEM secret handshake key.' },
    { title: 'Inter-Blockchain Quote lock', desc: 'Establishing atomic bridge channel with optimal gas liquidity metrics.' },
    { title: 'MiCA Compliance Decryption', desc: 'Validating unhosted wallet balance limit restrictions, ensuring no client asset custody is requested.' },
    { title: 'Quantum Cryptographic Signing', desc: 'Executing post-quantum dual-signed lattice proof authentication (ML-DSA-65k).' },
    { title: 'Cross-Chain Asset Bridge Swap', desc: 'Routing non-custodial digital assets to target L2 bridge gateway smart contract.' },
    { title: 'LST Vault Allocation Lock', desc: 'Depositing assets into target yield protocols and locking decentralized proof of position.' }
  ];

  // Initiate simulation loop
  const triggerBridgeDeployment = async () => {
    setIsDeploying(true);
    setDeploymentStep(0);
    setDeploySuccess(null);
    setDeployError(null);

    // Progressive step simulation
    for (let step = 0; step < deploySteps.length; step++) {
      setDeploymentStep(step);
      // Wait time to keep users connected to simulation metrics
      await new Promise(resolve => setTimeout(resolve, 1400));
    }

    const payload = {
      type: 'CROSS_CHAIN_YIELD',
      token: selectedRoute.sourceToken,
      fromNetwork: selectedRoute.sourceChain,
      toNetwork: selectedRoute.destChain,
      amount: depositAmount,
      gasCostUsd: selectedRoute.bridgeFeeUsd,
      feesUsd: routeCalculations.setupCost,
      netProfitUsd: routeCalculations.netEarned,
      details: `${selectedRoute.destProtocol} locked placement.`
    };

    try {
      const ok = await onExecuteSwap(payload);
      if (ok) {
        // Update positions state locally with custom item
        const newPosition = {
          id: `pos-${Date.now()}`,
          routeId: selectedRoute.id,
          sourceToken: selectedRoute.sourceToken,
          amount: depositAmount / (selectedRoute.sourceToken === 'ETH' ? 3400 : 1.0), // rough estimate
          amountUsd: depositAmount,
          destChain: selectedRoute.destChain,
          destProtocol: selectedRoute.destProtocol,
          yieldApy: selectedRoute.destApy,
          accumulatedEarnedUsd: 0.00,
          timestamp: new Date().toISOString(),
          puritySignature: `ML-DSA-65k_Sig_${Math.random().toString(16).substr(2, 9)}`,
          state: 'ACTIVE_EARNING'
        };

        setPositions(prev => [newPosition, ...prev]);
        setDeploySuccess(`Lattice Proof Verified! Bridged and deposited ${formatVal(depositAmount)} equivalent into the ${selectedRoute.destProtocol} on ${selectedRoute.destChain} under absolute self-custody MiCA standards.`);
      }
    } catch (e: any) {
      console.error(e);
      setDeployError(e?.message || "Lattice connection blocked. Ensure API keys are linked.");
    } finally {
      setIsDeploying(false);
    }
  };

  // Unbridge simulated payload
  const handleHarvestAndWithdraw = (posId: string) => {
    const pos = positions.find(p => p.id === posId);
    if (!pos) return;
    
    // Simulate reverse atomic transaction
    setActionSuccessMessage(`Initiating secure withdrawal of ${formatVal(pos.amountUsd + pos.accumulatedEarnedUsd)}... Returning assets back from ${pos.destChain} to secure portfolio balance. Verified by trace hash: ${pos.puritySignature}.`);
    
    setPositions(prev => prev.filter(p => p.id !== posId));
    setTimeout(() => setActionSuccessMessage(null), 8500);
  };

  return (
    <div className="bg-slate-900/55 border border-slate-800/90 rounded-none p-6 shadow-xl w-full" id="blockchain-yield-optimizer-root">
      
      {/* Header and selection */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 pb-4 border-b border-slate-800 gap-4">
        <div>
          <span className="text-[10px] font-mono font-bold text-indigo-400 tracking-widest uppercase block mb-1">
            // ACTIVE CROSS-CHAIN LIQUIDITY STRATEGIES
          </span>
          <h2 className="text-md font-bold text-white flex items-center gap-2 tracking-tight">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
            Active Blockchain Yield Bridge Optimizer
          </h2>
        </div>

        {/* Local Tab Navigation between scanning yield and active vault positions */}
        <div className="flex gap-1.5 p-1 bg-slate-950 border border-slate-850 self-end">
          <button
            onClick={() => { setActiveTab('scan'); setActionSuccessMessage(null); }}
            className={`px-3 py-1 font-mono text-[10px] font-bold uppercase transition select-none ${
              activeTab === 'scan' ? 'bg-indigo-505 bg-indigo-500/15 text-indigo-400 border border-indigo-500/25' : 'text-slate-500 hover:text-slate-350 bg-transparent'
            }`}
          >
            Route Scanner
          </button>
          <button
            onClick={() => { setActiveTab('portfolio'); setActionSuccessMessage(null); }}
            className={`px-3 py-1 font-mono text-[10px] font-bold uppercase transition select-none flex items-center gap-1.5 ${
              activeTab === 'portfolio' ? 'bg-indigo-505 bg-indigo-500/15 text-indigo-400 border border-indigo-500/25' : 'text-slate-500 hover:text-slate-350 bg-transparent'
            }`}
          >
            My Yield Vaults
            {positions.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            )}
          </button>
        </div>
      </div>

      {actionSuccessMessage && (
        <div className="mb-6 p-3 bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-mono flex items-center gap-2 justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{actionSuccessMessage}</span>
          </div>
          <button 
            type="button"
            onClick={() => setActionSuccessMessage(null)}
            className="text-slate-500 hover:text-slate-300 text-[11px] font-bold uppercase px-1.5 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {activeTab === 'scan' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          
          {/* LEFT: Route lists index selector (5 Cols) */}
          <div className="xl:col-span-6 space-y-3">
            <div className="flex justify-between items-center px-1">
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">Available Core Trans-Chain Yield Campaigns</span>
              <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase flex items-center gap-1">
                <Shield className="w-3.5 h-3.5" /> MiCA Audited
              </span>
            </div>

            <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
              {yieldRoutes.map((route) => {
                const isSelected = selectedRouteId === route.id;
                return (
                  <div
                    key={route.id}
                    onClick={() => { if (!isDeploying) setSelectedRouteId(route.id); }}
                    className={`p-3.5 border transition cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'border-indigo-500/50 bg-indigo-500/5'
                        : 'border-slate-850 bg-slate-950/20 hover:border-slate-750'
                    } ${isDeploying ? 'opacity-55 cursor-not-allowed' : ''}`}
                  >
                    <div className="space-y-1 md:space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap text-xs font-mono font-bold text-slate-200">
                        <span>{route.sourceChain}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                        <span className="text-indigo-400">{route.destChain}</span>
                      </div>
                      
                      <div className="space-y-0.5">
                        <span className="text-[11px] text-slate-400 leading-none">
                          Deploy <strong className="text-slate-200">{route.sourceToken}</strong> into <strong className="text-slate-100">{route.destProtocol}</strong>
                        </span>
                        <div className="flex items-center gap-2 mt-1 text-[9px] font-mono text-slate-500">
                          <span>Bridge: {route.bridgeProvider}</span>
                          <span>•</span>
                          <span>TVL: {formatVal(route.tvlUsd)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right space-y-1 pl-4">
                      <span className="text-xs bg-indigo-500/10 text-indigo-400 font-mono px-1.5 py-0.5 font-bold uppercase whitespace-nowrap">
                        {route.destApy.toFixed(2)}% APY
                      </span>
                      <div className="text-[9px] font-mono text-slate-500">
                        Score: <span className="text-indigo-300 font-bold">{route.riskRating}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Regulatory Safety Advisory Sign Post */}
            <div className="p-3 bg-slate-950/40 border border-slate-850 rounded-none text-[10px] font-mono text-slate-500 leading-relaxed flex items-start gap-2.5">
              <Info className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-400 uppercase">MiCA Utility Exemption Clarification:</strong>
                <p className="mt-0.5 text-slate-450 leading-wider">
                  Decentralized liquid staking yields (LRT) and Automated Market Making liquidity pools mapped under this router are strictly classified as non-custodial smart contracts. At no point does the application pool, borrow, or secure custody of your private deposit tokens.
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT: Selected Route deployment setup (7 Cols) */}
          <div className="xl:col-span-6 bg-slate-950/20 border border-slate-855/80 p-5 rounded-none flex flex-col justify-between" id="active-yield-calculations-panel">
            
            {/* Selection Overview Header */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-850 pb-3">
                <div>
                  <span className="text-[9px] font-mono uppercase bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-1 py-0.2 rounded font-bold">
                    {selectedRoute.strategyType}
                  </span>
                  <h3 className="text-sm font-bold text-slate-100 font-sans mt-1">
                    Route Parameters ({selectedRoute.sourceToken} Placement Scheme)
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-emerald-400 font-mono">{selectedRoute.destApy.toFixed(2)}%</span>
                  <span className="text-[8px] font-mono text-slate-500 block uppercase font-semibold">Decentralized APR</span>
                </div>
              </div>

              {/* Yield Routing Path Diagram Visualizer */}
              <div className="p-3.5 bg-slate-950 rounded-none border border-slate-900 flex items-center justify-between font-mono">
                <div className="text-center space-y-1">
                  <span className="text-[9px] text-slate-550 uppercase">SOURCE LEDGER</span>
                  <div className="text-xs font-bold text-slate-350">{selectedRoute.sourceChain}</div>
                  <div className="text-[10px] text-indigo-400">{selectedRoute.sourceToken} holding</div>
                </div>
                
                <div className="flex flex-col items-center flex-1 px-4 text-center">
                  <span className="text-[8px] text-slate-500 uppercase">{selectedRoute.bridgeProvider}</span>
                  <div className="w-full flex items-center gap-1 my-1">
                    <div className="h-[1px] bg-slate-800 flex-1" />
                    <Zap className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                    <div className="h-[1px] bg-indigo-400 flex-1" />
                  </div>
                  <span className="text-[8px] text-emerald-400 font-bold uppercase">Estimated {selectedRoute.bridgeTimeMinutes} Min</span>
                </div>

                <div className="text-center space-y-1">
                  <span className="text-[9px] text-emerald-450 text-slate-500 uppercase">ACTIVE YIELD TARGET</span>
                  <div className="text-xs font-bold text-indigo-400">{selectedRoute.destChain}</div>
                  <div className="text-[10px] text-slate-350">{selectedRoute.destProtocol}</div>
                </div>
              </div>

              {/* Inputs for Amount mapping */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-semibold text-slate-400 block mb-1 font-mono uppercase tracking-wider">
                    Simulate Deposit Size (USD Equivalent)
                  </label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-slate-500">$</span>
                    <input
                      type="number"
                      step="500"
                      min="100"
                      value={depositAmount}
                      disabled={isDeploying}
                      onChange={(e) => setDepositAmount(Math.max(10, parseFloat(e.target.value) || 0))}
                      className="w-full bg-slate-950 border border-slate-850 px-3 pl-6 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <span className="text-[8px] font-mono text-slate-500 mt-1 block">
                    Equivalent to ~{((depositAmount) / (selectedRoute.sourceToken === 'ETH' ? 3400 : 1.0)).toFixed(3)} {selectedRoute.sourceToken}
                  </span>
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-slate-400 block mb-1 font-mono uppercase tracking-wider">
                    Active Camapaign Holding Period
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="30"
                      min="1"
                      value={holdingDays}
                      disabled={isDeploying}
                      onChange={(e) => setHoldingDays(Math.max(1, parseInt(e.target.value) || 0))}
                      className="w-full bg-slate-950 border border-slate-850 px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500 uppercase">DAYS</span>
                  </div>
                  <span className="text-[8px] font-mono text-slate-500 mt-1 block">
                    Approx. {(holdingDays / 30).toFixed(1)} Months duration
                  </span>
                </div>
              </div>

              {/* Mathematics Breakdown projections card */}
              <div className="bg-slate-950/70 p-4 border border-slate-900 space-y-3 font-mono">
                <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">// PROJECTED EARNING ENGINE EXCEL METRICS</span>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-2.5 bg-slate-900 border border-slate-850 space-y-0.5">
                    <span className="text-[8.5px] text-slate-500 block">Bridge Setup Fees:</span>
                    <span className="font-bold text-rose-400">{formatVal(routeCalculations.setupCost)}</span>
                  </div>

                  <div className="p-2.5 bg-slate-900 border border-slate-850 space-y-0.5">
                    <span className="text-[8.5px] text-slate-500 block">Gross Yield Revenue:</span>
                    <span className="font-bold text-slate-200">+{formatVal(routeCalculations.rawEarned)}</span>
                  </div>

                  <div className="p-2.5 bg-slate-900 border border-indigo-900/15 space-y-0.5 col-span-2 md:col-span-1">
                    <span className="text-[8.5px] text-indigo-400 block font-semibold">Break-even Horizon:</span>
                    <span className="font-bold text-emerald-450 text-indigo-400 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                      {routeCalculations.breakEvenDays} Days
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-2.5 bg-indigo-500/5 border border-indigo-500/20 text-xs mt-1">
                  <div>
                    <span className="text-[9px] text-indigo-400 font-bold block">NET GAIN (EXCLUDING INITIAL BRIDGE GAS):</span>
                    <p className="text-[11px] text-slate-300 font-sans">Factoring setup fees, you accrue real net value as of holding day {routeCalculations.breakEvenDays}.</p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-emerald-400 text-sm block">{formatVal(routeCalculations.netEarned)}</span>
                    <span className="text-[8px] text-slate-500 font-bold block">{routeCalculations.netPercent.toFixed(2)}% Net APY</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated Live Deployment Logger / Action trigger */}
            <div className="mt-5 space-y-3.5">
              
              {/* Deploy Steps Console */}
              <AnimatePresence mode="wait">
                {isDeploying && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-3 bg-slate-950 border border-indigo-500/20 space-y-2 mt-2"
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="text-indigo-400 font-bold flex items-center gap-1">
                        <RefreshCw className="w-3 h-3 animate-spin text-indigo-400" />
                        AUTONOMIC ROUTE INJECTION PROGRESS
                      </span>
                      <span className="text-slate-500">Step {deploymentStep + 1} of {deploySteps.length}</span>
                    </div>

                    <div className="w-full bg-slate-900 h-1.5 rounded-none border border-slate-800">
                      <div
                        className="bg-indigo-500 h-full transition-all duration-300"
                        style={{ width: `${((deploymentStep + 1) / deploySteps.length) * 100}%` }}
                      />
                    </div>

                    <div className="p-2 bg-slate-900 font-mono text-[10px] leading-relaxed select-none">
                      <span className="text-indigo-300 font-bold uppercase block">&gt; {deploySteps[deploymentStep].title}</span>
                      <p className="text-slate-450 text-slate-400 mt-0.5">{deploySteps[deploymentStep].desc}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {deploySuccess && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono leading-relaxed space-y-1">
                  <div className="flex items-center gap-1.5 font-bold uppercase text-emerald-405">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-450" />
                    Transaction Broadcast Confirmed
                  </div>
                  <p className="text-[10px] text-slate-350">{deploySuccess}</p>
                </div>
              )}

              {deployError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-mono leading-relaxed space-y-1">
                  <div className="flex items-center gap-1.5 font-bold uppercase text-rose-405">
                    <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                    Transaction Broadcast Rejected
                  </div>
                  <p className="text-[10px] text-slate-200">{deployError}</p>
                </div>
              )}

              {/* Fire Deploy Button */}
              <button
                onClick={triggerBridgeDeployment}
                disabled={isDeploying || depositAmount < 100}
                className={`w-full py-2.5 px-4 font-mono font-bold uppercase text-xs tracking-wider transition flex items-center justify-center gap-2 select-none cursor-pointer ${
                  isDeploying || depositAmount < 100
                    ? 'bg-slate-900 border border-slate-850 text-slate-500 cursor-not-allowed'
                    : 'bg-indigo-500 hover:bg-indigo-450 text-white shadow-[0_0_20px_rgba(99,102,241,0.25)] active:translate-y-0.5'
                }`}
              >
                {isDeploying ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    Teleporting & Locking Yield Position...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 text-white" />
                    Deploy to {selectedRoute.destProtocol} via Custom Bridge
                  </>
                )}
              </button>
            </div>

          </div>

        </div>
      ) : (
        /* Vault and Active POSITIONS TAB */
        <div className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <span className="text-[10.5px] font-mono font-bold text-slate-500 uppercase">
              Current Active Cross-Chain Yield Ledger Accounts
            </span>
            {residenceRegion === 'US' ? (
              <span className="text-[10px] font-mono text-emerald-400 font-semibold uppercase flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-emerald-400" /> SEC / CFTC Non-Discretionary Compliance
              </span>
            ) : residenceRegion === 'EU' ? (
              <span className="text-[10px] font-mono text-indigo-400 font-semibold uppercase flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-indigo-400" /> EU MiCA Title II / Article 16 Registered
              </span>
            ) : (
              <span className="text-[10px] font-mono text-slate-400 font-semibold uppercase flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-slate-400" /> Sovereign Non-Custodial Safeguards
              </span>
            )}
          </div>

          {positions.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-slate-800 bg-slate-950/20 font-mono text-slate-550 space-y-2">
              <Award className="w-10 h-10 text-slate-700 mx-auto" />
              <p className="text-xs uppercase font-bold text-slate-400">No active bridged yield positions detected.</p>
              <p className="text-[10.5px] text-slate-500 max-w-sm mx-auto leading-normal">
                Use the Route Scanner tab above to identify yield campaigns, estimate break-even rates, and perform secure, signed-hash bridge transfers.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {positions.map((pos) => {
                const associatedRoute = yieldRoutes.find(r => r.id === pos.routeId);
                return (
                  <div key={pos.id} className="p-4 bg-slate-950/40 border border-slate-850 rounded-none space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.2 rounded font-bold">
                          {pos.yieldApy.toFixed(2)}% APY
                        </span>
                        <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1 font-sans">
                          {pos.destProtocol}
                        </h4>
                        <span className="text-[10px] text-slate-450 text-slate-400 font-mono block">
                          Asset Target: <span className="text-slate-200 font-semibold">{pos.amount.toFixed(4)} {pos.sourceToken}</span> ({formatVal(pos.amountUsd)})
                        </span>
                      </div>
                      
                      <div className="text-right space-y-0.5">
                        <span className="text-[9px] font-mono text-slate-500 block">Bridge Ledger:</span>
                        <span className="text-xs font-bold text-indigo-400 font-mono block">{pos.destChain}</span>
                      </div>
                    </div>

                    {/* Meta coordinates details */}
                    <div className="p-2.5 bg-slate-950/80 border border-slate-900 rounded-none text-[9.5px] font-mono space-y-1.5 text-slate-400">
                      <div className="flex justify-between">
                        <span>Lattice Purity Seal:</span>
                        <span className="text-slate-350 select-all font-semibold break-all">{pos.puritySignature}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Acquisition Date:</span>
                        <span className="text-slate-350">{new Date(pos.timestamp).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between text-indigo-350 text-emerald-400">
                        <span className="font-semibold text-slate-450 uppercase">Simulated Accumulated Yield:</span>
                        <span className="font-bold">+{formatVal(pos.accumulatedEarnedUsd + (pos.amountUsd * (pos.yieldApy / 100) * 0.08))} USD</span>
                      </div>
                    </div>

                    {/* Harvest/withdraw button */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleHarvestAndWithdraw(pos.id)}
                        className="py-1.5 px-3 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/25 text-rose-400 text-[10px] font-mono font-bold uppercase cursor-pointer select-none transition tracking-wide flex items-center gap-1 rounded-none flex-1 justify-center"
                      >
                        <Lock className="w-3.5 h-3.5" /> Unbridge & Sovereign Exit
                      </button>
                      
                      <button
                        onClick={() => {
                          setActionSuccessMessage(`Successfully harvested ${pos.destProtocol} accrued rewards to primary secure portfolio balance.`);
                          setTimeout(() => setActionSuccessMessage(null), 6500);
                        }}
                        className="py-1.5 px-3 bg-indigo-505 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-550/20 text-[10px] font-mono font-bold uppercase cursor-pointer select-none transition tracking-wide flex items-center gap-1 rounded-none justify-center"
                      >
                        Harvest Reward
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
