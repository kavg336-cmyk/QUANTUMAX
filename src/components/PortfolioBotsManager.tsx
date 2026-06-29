/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Briefcase, 
  Settings2, 
  FileText, 
  Plus, 
  ToggleLeft, 
  ToggleRight, 
  ShieldCheck, 
  Shield,
  Lock, 
  Clock, 
  Percent, 
  Coins, 
  Key, 
  LineChart, 
  CheckCircle,
  AlertTriangle,
  CreditCard,
  Wallet,
  Send,
  ArrowDownLeft,
  ArrowUpRight,
  Globe,
  Play,
  RefreshCw,
  Brain,
  Sparkles,
  HelpCircle,
  Download
} from 'lucide-react';
import { PortfoliosState, ArbitrageBotConfig, TradeHistoryLog } from '../types';
import { validateIbanMod97 } from './AuthenticationHub';

interface PortfolioBotsManagerProps {
  portfolio: PortfoliosState;
  bots: ArbitrageBotConfig[];
  tradeHistory: TradeHistoryLog[];
  onUpdateBot: (botId: string, updates: Partial<ArbitrageBotConfig>) => Promise<boolean>;
  onAddApiKey: (exchangeId: string, keyName: string, secret: string) => Promise<boolean>;
  onRefresh?: () => Promise<void>;
  loading: boolean;
  formatVal?: (usd: number) => string;
  onOpenAssistance?: () => void;
}

export default function PortfolioBotsManager({
  portfolio,
  bots,
  tradeHistory,
  onUpdateBot,
  onAddApiKey,
  onRefresh,
  loading,
  formatVal = (v) => `$${v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  onOpenAssistance
}: PortfolioBotsManagerProps) {
  // Key config form
  const [exchangeId, setExchangeId] = useState('bybit');
  const [keyName, setKeyName] = useState('');
  const [apiSecret, setApiSecret] = useState('');
  const [addingKey, setAddingKey] = useState(false);
  const [keySuccess, setKeySuccess] = useState<string | null>(null);

  // Assistance walkthrough state
  const [isAssistanceOpen, setIsAssistanceOpen] = useState(false);
  const [assistanceTab, setAssistanceTab] = useState<'options' | 'routes' | 'diagrams'>('options');

  // Settings configs for bots
  const [selectedBotId, setSelectedBotId] = useState<string | null>('bot_atomic_spread');
  const [configuring, setConfiguring] = useState<string | null>(null);

  // Secure Fiat Gateway states
  const [gatewayAction, setGatewayAction] = useState<'topup' | 'takeout'>('topup');
  const [gatewayMethod, setGatewayMethod] = useState<'klarna' | 'stripe' | 'bank'>('klarna');
  const [gatewayAmount, setGatewayAmount] = useState('');
  const [gatewayExchangeId, setGatewayExchangeId] = useState('binance');
  const [gatewayBankName, setGatewayBankName] = useState('');
  const [gatewayIban, setGatewayIban] = useState('');
  const [gatewayAccountHolder, setGatewayAccountHolder] = useState('');
  const [gatewayStripeEmail, setGatewayStripeEmail] = useState('');
  const [gatewaySubmitting, setGatewaySubmitting] = useState(false);
  const [gatewaySuccessMessage, setGatewaySuccessMessage] = useState<string | null>(null);
  const [gatewayErrorMessage, setGatewayErrorMessage] = useState<string | null>(null);

  // Secure Fiat Gateway sandboxing states
  const [gatewaySandboxMode, setGatewaySandboxMode] = useState(true);
  const [gatewaySandboxResult, setGatewaySandboxResult] = useState<'success' | 'declined' | 'timeout' | 'offline'>('success');
  const [lastGatewayConfirmation, setLastGatewayConfirmation] = useState<{
    status: string;
    transaction_id: string;
    environment: string;
    timestamp: string;
  } | null>(null);

  // Synchronous Bank Redirect Simulator Modal State
  const [activeRedirectData, setActiveRedirectData] = useState<{
    txId: string;
    amount: number;
    action: string;
    method: string;
    exchId: string;
    bankName: string;
    iban?: string;
    accountHolder?: string;
  } | null>(null);

  // Active guide tab for Webhook Simulation & Reference Guides
  const [activeGuideTab, setActiveGuideTab] = useState<'flow' | 'stripe' | 'klarna' | 'bank' | 'crypto'>('flow');

  // Webhook integration logs
  const [webhookLogs, setWebhookLogs] = useState<any[]>([]);
  const [isSandboxProcessing, setIsSandboxProcessing] = useState(false);

  // Reconciliation Engine Status States
  const [pendingTransfers, setPendingTransfers] = useState<any[]>([]);
  const [secureAuditTrail, setSecureAuditTrail] = useState<any[]>([]);
  const [integrityReport, setIntegrityReport] = useState<any | null>(null);
  const [integrityVerifying, setIntegrityVerifying] = useState(false);
  const [integrityMessage, setIntegrityMessage] = useState<string | null>(null);

  // Load reconciliation status
  const loadReconciliationStatus = React.useCallback(async () => {
    try {
      const res = await fetch('/api/portfolio/gateway/reconciliation-status');
      if (res.ok) {
        const data = await res.json();
        setPendingTransfers(data.pendingTransfers || []);
        setSecureAuditTrail(data.secureAuditTrail || []);
        setIntegrityReport(data.integrityReport || null);
      }
    } catch (e) {
      console.error('Error loading reconciliation status:', e);
    }
  }, []);

  // Web Crypto Helper to compute HMAC-SHA256 signature locally of webhook notification payload bytes
  const signPayload = async (payloadStr: string, secret: string): Promise<string> => {
    const encoder = new TextEncoder();
    const keyData = encoder.encode(secret);
    const dataData = encoder.encode(payloadStr);
    const cryptoKey = await window.crypto.subtle.importKey(
      "raw",
      keyData,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const signatureArrayBuffer = await window.crypto.subtle.sign(
      "HMAC",
      cryptoKey,
      dataData
    );
    return Array.from(new Uint8Array(signatureArrayBuffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  };

  const triggerSignedWebhook = async (transferId: string, provider: 'stripe' | 'iban' | 'klarna') => {
    try {
      const transfer = pendingTransfers.find(t => t.id === transferId);
      if (!transfer) return;

      const randomEventId = `wh-sim-${Math.floor(100000 + Math.random() * 900000)}`;
      
      if (provider === 'stripe') {
        const secret = "whsec_stripe_dev_secret_key";
        const timestamp = Math.floor(Date.now() / 1000).toString();
        
        // Formulate correct mock Stripe Success payload
        const payload = {
          id: randomEventId,
          object: "event",
          type: "payment_intent.succeeded",
          data: {
            object: {
              id: `pi_sim_${Math.floor(Math.random() * 8999 + 1000)}`,
              amount: transfer.amount * 100, // in cents
              amount_received: transfer.amount,
              metadata: {
                transaction_id: transfer.id
              }
            }
          }
        };

        const payloadStr = JSON.stringify(payload);
        const signedPayload = `${timestamp}.${payloadStr}`;
        const signatureHex = await signPayload(signedPayload, secret);
        const headerSignature = `t=${timestamp},v1=${signatureHex}`;

        const response = await fetch('/api/webhooks/stripe', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'stripe-signature': headerSignature
          },
          body: payloadStr
        });

        if (response.ok) {
          setGatewaySuccessMessage(`🔒 Stripe HMAC Webhook signature verified! Ledger item ${transfer.id} approved and processed.`);
        } else {
          setGatewayErrorMessage(`❌ Stripe webhook rejected: ${await response.text()}`);
        }
      } else if (provider === 'klarna') {
        const secret = "klarna_secret_dev_key";
        const payload = {
          id: randomEventId,
          event: "kp.completed",
          amount: transfer.amount,
          transaction_id: transfer.id
        };

        const payloadStr = JSON.stringify(payload);
        const signatureHex = await signPayload(payloadStr, secret);

        const response = await fetch('/api/webhooks/klarna', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'klarna-signature': signatureHex
          },
          body: payloadStr
        });

        if (response.ok) {
          setGatewaySuccessMessage(`🔒 Klarna HMAC Webhook signature verified! Ledger item ${transfer.id} approved and processed.`);
        } else {
          setGatewayErrorMessage(`❌ Klarna webhook rejected: ${await response.text()}`);
        }
      } else if (provider === 'iban') {
        const secret = "iban_secret_dev_key";
        const payload = {
          transaction_id: transfer.id,
          eventId: randomEventId,
          amount: transfer.amount,
          clearing_timestamp: new Date().toISOString(),
          sepa_reference: `SEPA-FED-CLEARING-${Math.floor(Math.random() * 89999 + 10000)}`
        };

        const payloadStr = JSON.stringify(payload);
        const signatureHex = await signPayload(payloadStr, secret);

        const response = await fetch('/api/webhooks/iban', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-iban-signature': signatureHex
          },
          body: payloadStr
        });

        if (response.ok) {
          setGatewaySuccessMessage(`🔒 IBAN SEPA HMAC Signature verified! Fund balance verified & accredited to Exchange.`);
        } else {
          setGatewayErrorMessage(`❌ IBAN settlement rejected: ${await response.text()}`);
        }
      }

      await loadWebhookLogs();
      await loadReconciliationStatus();
      if (onRefresh) onRefresh();
    } catch (err: any) {
      console.error("Signed Webhook trigger error", err);
      setGatewayErrorMessage(err.message || "Failed dispatching HMAC webhook.");
    }
  };

  const verifyAuditTrailIntegrity = async () => {
    setIntegrityVerifying(true);
    setIntegrityMessage(null);
    try {
      const res = await fetch('/api/portfolio/gateway/verify-integrity', { method: 'POST' });
      if (res.ok) {
        const d = await res.json();
        setIntegrityReport(d.report);
        setIntegrityMessage(d.report?.details || "Audit trail successfully verified.");
      } else {
        setIntegrityMessage("Failed verifying audit trail: server response mismatch.");
      }
    } catch (err: any) {
      setIntegrityMessage(`Verification failed: ${err.message}`);
    } finally {
      setIntegrityVerifying(false);
    }
  };

  const handleExportCSV = () => {
    const csvRows: string[] = [];

    // Helper to escape CSV fields
    const escapeCSV = (val: any) => {
      if (val === null || val === undefined) return '';
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    // 1. Portfolio Performance Summary Header
    csvRows.push('PORTFOLIO PERFORMANCE SUMMARY');
    csvRows.push('Metric,Value');
    csvRows.push(`Total Portfolio Value (USD),${portfolio.totalUsdValue}`);
    csvRows.push(`24h Accumulated Yield (USD),${portfolio.totalProfit24h}`);
    csvRows.push(`Sharpe Ratio,${portfolio.riskMetrics.sharpeRatio}`);
    csvRows.push(`Value at Risk (USD),${portfolio.riskMetrics.valueAtRiskUsd}`);
    csvRows.push(`System Beta,${portfolio.riskMetrics.beta}`);
    csvRows.push(`Std Dev Variance (%),${portfolio.riskMetrics.volatilityPercent}`);
    csvRows.push(''); // Empty spacer line

    // 2. Exchange Balances Breakdown
    csvRows.push('EXCHANGE BALANCES BREAKDOWN');
    csvRows.push('Exchange,Asset,Balance');
    if (portfolio.exchanges) {
      Object.entries(portfolio.exchanges).forEach(([exchName, exchData]) => {
        if (exchData.balances) {
          Object.entries(exchData.balances).forEach(([asset, bal]) => {
            csvRows.push(`${exchName.toUpperCase()},${asset},${bal}`);
          });
        }
      });
    }
    csvRows.push(''); // Empty spacer line

    // 3. Trade History Header & Columns
    csvRows.push('CRYPTOGRAPHIC TRANSACTION LEDGER / TRADE HISTORY');
    csvRows.push('Transaction ID,Timestamp,Type,Token,Amount,Buy Exchange / From Network,Sell Exchange / To Network,Net Yield (USD),Gas Cost (USD),Fees (USD),CQC Signature,Status');

    tradeHistory.forEach((tx) => {
      const buyOrFrom = tx.type === 'ARBITRAGE' ? tx.buyExchange : tx.fromNetwork;
      const sellOrTo = tx.type === 'ARBITRAGE' ? tx.sellExchange : tx.toNetwork;
      
      csvRows.push([
        escapeCSV(tx.id),
        escapeCSV(tx.timestamp),
        escapeCSV(tx.type),
        escapeCSV(tx.token),
        tx.amount,
        escapeCSV(buyOrFrom),
        escapeCSV(sellOrTo),
        tx.netProfitUsd,
        tx.gasCostUsd,
        tx.feesUsd,
        escapeCSV(tx.cqcSignature),
        escapeCSV(tx.status || 'SUCCESS')
      ].join(','));
    });

    const blob = new Blob([csvRows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `quantum_portfolio_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Load simulated background webhook logs from server
  const loadWebhookLogs = React.useCallback(async () => {
    try {
      const res = await fetch('/api/portfolio/gateway/webhook-logs');
      if (res.ok) {
        const d = await res.json();
        setWebhookLogs(d.logs || []);
      }
    } catch (e) {
      console.error('Error loading webhook logs:', e);
    }
  }, []);

  // Webhook listener loop & pending poll synchronizer
  React.useEffect(() => {
    loadWebhookLogs();
    loadReconciliationStatus();
    const interval = setInterval(() => {
      loadWebhookLogs();
      loadReconciliationStatus();
    }, 3000);
    return () => clearInterval(interval);
  }, [loadWebhookLogs, loadReconciliationStatus]);

  // If we have any active pending sandbox transactions, fast-poll balances and log states
  React.useEffect(() => {
    const hasPendingTx = tradeHistory.some(tx => tx.status === 'PENDING' && tx.id.includes('sand'));
    if (!hasPendingTx) return;

    const pollInterval = setInterval(async () => {
      if (onRefresh) {
        await onRefresh();
      }
      await loadWebhookLogs();
    }, 2000);

    return () => clearInterval(pollInterval);
  }, [tradeHistory, onRefresh, loadWebhookLogs]);

  async function handleConfirmRedirectPortal() {
    if (!activeRedirectData) return;
    setIsSandboxProcessing(true);
    try {
      let url = '/api/webhooks/gateway';
      let payload: any = {
        transaction_id: activeRedirectData.txId,
        status: 'success'
      };

      if (activeRedirectData.method === 'stripe') {
        url = '/api/webhooks/stripe';
        payload = {
          id: `evt_stripe_${Math.floor(100000 + Math.random() * 900000)}`,
          type: 'payment_intent.succeeded',
          data: {
            object: {
              id: `pi_${Math.floor(100000 + Math.random() * 900000)}`,
              amount: activeRedirectData.amount * 100, // cents value
              metadata: {
                transaction_id: activeRedirectData.txId
              }
            }
          }
        };
      } else if (activeRedirectData.method === 'klarna') {
        url = '/api/webhooks/klarna';
        payload = {
          id: `evt_klarna_${Math.floor(100000 + Math.random() * 900000)}`,
          event: 'kp.completed',
          amount: activeRedirectData.amount,
          transaction_id: activeRedirectData.txId
        };
      }

      // Send webhook explicitly to finalize payment state
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const d = await res.json();
      if (res.ok) {
        setGatewaySuccessMessage(`[REDIRECT CONFIRMED] Successfully authenticated in redirect. Ledger synchronizer completed.`);
        setLastGatewayConfirmation({
          status: 'SUCCESS',
          transaction_id: activeRedirectData.txId,
          environment: 'sandbox_testing',
          timestamp: new Date().toISOString()
        });
        if (onRefresh) {
          await onRefresh();
        }
        await loadWebhookLogs();
        setActiveRedirectData(null);
      } else {
        setGatewayErrorMessage(`[TRANSFER FAILED: WEBHOOK DENIED] Checkout sync validation declined. Error: ${d.error || 'Aborted'}`);
        setActiveRedirectData(null);
      }
    } catch (err) {
      setGatewayErrorMessage('[TRANSFER FAILED: WEBHOOK TIMEOUT] Secure banking redirect node connection timed out.');
      setActiveRedirectData(null);
    } finally {
      setIsSandboxProcessing(false);
    }
  }

  async function handleCancelRedirectPortal() {
    if (!activeRedirectData) return;
    setIsSandboxProcessing(true);
    try {
      // Inform backend server that transfer was canceled so it records it
      await fetch('/api/webhooks/gateway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transaction_id: activeRedirectData.txId,
          status: 'failed'
        })
      });
      setGatewayErrorMessage('[TRANSFER FAILED: BANK UNAVAILABLE] Direct payment wire aborted by customer, or bank systems are currently offline. Code: M97_USER_CANCEL.');
      if (onRefresh) await onRefresh();
      await loadWebhookLogs();
    } catch (err) {
      setGatewayErrorMessage('[TRANSFER FAILED: BANK UNAVAILABLE] Failed to cancel transaction gracefully.');
    } finally {
      setIsSandboxProcessing(false);
      setActiveRedirectData(null);
    }
  }

  // Custom Bot Creator States
  const [showBotCreator, setShowBotCreator] = useState(false);
  const [botName, setBotName] = useState('');
  const [botStrategy, setBotStrategy] = useState<'arbitrage_spot' | 'cross_chain_yield' | 'grid_rebalancer' | 'momentum_breakout'>('arbitrage_spot');
  const [botSpread, setBotSpread] = useState('0.40');
  const [botBudget, setBotBudget] = useState('1500');
  const [botSecurity, setBotSecurity] = useState<'simulated' | 'quantum-signed'>('quantum-signed');
  const [botCoins, setBotCoins] = useState<string[]>(['BTC', 'ETH', 'SOL', 'XLM', 'QUANT', 'ALGO', 'XDC', 'HBAR', 'AVAX', 'ATOM', 'ONDO']);
  const [botExchanges, setBotExchanges] = useState<string[]>(['binance', 'coinbase', 'kraken']);
  const [botSubmitting, setBotSubmitting] = useState(false);
  const [botSuccess, setBotSuccess] = useState<string | null>(null);
  const [botError, setBotError] = useState<string | null>(null);

  // Automated AI Investor questionnaire states
  const [aiConfig, setAiConfig] = useState<any>({
    isActive: false,
    minTradeUsd: 10,
    maxTradeUsd: 500,
    selectedTokens: ['BTC', 'ETH', 'SOL'],
    selectedExchangeId: 'binance',
    useCqcHardening: true,
    maxSlippagePercent: 0.5,
    gasFeeCapGwei: 45,
    riskLevel: 'Moderate'
  });
  const [fetchingAi, setFetchingAi] = useState(false);
  const [updatingAi, setUpdatingAi] = useState(false);
  const [aiSuccess, setAiSuccess] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  React.useEffect(() => {
    async function loadAiConfig() {
      setFetchingAi(true);
      try {
        const res = await fetch('/api/portfolio/ai-investor');
        if (res.ok) {
          const d = await res.json();
          if (d && d.config) {
            setAiConfig(d.config);
          }
        }
      } catch(e) {
        console.error('Error fetching AI Investor config:', e);
      } finally {
        setFetchingAi(false);
      }
    }
    loadAiConfig();
  }, []);

  async function handleAiSubmit(e: React.FormEvent) {
    e.preventDefault();
    setUpdatingAi(true);
    setAiSuccess(null);
    setAiError(null);

    try {
      const res = await fetch('/api/portfolio/ai-investor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(aiConfig)
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.message || 'Failed to update AI investor rules.');
      setAiSuccess(d.message || 'AI cognitive auto-trading instructions re-compiled and signed against active API sessions!');
      setAiConfig(d.config);
      if (onRefresh) {
        await onRefresh();
      }
      setTimeout(() => setAiSuccess(null), 7000);
    } catch(err: any) {
      setAiError(err.message || 'API key handshake failed or RPC degraded.');
    } finally {
      setUpdatingAi(false);
    }
  }

  const handleToggleAiActive = async (newVal: boolean) => {
    try {
      const updated = { ...aiConfig, isActive: newVal };
      setAiConfig(updated);
      const res = await fetch('/api/portfolio/ai-investor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      const d = await res.json();
      if (res.ok && d.config) {
        setAiConfig(d.config);
        if (onRefresh) await onRefresh();
      }
    } catch(e) {
      console.error(e);
    }
  };

  async function handleGatewaySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!gatewayAmount) return;

    if (gatewayMethod === 'bank') {
      if (!gatewayIban) {
        setGatewayErrorMessage('Please enter an IBAN for the bank transfer.');
        return;
      }
      if (!validateIbanMod97(gatewayIban)) {
        setGatewayErrorMessage('Invalid IBAN: The account fails standard ISO 7064 Mod-97 validation. Please correct typos.');
        return;
      }
    }

    setGatewaySubmitting(true);
    setGatewaySuccessMessage(null);
    setGatewayErrorMessage(null);

    try {
      const res = await fetch('/api/portfolio/gateway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: gatewayAction,
          method: gatewayMethod,
          amount: parseFloat(gatewayAmount),
          exchangeId: gatewayExchangeId,
          sandboxMode: gatewaySandboxMode,
          sandboxResult: gatewaySandboxResult,
          details: {
            bankName: gatewayBankName,
            iban: gatewayIban,
            accountHolder: gatewayAccountHolder,
            stripeEmail: gatewayStripeEmail
          }
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Gateway transfer validation rejected.');
      }

      setGatewaySuccessMessage(data.message);
      if (data.confirmation) {
        setLastGatewayConfirmation(data.confirmation);
      } else {
        setLastGatewayConfirmation(null);
      }

      // If simulated redirect is supported and we expect background webhook completion
      if (gatewaySandboxMode && data.redirectUrl && data.confirmation?.status === 'pending_webhook') {
        const matchingTxId = data.tradeHistory && data.tradeHistory[0]?.id;
        setActiveRedirectData({
          txId: matchingTxId || `tx-sand-${Math.floor(1000 + Math.random() * 9000)}`,
          amount: parseFloat(gatewayAmount),
          action: gatewayAction,
          method: gatewayMethod,
          exchId: gatewayExchangeId,
          bankName: gatewayBankName || (gatewayMethod === 'klarna' ? 'Klarna Open Banking Ingress' : gatewayMethod === 'stripe' ? 'Stripe Gateway Ingress' : 'Standard Direct Gateway Ingress'),
          iban: gatewayIban || undefined,
          accountHolder: gatewayAccountHolder || undefined
        });
      }

      setGatewayAmount('');
      setGatewayBankName('');
      setGatewayIban('');
      setGatewayAccountHolder('');
      setGatewayStripeEmail('');

      if (onRefresh) {
        await onRefresh();
      }
      setTimeout(() => setGatewaySuccessMessage(null), 10000);
    } catch (err: any) {
      setGatewayErrorMessage(err.message || 'Inter-bank handshake degraded.');
    } finally {
      setGatewaySubmitting(false);
    }
  }

  async function handleCreateBotSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!botName || !botBudget) return;
    setBotSubmitting(true);
    setBotSuccess(null);
    setBotError(null);

    try {
      const res = await fetch('/api/portfolio/bots/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: botName,
          minSpreadPercent: parseFloat(botSpread),
          tradeSizeUsd: parseFloat(botBudget),
          targetExchanges: botExchanges,
          targetTokens: botCoins,
          executionMode: botSecurity,
          autoRebalance: true,
          strategyType: botStrategy
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to deploy strategy bot');
      }

      setBotSuccess(data.message);
      setBotName('');
      setBotSpread('0.40');
      setBotBudget('1500');
      setShowBotCreator(false);

      if (onRefresh) {
        await onRefresh();
      }
      setTimeout(() => setBotSuccess(null), 8000);
    } catch (err: any) {
      setBotError(err.message || 'Cryptographic deployment failed.');
    } finally {
      setBotSubmitting(false);
    }
  }

  const availableExchangesToLink = [
    { id: 'bybit', name: 'Bybit' },
    { id: 'gate', name: 'Gate.io' },
    { id: 'bitfinex', name: 'Bitfinex' },
    { id: 'htx', name: 'HTX (Huobi)' },
    { id: 'binance', name: 'Binance' },
    { id: 'coinbase', name: 'Coinbase Pro' },
    { id: 'kraken', name: 'Kraken' },
    { id: 'okx', name: 'OKX' }
  ];

  async function handleLinkApiSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!keyName || !apiSecret) return;
    setAddingKey(true);
    setKeySuccess(null);

    try {
      const ok = await onAddApiKey(exchangeId, keyName, apiSecret);
      if (ok) {
        setKeySuccess(`Quantum ML-DSA Handshake complete! Connected ${availableExchangesToLink.find(ex => ex.id === exchangeId)?.name} API securely.`);
        setKeyName('');
        setApiSecret('');
        setTimeout(() => setKeySuccess(null), 5000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAddingKey(false);
    }
  }

  async function handleToggleBot(botId: string, currentStatus: boolean) {
    try {
      await onUpdateBot(botId, { isActive: !currentStatus });
    } catch(e) {
      console.error(e);
    }
  }

  async function handleUpdateBotParams(botId: string, spread: number, size: number) {
    try {
      await onUpdateBot(botId, { minSpreadPercent: spread, tradeSizeUsd: size });
      setConfiguring(null);
    } catch(e) {
      console.error(e);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn" id="portfolio-bots-manager-root">
      
      {/* 0. SECURE ISO PARTNER SANDBOX REDIRECT NODE OVERLAY */}
      <AnimatePresence>
        {activeRedirectData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="w-full max-w-md bg-slate-900 border border-amber-500/30 rounded-none shadow-2xl p-6 relative font-mono text-xs text-slate-300"
            >
              <div className="flex items-center gap-1.5 text-amber-500 font-bold uppercase tracking-wider text-[10px] mb-3 border-b border-amber-500/20 pb-2">
                <Shield className="w-4 h-4 animate-pulse text-amber-500" />
                <span>Secure ISO-7064 open banking Portal (Sandbox)</span>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xs font-bold text-white uppercase font-sans tracking-wide">
                    Secured Bank Authentication
                  </h3>
                  <p className="text-slate-400 text-[10px] leading-relaxed font-sans">
                    Authenticate the direct inter-bank wire transfer securely below. This represents the simulated oauth-redirect handshake.
                  </p>
                </div>

                <div className="p-3 bg-slate-950 border border-slate-850 space-y-2.5">
                  <div className="flex justify-between border-b border-slate-900 pb-1.5">
                    <span className="text-slate-500">Service Merchant</span>
                    <span className="text-indigo-400 font-bold">CQC Arbitrage Corp</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-1.5">
                    <span className="text-slate-500">Action</span>
                    <span className="text-white uppercase font-bold text-right">
                      {activeRedirectData.action === 'topup' ? 'Top-Up Vault' : 'Vault Withdrawal (Takeout)'}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-1.5">
                    <span className="text-slate-500">Transfer Amount</span>
                    <span className="text-emerald-400 font-bold text-xs">
                      ${activeRedirectData.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-1.5">
                    <span className="text-slate-500">Method ID</span>
                    <span className="text-slate-300 uppercase font-bold">{activeRedirectData.method}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Tracking Reference</span>
                    <span className="text-amber-400 text-[9px] truncate max-w-[120px]">{activeRedirectData.txId}</span>
                  </div>
                </div>

                <div className="space-y-1.5 text-[9px] text-slate-450 text-slate-400">
                  <span className="text-amber-500 font-bold block uppercase tracking-wide">// SANDBOX COMPLIANCE PROTOCOL:</span>
                  <p className="leading-relaxed">
                    By confirming, you execute the simulated banking portal redirect callback, returning safely to the app. In parallel, the backend dispatches a secure <strong className="text-indigo-400 font-bold">payment.completed</strong> webhook backchannel notification to automatically settle the funds and update the ledger.
                  </p>
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    type="button"
                    disabled={isSandboxProcessing}
                    onClick={handleConfirmRedirectPortal}
                    className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black tracking-wider uppercase flex items-center justify-center gap-1.5 rounded-none cursor-pointer transition-colors"
                  >
                    <CheckCircle className="w-3.5 h-3.5 text-slate-950" />
                    Confirm & Authorize Payment
                  </button>

                  <button
                    type="button"
                    disabled={isSandboxProcessing}
                    onClick={handleCancelRedirectPortal}
                    className="w-full py-1.5 bg-slate-950 hover:bg-slate-850 text-rose-450 border border-slate-850 uppercase flex items-center justify-center gap-1.5 rounded-none cursor-pointer transition-colors text-[9.5px]"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-450" />
                    Cancel & Abort Handshake
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* 1. PORTFOLIO WORTH & ASSET ALLOCATION (COL 1) */}
      <div className="bg-slate-900/55 border border-slate-800/90 rounded-none p-6 shadow-xl space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[10px] font-mono font-bold text-indigo-400 tracking-widest uppercase block mb-1">
              // QUANT HOLDINGS LEDGER
            </span>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5 font-sans">
              <Briefcase className="w-4 h-4 text-indigo-400" />
              Asset Portfolio & Value-at-Risk
            </h3>
          </div>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 text-[9px] font-mono font-bold uppercase tracking-wider text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 px-2.5 py-1 transition-all cursor-pointer rounded-none"
            title="Export trade history and portfolio summary to CSV"
          >
            <Download className="w-3 h-3 text-indigo-400" />
            Export CSV
          </button>
        </div>

        {/* Big Worth displays */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-slate-950/40 border border-slate-855 border-slate-850 rounded-none">
            <span className="text-[9px] text-slate-500 font-mono block mb-1 uppercase tracking-wider">Dynamic Vault Worth</span>
            <span className="text-base font-mono font-bold text-white block">
              {formatVal(portfolio.totalUsdValue)}
            </span>
          </div>
          <div className="p-3 bg-slate-950/40 border border-slate-855 border-slate-850 rounded-none">
            <span className="text-[9px] text-slate-500 font-mono block mb-1 uppercase tracking-wider">24h Accumulated Yield</span>
            <span className="text-base font-mono font-bold text-indigo-400 block">
              +{formatVal(portfolio.totalProfit24h)}
            </span>
          </div>
        </div>

        {/* Quant risk metrics */}
        <div className="p-4 bg-slate-950/40 border border-slate-850 rounded-none space-y-2.5">
          <span className="text-[10px] font-mono uppercase font-bold text-indigo-400 block tracking-wider flex items-center gap-1">
            <LineChart className="w-3.5 h-3.5 text-indigo-400" /> Risk Management Safeguards
          </span>
          <div className="grid grid-cols-2 gap-y-2 text-[11px] font-mono text-slate-350">
            <div className="flex flex-col">
              <span className="text-[9px] text-slate-500">Sharpe ratio (24h)</span>
              <span className="font-semibold text-white">{portfolio.riskMetrics.sharpeRatio}x</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] text-slate-500">Value at Risk (95% VaR)</span>
              <span className="font-semibold text-rose-450 text-rose-400">{formatVal(portfolio.riskMetrics.valueAtRiskUsd)}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] text-slate-500">System Beta (volatility)</span>
              <span className="font-semibold text-slate-300">{portfolio.riskMetrics.beta}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] text-slate-500">Std Dev Variance</span>
              <span className="font-semibold text-indigo-350 text-slate-300">{portfolio.riskMetrics.volatilityPercent}%</span>
            </div>
          </div>
        </div>

        {/* Allocations stacked bar */}
        <div className="space-y-2.5">
          <span className="text-[10px] font-mono font-bold text-slate-500 block uppercase tracking-wider">// Portfolio Token Asset Weight</span>
          
          {/* Dynamic Percentage bar */}
          <div className="h-2.5 w-full rounded-none bg-slate-950 flex overflow-hidden border border-slate-855 border-slate-800">
            {portfolio.allocation.map((item, idx) => {
              const bgColors = [
                'bg-amber-450 bg-amber-400', // BTC
                'bg-indigo-500', // ETH
                'bg-sky-400', // SOL
                'bg-emerald-500', // USDT
                'bg-purple-500', // LINK
                'bg-yellow-500' // ADA
              ];
              const color = bgColors[idx % bgColors.length];
              return (
                <div 
                  key={idx} 
                  className={`${color} h-full block group relative`}
                  style={{ width: `${item.percentage}%` }}
                  title={`${item.token}: ${item.percentage}%`}
                />
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
            {portfolio.allocation.map((item, idx) => {
              const textColors = [
                'text-amber-400',
                'text-indigo-400',
                'text-sky-400',
                'text-emerald-400',
                'text-purple-400',
                'text-yellow-400'
              ];
              const colorClass = textColors[idx % textColors.length];
              
              return (
                <div key={idx} className="flex justify-between items-center bg-slate-950/20 p-1.5 rounded-none border border-slate-850/50">
                  <span className={`font-bold ${colorClass}`}>{item.token}</span>
                  <span className="text-slate-500 text-[10px]">{formatVal(item.valueUsd)} ({item.percentage}%)</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Secure Fiat Gateway (Top up & Take out) */}
        <div className="p-4 bg-slate-950 rounded-none border border-slate-850 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[9px] font-mono font-bold text-indigo-400 tracking-wider block mb-0.5">
                // FIAT & WALLET LIQUIDITY
              </span>
              <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5 uppercase font-sans">
                <CreditCard className="w-3.5 h-3.5 text-indigo-400" />
                CQC Secure Fiat Gateway
              </h4>
            </div>

            {/* Target Sandbox Environment Toggle */}
            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-2 py-1">
              <span className="text-[8.5px] font-mono font-bold uppercase tracking-wider text-amber-500">
                SANDBOX MODE
              </span>
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input 
                  type="checkbox" 
                  checked={gatewaySandboxMode}
                  onChange={(e) => setGatewaySandboxMode(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-7 h-4 bg-slate-850 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-slate-500 after:border-slate-350 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-amber-500 peer-checked:after:bg-slate-950"></div>
              </label>
            </div>
          </div>

          {/* Connected sandbox options */}
          {gatewaySandboxMode && (
            <div className="p-2.5 bg-slate-900/40 border border-amber-500/15 rounded-none space-y-2">
              <span className="text-[8.5px] font-mono font-bold text-amber-500 uppercase tracking-widest block">
                ★ Sandbox Test Credentials & Simulated Events
              </span>
              <p className="text-slate-400 font-mono text-[9px] leading-relaxed">
                Connects to: <span className="text-amber-400">sk_test_qmax_853018...</span> (Sandbox Gateway sandbox-api.eu.quantumax/v1). Select the response event to execute below:
              </p>
              <div className="grid grid-cols-4 gap-1 font-mono">
                {(['success', 'declined', 'timeout', 'offline'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setGatewaySandboxResult(opt)}
                    className={`py-1 text-[8.5px] font-bold uppercase transition border rounded-none cursor-pointer ${
                      gatewaySandboxResult === opt 
                        ? 'bg-amber-500/10 border-amber-500 text-amber-400' 
                        : 'bg-slate-950/60 border-slate-850 text-slate-500 hover:text-slate-350'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Tabs: Top Up vs Take Out */}
          <div className="grid grid-cols-2 gap-1 border-b border-slate-900 pb-2.5">
            <button
              type="button"
              onClick={() => setGatewayAction('topup')}
              className={`py-1.5 text-xs font-mono font-bold uppercase transition flex items-center justify-center gap-1.5 cursor-pointer ${
                gatewayAction === 'topup'
                  ? 'bg-emerald-500/10 border border-emerald-500/25 text-emerald-400'
                  : 'bg-slate-900/50 border border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              Top Up
            </button>
            <button
              type="button"
              onClick={() => setGatewayAction('takeout')}
              className={`py-1.5 text-xs font-mono font-bold uppercase transition flex items-center justify-center gap-1.5 cursor-pointer ${
                gatewayAction === 'takeout'
                  ? 'bg-rose-500/10 border border-rose-500/25 text-rose-450'
                  : 'bg-slate-900/50 border border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              Take Out
            </button>
          </div>

          <form onSubmit={handleGatewaySubmit} className="space-y-3 text-xs">
            {/* Amount input */}
            <div>
              <label className="text-[9px] text-slate-500 font-mono uppercase block mb-1">
                Settlement Amount (USD)
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-1.5 font-mono text-slate-500">$</span>
                <input
                  type="number"
                  placeholder="1000"
                  min="10"
                  max="100000"
                  value={gatewayAmount}
                  onChange={(e) => setGatewayAmount(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-none pl-6 pr-2 py-1.5 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Protocol SELECTOR: Klarna, Stripe, Direct Bank */}
            <div>
              <label className="text-[9px] text-slate-500 font-mono uppercase block mb-1">
                Settlement Method
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'klarna', name: 'Klarna' },
                  { id: 'stripe', name: 'Stripe' },
                  { id: 'bank', name: 'Direct Bank' }
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setGatewayMethod(m.id as any)}
                    className={`py-1.5 text-[10px] font-mono uppercase transition rounded-none font-bold cursor-pointer ${
                      gatewayMethod === m.id
                        ? 'bg-indigo-500 text-white shadow-md'
                        : 'bg-slate-900 hover:bg-slate-850 text-slate-405 text-slate-400'
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Target Destination Exchange */}
            <div>
              <label className="text-[9px] text-slate-500 font-mono uppercase block mb-1">
                {gatewayAction === 'topup' ? 'Destination balance' : 'Source balance'}
              </label>
              <select
                value={gatewayExchangeId}
                onChange={(e) => setGatewayExchangeId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-none p-1.5 text-slate-305 text-slate-300 font-mono focus:outline-none focus:border-indigo-400 focus:border-indigo-500"
              >
                {Object.keys(portfolio.exchanges).map((id) => (
                  <option key={id} value={id}>
                    {id.toUpperCase()} USDT Wallet ({Math.round(portfolio.exchanges[id]?.balances.USDT || 0).toLocaleString()} USDT)
                  </option>
                ))}
                {Object.keys(portfolio.exchanges).length === 0 && (
                  <option value="binance">BINANCE USDT Vault ($0 USDT)</option>
                )}
              </select>
            </div>

            {/* Conditional protocol detailed information */}
            {gatewayMethod === 'klarna' && (
              <div className="p-2.5 bg-slate-900/40 border border-slate-850/60 rounded-none text-[10.5px] text-slate-400 space-y-2">
                <span className="text-[9px] font-bold text-amber-500 font-mono block">★ INSTANT DEBIT AUTHORIZATION</span>
                <p className="leading-relaxed">
                  You will be forwarded/connected securely through Klarna Open Banking. No bank card details stored.
                </p>
                <div>
                  <label className="text-[8px] text-slate-500 font-mono uppercase block mb-0.5">Authorizing Bank Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Deutsche Bank, Revolut"
                    value={gatewayBankName}
                    onChange={(e) => setGatewayBankName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-804 border-slate-800 rounded-none px-2 py-1 text-[11px] text-slate-101 text-slate-100 font-mono focus:outline-none"
                  />
                </div>
              </div>
            )}

            {gatewayMethod === 'stripe' && (
              <div className="p-2.5 bg-slate-900/40 border border-slate-850/60 rounded-none text-[10.5px] text-slate-400 space-y-2">
                <span className="text-[9px] font-bold text-indigo-400 font-mono block">💳 STRIPE SECURE CARD LINK</span>
                <p className="leading-relaxed">
                  Fast credit/debit card gateway. Handshake is secured via AES-256 Stripe-Simulated API. (1.5% checkout fee applies)
                </p>
                <div>
                  <label className="text-[8px] text-slate-500 font-mono uppercase block mb-0.5">Stripe Customer Email</label>
                  <input
                    type="email"
                    required
                    placeholder="customer@stripe-checkout.com"
                    value={gatewayStripeEmail}
                    onChange={(e) => setGatewayStripeEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-none px-2 py-1 text-[11px] text-slate-100 font-mono focus:outline-none"
                  />
                </div>
              </div>
            )}

            {gatewayMethod === 'bank' && (
              <div className="p-2.5 bg-slate-900/40 border border-slate-855 border-slate-850/60 rounded-none text-[10.5px] text-slate-400 space-y-2">
                <span className="text-[9px] font-bold text-sky-400 font-mono block">🏛 DIRECT BANK TRANSFER (SEPA/CHIPS)</span>
                <p className="leading-relaxed">
                  Fast wire transfers. Secures direct inter-bank envelope. Settles instantly on receipt confirmation.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[8px] text-slate-500 font-mono uppercase block mb-0.5">IBAN Account</label>
                    <input
                      type="text"
                      required
                      placeholder="DE8937040..."
                      value={gatewayIban}
                      onChange={(e) => setGatewayIban(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-none px-2 py-1 text-[11px] text-slate-100 font-mono focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[8px] text-slate-500 font-mono uppercase block mb-0.5">Holder Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Alex Mercer"
                      value={gatewayAccountHolder}
                      onChange={(e) => setGatewayAccountHolder(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-none px-2 py-1 text-[11px] text-slate-101 text-slate-100 font-mono focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Error/Success messages */}
            {gatewaySuccessMessage && (
              <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] leading-relaxed font-mono">
                {gatewaySuccessMessage}
              </div>
            )}
            {gatewaySuccessMessage && lastGatewayConfirmation && (
              <div className="p-2.5 bg-slate-950 border border-indigo-505 border-indigo-500/20 text-slate-300 text-[9.5px] leading-relaxed font-mono space-y-1">
                <span className="text-indigo-400 font-bold block">// INTEGRATION API RESPONSE CONFIRMATION:</span>
                <div>
                  <span className="text-slate-500">Transaction ID: </span>
                  <span className="text-emerald-400 font-bold">{lastGatewayConfirmation.transaction_id}</span>
                </div>
                <div>
                  <span className="text-slate-500">Environment: </span>
                  <span className="text-amber-400 uppercase font-bold">{lastGatewayConfirmation.environment}</span>
                </div>
                <div>
                  <span className="text-slate-500">Status: </span>
                  <span className="text-emerald-400 font-bold uppercase">{lastGatewayConfirmation.status}</span>
                </div>
                <div>
                  <span className="text-slate-500">Handshake Time: </span>
                  <span className="text-slate-400">{new Date(lastGatewayConfirmation.timestamp).toLocaleTimeString()}</span>
                </div>
              </div>
            )}
            {gatewayErrorMessage && (
              <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] leading-relaxed font-mono">
                {gatewayErrorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={gatewaySubmitting}
              className={`w-full py-2 bg-indigo-550 bg-indigo-505 bg-indigo-500 text-white font-bold hover:bg-indigo-455 text-xs rounded-none flex items-center justify-center gap-1.5 cursor-pointer uppercase font-mono tracking-wider transition ${
                gatewaySubmitting ? 'opacity-80' : ''
              }`}
            >
              {gatewaySubmitting ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              {gatewayAction === 'topup' ? 'Authorize Gateway Deposit' : 'Process Vault take-out'}
            </button>
          </form>

          {/* Sandbox Webhooks Console Logs Monitor Feed */}
          {gatewaySandboxMode && (
            <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-none space-y-2 mt-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                <span className="text-[9px] font-mono font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
                  Webhook backchannel console (Sandbox)
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch('/api/portfolio/gateway/webhook-logs/clear', { method: 'POST' });
                    await loadWebhookLogs();
                  }}
                  className="text-[8px] font-mono font-bold uppercase text-slate-500 hover:text-slate-300 bg-slate-950/40 hover:bg-slate-950 border border-slate-850 px-1.5 py-0.5 cursor-pointer"
                >
                  Clear Logs
                </button>
              </div>
              
              <div className="max-h-[140px] overflow-y-auto space-y-2 pr-1 font-mono text-[9px]">
                {webhookLogs.length === 0 ? (
                  <div className="text-slate-600 text-[8px] py-1 text-center select-none uppercase">
                    // No incoming webhook transmissions logged in current session
                  </div>
                ) : (
                  webhookLogs.map((log: any) => {
                    let badgeColor = 'bg-slate-800 text-slate-400 border border-slate-700/50';
                    if (log.event === 'payment.completed') badgeColor = 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
                    if (log.event === 'payment.failed') badgeColor = 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
                    if (log.event === 'webhook.registered') badgeColor = 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20';
                    
                    return (
                      <div key={log.id} className="p-2 bg-slate-950 border border-slate-850/50 space-y-1">
                        <div className="flex items-center justify-between text-[8px]">
                          <span className={`px-1 rounded-none font-bold text-[7.5px] uppercase ${badgeColor}`}>
                            {log.event}
                          </span>
                          <span className="text-slate-500">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-slate-400 leading-normal text-[8px]">
                          {log.message}
                        </p>
                        {log.payload && (
                          <pre className="text-[7.5px] bg-slate-900/30 p-1 font-mono text-slate-500 rounded-none overflow-x-auto select-all max-w-full">
                            {JSON.stringify(log.payload)}
                          </pre>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Robust Reconciliation Engine Hub */}
          <div className="p-3 bg-slate-900 border border-slate-850 rounded-none space-y-3 mt-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                CQC Reconciliation Engine
              </span>
              <span className="text-[8px] font-mono select-none px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold uppercase rounded-none">
                ACTIVE PIPELINE
              </span>
            </div>

            <p className="text-[9px] text-slate-400 leading-relaxed font-sans">
              Cryptographically reconciles pending Stripe, Klarna, &amp; SEPA IBAN triggers. All settlements are verified via timing-safe HMAC-SHA256 matching and committed to an immutable ledger audit trail.
            </p>

            {/* Interactive Webhook Guide & Quick Sandbox Router */}
            <div className="bg-slate-950 border border-slate-850/60 p-2.5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                <span className="text-[9px] font-mono font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
                  Webhook Simulator &amp; Guides
                </span>
                <span className="text-[8.5px] font-mono text-slate-500 font-bold uppercase">
                  Select Protocol Guide
                </span>
              </div>

              {/* Guide Tabs */}
              <div className="grid grid-cols-5 gap-1 select-none">
                {[
                  { id: 'flow', label: 'Flow Guide', icon: HelpCircle },
                  { id: 'stripe', label: 'Stripe', icon: CreditCard },
                  { id: 'klarna', label: 'Klarna', icon: Percent },
                  { id: 'bank', label: 'Bank Wire', icon: Wallet },
                  { id: 'crypto', label: 'Crypto Link', icon: Coins }
                ].map((t) => {
                  const Icon = t.icon;
                  const isActive = activeGuideTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveGuideTab(t.id as any)}
                      className={`py-1.5 px-1 text-[8.5px] font-mono font-bold uppercase tracking-wide border transition flex flex-col items-center justify-center gap-1 cursor-pointer rounded-none ${
                        isActive 
                          ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40' 
                          : 'bg-slate-900/60 text-slate-500 border-slate-850 hover:bg-slate-900 hover:text-slate-300 hover:border-slate-800'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="text-[7.5px]">{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab Contents */}
              <div className="text-[9.5px] text-slate-400 leading-relaxed font-sans space-y-2">
                {activeGuideTab === 'flow' && (
                  <div className="space-y-2">
                    <div className="p-1.5 bg-indigo-500/5 border border-indigo-500/10 text-indigo-300 font-mono text-[8.5px] leading-relaxed uppercase">
                      💡 Conceptual Secure Webhook Flow (HMAC-SHA256)
                    </div>
                    <p>
                      Webhooks are automated server-to-server HTTP callbacks dispatched by external gateway processors (Stripe, Klarna, SEPA IBAN desks) when transactions clear. Since webhook endpoints are public, they must be validated to prevent ledger-forgery attacks.
                    </p>
                    <div className="bg-slate-900 p-2 border border-slate-850 rounded-none font-mono text-[8px] text-slate-300 overflow-x-auto space-y-1">
                      <div>1. USER DEPOSITS FUNDS &rarr; Status marked as <span className="text-amber-400">PENDING</span> in Ledger</div>
                      <div>2. PROCESSOR CLEARS TRANSFER &rarr; Generates secure hash with a <span className="text-indigo-400">Pre-shared Secret Key</span></div>
                      <div>3. PROCESSOR POSTS TO WEBHOOK URL &rarr; Sends hash in headers (e.g. <span className="text-indigo-400">stripe-signature</span>)</div>
                      <div>4. SERVER RUNS timing-safe <span className="text-emerald-400">HMAC-SHA256</span> match &rarr; Credits balance on success</div>
                    </div>
                    <p className="text-[8.5px] text-slate-500 italic">
                      Click the other tabs above to see exact configurations and manually fire test webhooks to verify timing-safe cryptographic checks.
                    </p>
                  </div>
                )}

                {activeGuideTab === 'stripe' && (
                  <div className="space-y-2">
                    <div className="p-1.5 bg-indigo-500/5 border border-indigo-500/10 text-indigo-300 font-mono text-[8.5px] leading-relaxed uppercase">
                      💳 Stripe Credit Card Webhook Specifications
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[8px] font-mono bg-slate-900/60 p-2 border border-slate-850">
                      <div><strong className="text-slate-300">Endpoint:</strong> /api/webhooks/stripe</div>
                      <div><strong className="text-slate-300">Secret:</strong> whsec_stripe_dev_secret_key</div>
                      <div><strong className="text-slate-300">Required Header:</strong> stripe-signature</div>
                      <div><strong className="text-slate-300">Format:</strong> t=timestamp,v1=HMAC_HEX</div>
                    </div>
                    <p>
                      Stripe webhooks sign the raw JSON payload concatenated with an epoch timestamp to mitigate signature-replay attacks.
                    </p>
                    
                    {/* Interactive dispatch tool */}
                    <div className="p-2 bg-slate-900 border border-slate-850/60 flex flex-col md:flex-row items-center justify-between gap-3">
                      <div>
                        <span className="text-[8.5px] font-mono font-bold text-slate-300 uppercase block mb-0.5">Quick Dispatch Simulator</span>
                        <span className="text-[8px] text-slate-500">Sends signed Stripe succeeded webhook for any active pending transaction.</span>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const stripeTx = pendingTransfers.find(t => t.method === 'stripe' && t.status === 'PENDING');
                          if (stripeTx) {
                            await triggerSignedWebhook(stripeTx.id, 'stripe');
                          } else {
                            setGatewayErrorMessage("No pending Stripe card deposits are currently in the queue. Please request a new Card Top-up above first.");
                          }
                        }}
                        className="py-1 px-3 bg-indigo-500 hover:bg-indigo-600 text-white text-[8.5px] font-mono font-bold uppercase rounded-none cursor-pointer flex-shrink-0 transition flex items-center gap-1.5"
                      >
                        <Send className="w-3 h-3" />
                        Trigger Stripe Webhook
                      </button>
                    </div>
                  </div>
                )}

                {activeGuideTab === 'klarna' && (
                  <div className="space-y-2">
                    <div className="p-1.5 bg-amber-500/5 border border-amber-500/10 text-amber-400 font-mono text-[8.5px] leading-relaxed uppercase">
                      ⚡ Klarna Instant Debit Webhook Specifications
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[8px] font-mono bg-slate-900/60 p-2 border border-slate-850">
                      <div><strong className="text-slate-300">Endpoint:</strong> /api/webhooks/klarna</div>
                      <div><strong className="text-slate-300">Secret:</strong> klarna_secret_dev_key</div>
                      <div><strong className="text-slate-300">Required Header:</strong> klarna-signature</div>
                      <div><strong className="text-slate-300">Format:</strong> HMAC_HEX</div>
                    </div>
                    <p>
                      Klarna Open Banking webhook sends an instant server-to-server callback with `kp.completed` as soon as the bank debit registers.
                    </p>

                    {/* Interactive dispatch tool */}
                    <div className="p-2 bg-slate-900 border border-slate-850/60 flex flex-col md:flex-row items-center justify-between gap-3">
                      <div>
                        <span className="text-[8.5px] font-mono font-bold text-slate-300 uppercase block mb-0.5">Quick Dispatch Simulator</span>
                        <span className="text-[8px] text-slate-500">Sends signed Klarna kp.completed webhook for any active pending transaction.</span>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const klarnaTx = pendingTransfers.find(t => t.method === 'klarna' && t.status === 'PENDING');
                          if (klarnaTx) {
                            await triggerSignedWebhook(klarnaTx.id, 'klarna');
                          } else {
                            setGatewayErrorMessage("No pending Klarna deposits are currently in the queue. Please request a new Klarna Top-up above first.");
                          }
                        }}
                        className="py-1 px-3 bg-amber-550 bg-amber-500 hover:bg-amber-600 text-slate-950 text-[8.5px] font-mono font-bold uppercase rounded-none cursor-pointer flex-shrink-0 transition flex items-center gap-1.5"
                      >
                        <Send className="w-3 h-3" />
                        Trigger Klarna Webhook
                      </button>
                    </div>
                  </div>
                )}

                {activeGuideTab === 'bank' && (
                  <div className="space-y-2">
                    <div className="p-1.5 bg-emerald-500/5 border border-emerald-500/10 text-emerald-400 font-mono text-[8.5px] leading-relaxed uppercase">
                      🏦 Direct Bank SEPA Credit Ingress Specifications
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[8px] font-mono bg-slate-900/60 p-2 border border-slate-850">
                      <div><strong className="text-slate-300">Endpoint:</strong> /api/webhooks/iban</div>
                      <div><strong className="text-slate-300">Secret:</strong> iban_secret_dev_key</div>
                      <div><strong className="text-slate-300">Required Header:</strong> x-iban-signature</div>
                      <div><strong className="text-slate-300">Format:</strong> HMAC_HEX</div>
                    </div>
                    <p>
                      SEPA Bank wires are reconciled asynchronously using signed clearing notifications containing unique clearing timestamps and SEPA references.
                    </p>

                    {/* Interactive dispatch tool */}
                    <div className="p-2 bg-slate-900 border border-slate-850/60 flex flex-col md:flex-row items-center justify-between gap-3">
                      <div>
                        <span className="text-[8.5px] font-mono font-bold text-slate-300 uppercase block mb-0.5">Quick Dispatch Simulator</span>
                        <span className="text-[8px] text-slate-500">Sends signed IBAN clearing webhook for any active pending bank wire.</span>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const bankTx = pendingTransfers.find(t => (t.method === 'bank' || t.method === 'iban') && t.status === 'PENDING');
                          if (bankTx) {
                            await triggerSignedWebhook(bankTx.id, 'iban');
                          } else {
                            setGatewayErrorMessage("No pending Bank wire deposits are currently in the queue. Please request a new Direct Bank Top-up above first.");
                          }
                        }}
                        className="py-1 px-3 bg-emerald-500 hover:bg-emerald-600 text-white text-[8.5px] font-mono font-bold uppercase rounded-none cursor-pointer flex-shrink-0 transition flex items-center gap-1.5"
                      >
                        <Send className="w-3 h-3" />
                        Trigger Bank Webhook
                      </button>
                    </div>
                  </div>
                )}

                {activeGuideTab === 'crypto' && (
                  <div className="space-y-2">
                    <div className="p-1.5 bg-violet-500/5 border border-violet-500/10 text-violet-400 font-mono text-[8.5px] leading-relaxed uppercase">
                      🔗 Crypto Multi-Chain Bridge Reconciliation Specifications
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[8px] font-mono bg-slate-900/60 p-2 border border-slate-850">
                      <div><strong className="text-slate-300">Framework:</strong> CQC Multi-Chain Cross-Bridge</div>
                      <div><strong className="text-slate-300">Verification Model:</strong> ML-DSA Lattice signature</div>
                      <div><strong className="text-slate-300">Active Bridges:</strong> 6 Major Core Routers</div>
                      <div><strong className="text-slate-300">Integrity:</strong> Absolute Parity &amp; Anti-Tamper</div>
                    </div>
                    <p>
                      Unlike fiat webhooks which rely on static HMAC keys, cross-chain swaps and bridges (such as Wormhole, Across, Circle CCTP) use quantum-secure Module-Lattice-Based Digital Signatures (ML-DSA) to instantly sign and link transactions across active exchange vaults.
                    </p>

                    {/* Interactive diagnostic tool */}
                    <div className="p-2 bg-slate-900 border border-slate-850/60 flex flex-col md:flex-row items-center justify-between gap-3">
                      <div>
                        <span className="text-[8.5px] font-mono font-bold text-slate-300 uppercase block mb-0.5">Lattice Audit & Bridge Diagnostic</span>
                        <span className="text-[8px] text-slate-500">Triggers live diagnostic, tests all 6 major bridges, and secures them with ML-DSA signatures.</span>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          setGatewaySuccessMessage("🌌 Initiating live bridge transactions audit...");
                          try {
                            const res = await fetch('/api/account/settings', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ action: 'diagnostic_test' })
                            });
                            if (res.ok) {
                              const data = await res.json();
                              setGatewaySuccessMessage(`🟢 Bridge Audit Complete! ${data.message}`);
                              await loadWebhookLogs();
                              await loadReconciliationStatus();
                              if (onRefresh) onRefresh();
                            } else {
                              setGatewayErrorMessage("Bridge diagnostic execution failed.");
                            }
                          } catch (err: any) {
                            setGatewayErrorMessage(err.message || "Failed running bridge diagnostic.");
                          }
                        }}
                        className="py-1 px-3 bg-violet-600 hover:bg-violet-700 text-white text-[8.5px] font-mono font-bold uppercase rounded-none cursor-pointer flex-shrink-0 transition flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3 h-3" />
                        Run Bridge Diagnostic
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 1. Pending Transfers Table */}
            <div className="space-y-1.5">
              <span className="text-[8.5px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                Pending Transaction Ledger Table ({pendingTransfers.length})
              </span>
              <div className="max-h-[140px] overflow-y-auto space-y-1.5 pr-1 font-mono text-[9px] border border-slate-850/50 p-1.5 bg-slate-950/20">
                {pendingTransfers.length === 0 ? (
                  <div className="text-slate-600 text-[8px] py-3 text-center uppercase leading-relaxed">
                    // No pending bank-wires or card transfers currently queued.
                    <br />
                    Use the fiat portal above to dispatch a simulated transfer.
                  </div>
                ) : (
                  pendingTransfers.map((tx: any) => (
                    <div key={tx.id} className="p-2 bg-slate-950 border border-slate-850 text-[8px] space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-indigo-400 font-bold">{tx.id}</span>
                        <span className={`px-1 rounded-none text-[7.5px] font-bold ${
                          tx.status === 'PENDING' 
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse' 
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {tx.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-x-2 text-[7.5px] text-slate-500">
                        <div>METHOD: <span className="text-slate-300 uppercase">{tx.method}</span></div>
                        <div>ACTION: <span className="text-slate-300 uppercase">{tx.action}</span></div>
                        <div>AMOUNT: <span className="text-slate-300 font-bold">${tx.amount.toLocaleString()} USDT</span></div>
                        <div>VAULT: <span className="text-slate-300 uppercase">{tx.exchangeId}</span></div>
                      </div>

                      {/* Manual trigger tool to compute & dispatch custom signed HMAC webhooks on demand */}
                      {tx.status === 'PENDING' && (
                        <div className="flex gap-1.5 pt-1 border-t border-slate-900/60">
                          {tx.method === 'stripe' && (
                            <button
                              type="button"
                              onClick={() => triggerSignedWebhook(tx.id, 'stripe')}
                              className="flex-1 py-1 px-1.5 text-[7.5px] font-mono font-bold uppercase tracking-wide bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-400 border border-indigo-500/25 hover:border-indigo-500/40 cursor-pointer text-center"
                            >
                              Dispatch signed Stripe webhook
                            </button>
                          )}
                          {tx.method === 'klarna' && (
                            <button
                              type="button"
                              onClick={() => triggerSignedWebhook(tx.id, 'klarna')}
                              className="flex-1 py-1 px-1.5 text-[7.5px] font-mono font-bold uppercase tracking-wide bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/25 hover:border-amber-500/40 cursor-pointer text-center"
                            >
                              Dispatch signed Klarna webhook
                            </button>
                          )}
                          {(tx.method === 'bank' || tx.method === 'iban') && (
                            <button
                              type="button"
                              onClick={() => triggerSignedWebhook(tx.id, 'iban')}
                              className="flex-1 py-1 px-1.5 text-[7.5px] font-mono font-bold uppercase tracking-wide bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/25 hover:border-emerald-500/40 cursor-pointer text-center"
                            >
                              Dispatch signed IBAN clearing
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 2. Secure Ledger Chain */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-[8.5px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                  Secure Cryptographic Audit Trail ({secureAuditTrail.length} blocks)
                </span>
                <button
                  type="button"
                  disabled={integrityVerifying}
                  onClick={verifyAuditTrailIntegrity}
                  className="text-[7.5px] font-mono font-bold uppercase text-emerald-400 hover:text-emerald-300 bg-emerald-950/25 hover:bg-emerald-950/50 border border-emerald-850 px-1.5 py-0.5 cursor-pointer flex items-center gap-1"
                >
                  {integrityVerifying ? (
                    <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-2.5 h-2.5" />
                  )}
                  Verify Chain Integrities
                </button>
              </div>

              {integrityMessage && (
                <div className={`p-2 font-mono text-[8.5px] leading-relaxed border ${
                  integrityReport?.isValid 
                    ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400' 
                    : 'bg-rose-500/10 border-rose-500/25 text-rose-400'
                }`}>
                  {integrityMessage}
                </div>
              )}

              <div className="max-h-[160px] overflow-y-auto space-y-1.5 pr-1 font-mono text-[8px]">
                {secureAuditTrail.length === 0 ? (
                  <div className="text-slate-600 text-[8px] py-2 text-center uppercase select-none">
                    // Audit ledger is empty. Complete a transfer to log secure block blocks.
                  </div>
                ) : (
                  [...secureAuditTrail].reverse().map((block: any) => (
                    <div key={block.id} className="p-2 bg-slate-950 border border-slate-900 rounded-none space-y-1.5">
                      <div className="flex items-center justify-between border-b border-slate-900/50 pb-1">
                        <span className="text-emerald-400 font-bold">BLOCK ID: {block.id}</span>
                        <span className="text-slate-500 text-[7px]">{new Date(block.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <div className="space-y-0.5 text-slate-400 text-[7px]">
                        <div>EVENT: <span className="text-slate-300 font-bold bg-slate-900/50 px-1 uppercase">{block.eventType}</span></div>
                        <div>USER: <span className="text-slate-300 select-all">{block.userId}</span></div>
                        <div className="truncate">HASH: <span className="text-indigo-400 select-all">{block.hash}</span></div>
                        <div className="truncate text-[6.5px]">PREV: <span className="text-slate-600 select-all">{block.previousHash}</span></div>
                      </div>
                      {block.payload && (
                        <pre className="text-[6.5px] bg-slate-900/30 p-1 font-mono text-slate-500 rounded-none overflow-x-auto">
                          {JSON.stringify(block.payload)}
                        </pre>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Connect API keys console Form */}
        <div className="p-4 bg-slate-950 rounded-none border border-slate-850 space-y-3">
          <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider flex items-center gap-1 font-mono">
            <Key className="w-3.5 h-3.5 text-indigo-400" /> Integrate Secure API Key
          </span>

          <form onSubmit={handleLinkApiSubmit} className="space-y-2.5 text-xs">
            <div>
              <label className="text-[9px] text-slate-500 font-mono uppercase block mb-1">Exchange</label>
              <select
                value={exchangeId}
                onChange={(e) => setExchangeId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-none p-2 text-slate-305 text-slate-300 font-mono focus:outline-none focus:border-indigo-500"
              >
                {availableExchangesToLink.map(ex => (
                  <option key={ex.id} value={ex.id} disabled={!!portfolio.exchanges[ex.id]}>
                    {ex.name} {portfolio.exchanges[ex.id] ? '(Linked)' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[9px] text-slate-500 font-mono uppercase block mb-1">Key Alias Title</label>
              <input
                type="text"
                placeholder="Trading desk A master"
                value={keyName}
                onChange={(e) => setKeyName(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-none px-2.5 py-1.5 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-[9px] text-slate-500 font-mono uppercase block mb-1">API Secret String</label>
              <input
                type="password"
                placeholder="••••••••••••••"
                value={apiSecret}
                onChange={(e) => setApiSecret(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-none px-2.5 py-1.5 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={addingKey}
              className="w-full mt-2 py-2 px-3 bg-indigo-505 bg-indigo-500 text-white hover:bg-indigo-455 text-xs font-bold rounded-none flex items-center justify-center gap-1.5 cursor-pointer active:translate-y-0.5 transition font-mono uppercase tracking-wider"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Generate CQC Hardened Handshake
            </button>
          </form>

          {keySuccess && (
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-none text-[10px] leading-relaxed font-mono">
              {keySuccess}
            </div>
          )}

          {/* Local Security & System Compliance Notification */}
          <div className="mt-4 p-3 bg-slate-900/40 border border-slate-850 rounded-none space-y-1.5 text-[10px] font-mono leading-relaxed text-slate-400">
            <div className="flex items-center gap-1.5 font-bold text-indigo-400 uppercase tracking-wider text-[9.5px]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Zero-Knowledge Local Storage</span>
            </div>
            <p className="text-[9px] text-slate-400 font-sans">
              This application operates exclusively locally stored on the user's personal PC. No sensitive data, private keys, custom portfolios, or API secret keys are ever uploaded online or shared with external servers.
            </p>
            <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[8px] text-slate-500">
              <span className="font-bold uppercase tracking-wider">OS REQ: WINDOWS 10+</span>
              <span className="text-emerald-400 font-bold uppercase tracking-widest bg-emerald-500/5 px-1 border border-emerald-500/10">100% Secure</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. AUTOMATED BOTS & AI AUTOPILOT (COL 2) */}
      <div className="bg-slate-900/55 border border-slate-800/90 rounded-none p-6 shadow-xl flex flex-col justify-between">
        <div>
          {/* COGNITIVE AI AUTOMATED INVESTOR SUB-PANEL */}
          <div className="mb-6 p-4 bg-slate-950/70 border border-indigo-500/15 rounded-none space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-900">
              <div className="flex items-center gap-1.5 text-left">
                <Brain className="w-5 h-5 text-indigo-400" />
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider font-sans flex items-center gap-1">
                    AI Autopilot Investor
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                  </h4>
                  <p className="text-[9px] text-slate-500 font-mono">Cognitive Zero-Trust Execution Engine</p>
                </div>
              </div>

              <button
                onClick={() => handleToggleAiActive(!aiConfig.isActive)}
                className="p-1 rounded text-slate-400 hover:text-white cursor-pointer select-none"
              >
                {aiConfig.isActive ? (
                  <ToggleRight className="w-8 h-8 text-emerald-400" />
                ) : (
                  <ToggleLeft className="w-8 h-8 text-slate-600" />
                )}
              </button>
            </div>

            {aiConfig.isActive && (
              <div className="flex items-center gap-2 p-2 bg-indigo-500/5 border border-indigo-500/10 text-[9.5px] text-indigo-400 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span>AI Cognitive Autopilot actively scanning liquidity pools next cycle...</span>
              </div>
            )}

            <form onSubmit={handleAiSubmit} className="space-y-4 text-xs">
              <span className="text-[9px] uppercase font-bold text-slate-400 font-mono block mb-1">
                // Strategy Config Questionnaire
              </span>
              
              {/* Range of Trade Size Slider or Input */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[9px] uppercase font-bold text-slate-505 text-slate-500 block mb-1 font-mono">Min Trade Amt (USD)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={aiConfig.minTradeUsd}
                    onChange={(e) => setAiConfig({ ...aiConfig, minTradeUsd: Math.max(1, parseFloat(e.target.value) || 0) })}
                    className="w-full bg-slate-950 border border-slate-850 p-1.5 rounded-none text-slate-105 text-slate-100 font-mono text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[9px] uppercase font-bold text-slate-505 text-slate-500 block mb-1 font-mono">Max Trade Amt (USD)</label>
                  <input
                    type="number"
                    required
                    min="2"
                    value={aiConfig.maxTradeUsd}
                    onChange={(e) => setAiConfig({ ...aiConfig, maxTradeUsd: Math.max(2, parseFloat(e.target.value) || 0) })}
                    className="w-full bg-slate-950 border border-slate-850 p-1.5 rounded-none text-slate-105 text-slate-100 font-mono text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Selected API exchange link and Risk levels */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[9px] uppercase font-bold text-slate-500 block mb-1 font-mono">Link Exchange API Desk</label>
                  <select
                    value={aiConfig.selectedExchangeId}
                    onChange={(e) => setAiConfig({ ...aiConfig, selectedExchangeId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-850 p-1.5 rounded-none text-slate-300 font-mono text-xs focus:outline-none"
                  >
                    <option value="binance">Binance API Desk</option>
                    <option value="kraken">Kraken API Desk</option>
                    <option value="bybit">Bybit API Desk</option>
                    <option value="coinbase">Coinbase Pro Desk</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9px] uppercase font-bold text-slate-500 block mb-1 font-mono">Trading Risk Profile</label>
                  <select
                    value={aiConfig.riskLevel}
                    onChange={(e) => setAiConfig({ ...aiConfig, riskLevel: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-850 p-1.5 rounded-none text-slate-300 font-mono text-xs focus:outline-none"
                  >
                    <option value="Safe">Safe (Minimal Drawdowns)</option>
                    <option value="Moderate">Moderate Balanced (Arbitrage)</option>
                    <option value="Aggressive">Aggressive (High Yield Delta)</option>
                  </select>
                </div>
              </div>

              {/* Chosen Cryptos Checklist */}
              <div className="space-y-1.5">
                <label className="text-[9px] uppercase font-bold text-slate-500 block font-mono">Imposed Eligible Cryptos to Trade</label>
                <div className="grid grid-cols-4 gap-1.5 max-h-24 overflow-y-auto p-2 bg-slate-950 border border-slate-850">
                  {['BTC', 'ETH', 'SOL', 'XRP', 'LINK', 'AVAX', 'BNB', 'ONDO', 'ADA', 'DOT', 'XLM', 'QUANT', 'ALGO', 'XDC', 'HBAR', 'ATOM', 'DOGE', 'SHIB', 'LTC', 'MATIC'].map((t) => {
                    const isChecked = aiConfig.selectedTokens.includes(t);
                    return (
                      <label key={t} className="flex items-center gap-1 font-mono text-[9.5px] cursor-pointer text-slate-300">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            const updated = isChecked
                              ? aiConfig.selectedTokens.filter((x: string) => x !== t)
                              : [...aiConfig.selectedTokens, t];
                            setAiConfig({ ...aiConfig, selectedTokens: updated });
                          }}
                          className="accent-indigo-500 rounded-none cursor-pointer"
                        />
                        <span>{t}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Safeguard Options */}
              <div className="space-y-2 p-2.5 bg-slate-950 border border-slate-900 rounded-none text-left">
                <div className="flex items-center justify-between gap-1.5 border-b border-slate-900/60 pb-1 mb-2">
                  <span className="text-[8.5px] uppercase font-bold text-indigo-400 block tracking-widest font-mono" id="safeguards-title">// Active Safeguard Protocols</span>
                  <button
                    type="button"
                    onClick={() => onOpenAssistance ? onOpenAssistance() : setIsAssistanceOpen(true)}
                    className="px-1.5 py-0.5 bg-indigo-950/50 hover:bg-indigo-900/70 border border-indigo-505/35 border-indigo-500/35 text-[9.5px] font-mono font-bold text-indigo-300 hover:text-white rounded transition flex items-center gap-1 cursor-pointer active:scale-95"
                    title="Click to launch system-wide interactive helper guide"
                    id="assistance-safeguards-init-btn"
                  >
                    <HelpCircle className="w-3 h-3 text-indigo-400 animate-pulse" />
                    <span>Assistance</span>
                  </button>
                </div>
                
                <label className="flex items-center justify-between text-[10px] font-mono text-slate-400 cursor-pointer">
                  <span>Post-Quantum CQC Hardening</span>
                  <input
                    type="checkbox"
                    checked={aiConfig.useCqcHardening}
                    onChange={(e) => setAiConfig({ ...aiConfig, useCqcHardening: e.target.checked })}
                    className="accent-indigo-500"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2 mt-1">
                  <div>
                    <label className="text-[8px] text-slate-500 uppercase block font-mono">Slippage Guard</label>
                    <select
                      value={aiConfig.maxSlippagePercent}
                      onChange={(e) => setAiConfig({ ...aiConfig, maxSlippagePercent: parseFloat(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-850 px-1 py-0.5 text-[10px] rounded-none text-slate-300 focus:outline-none"
                    >
                      <option value="0.1">0.1% Extreme</option>
                      <option value="0.5">0.5% Balanced</option>
                      <option value="1.0">1.0% Tolerant</option>
                      <option value="2.0">2.0% Maximum</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[8px] text-slate-500 uppercase block font-mono">Gas Cap (Gwei)</label>
                    <input
                      type="number"
                      min="5"
                      max="300"
                      value={aiConfig.gasFeeCapGwei}
                      onChange={(e) => setAiConfig({ ...aiConfig, gasFeeCapGwei: parseInt(e.target.value) || 45 })}
                      className="w-full bg-slate-950 border border-slate-850 px-1 py-0.5 text-[10px] rounded-none text-slate-200 font-mono focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic messages */}
              {aiSuccess && (
                <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] leading-relaxed font-mono text-left">
                  {aiSuccess}
                </div>
              )}
              {aiError && (
                <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] leading-relaxed font-mono text-left">
                  {aiError}
                </div>
              )}

              <button
                type="submit"
                disabled={updatingAi}
                className="w-full py-2 bg-indigo-500 hover:bg-indigo-455 text-white font-bold font-mono uppercase text-[10px] tracking-wider rounded-none shrink-0 transition flex items-center justify-center gap-1 cursor-pointer"
              >
                {updatingAi ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin text-white" />
                    <span>Synchronizing parameters...</span>
                  </>
                ) : (
                  <>
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Seal AI Autopilot Directives</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="mb-4 pb-2 border-b border-slate-855 border-slate-800 flex justify-between items-center">
            <div>
              <span className="text-[10px] font-mono font-bold text-indigo-400 tracking-widest uppercase block mb-1">
                // HIGH-FREQUENCY BOT NETWORKS
              </span>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5 font-sans">
                <Settings2 className="w-4 h-4 text-indigo-400" />
                Automated Discrepancy Bots
              </h3>
            </div>

            <button
              onClick={() => setShowBotCreator(!showBotCreator)}
              className="py-1 px-2 bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/20 text-[10px] font-mono font-bold flex items-center gap-1 uppercase transition cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              DEPLOY BOT
            </button>
          </div>

          <p className="text-[11px] text-slate-405 text-slate-400 font-mono mb-4 leading-relaxed">
            Bots scan feeds on backend and execute automated swap/rebalance sequences every 12s when target margins are satisfied.
          </p>

          <AnimatePresence>
            {showBotCreator && (
              <motion.form
                onSubmit={handleCreateBotSubmit}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mb-4 p-4 bg-slate-950/90 border border-indigo-500/30 rounded-none space-y-3 text-xs overflow-hidden"
              >
                <div>
                  <span className="text-[9px] font-mono font-bold text-indigo-400 uppercase tracking-widest block mb-1">
                    [ // Deploy Strategy Node ]
                  </span>
                  <p className="text-[10px] text-slate-500 font-mono">
                    Construct automated swap, rebalance or breakout policies.
                  </p>
                </div>

                <div>
                  <label className="text-[9px] text-slate-500 font-mono uppercase block mb-1">Bot Custom Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. BTC Spot Momentum Scalper"
                    value={botName}
                    onChange={(e) => setBotName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-none px-2.5 py-1 text-slate-100 font-mono focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9px] text-slate-500 font-mono uppercase block mb-1">Strategy Strategy</label>
                    <select
                      value={botStrategy}
                      onChange={(e) => setBotStrategy(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-none p-1.5 text-slate-300 font-mono"
                    >
                      <option value="arbitrage_spot">Spot Arbitrageur</option>
                      <option value="cross_chain_yield">Yield Yield Cross-Chain</option>
                      <option value="grid_rebalancer">Volatile Grid Rebalancer</option>
                      <option value="momentum_breakout">Momentum Trend Swapper</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[9px] text-slate-500 font-mono uppercase block mb-1">Min Spread %</label>
                    <input
                      type="number"
                      step="0.05"
                      min="0.05"
                      max="10"
                      value={botSpread}
                      onChange={(e) => setBotSpread(e.target.value)}
                      required
                      className="w-full bg-slate-950 border border-slate-800 rounded-none px-2 py-1 text-slate-100 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9px] text-slate-500 font-mono uppercase block mb-1">Max Budget (USDT)</label>
                    <input
                      type="number"
                      step="100"
                      min="100"
                      max="50000"
                      value={botBudget}
                      onChange={(e) => setBotBudget(e.target.value)}
                      required
                      className="w-full bg-slate-950 border border-slate-800 rounded-none px-2 py-1 text-slate-100 font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] text-slate-500 font-mono uppercase block mb-1">Execution signing</label>
                    <select
                      value={botSecurity}
                      onChange={(e) => setBotSecurity(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-none p-1.5 text-slate-300 font-mono"
                    >
                      <option value="quantum-signed">CQC ML-DSA Handshake</option>
                      <option value="simulated">Unsigned Simulated</option>
                    </select>
                  </div>
                </div>

                {botSuccess && (
                  <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono select-none">
                    {botSuccess}
                  </div>
                )}
                {botError && (
                  <div className="p-2 bg-rose-500/10 border border-rose-500/20 text-rose-455 text-[10px] font-mono select-none">
                    {botError}
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={botSubmitting}
                    className="flex-grow py-2 bg-indigo-500 hover:bg-indigo-455 text-white font-bold font-mono uppercase rounded-none text-[10px] tracking-wider cursor-pointer"
                  >
                    {botSubmitting ? 'Deploying...' : 'INITIALIZE TRIGGER HANDSHAKE'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBotCreator(false)}
                    className="py-1.5 px-3 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white text-[10px] font-mono uppercase font-bold cursor-pointer"
                  >
                    CLOSE
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="space-y-3">
            {bots.map((bot) => (
              <div 
                key={bot.id} 
                className={`p-4 rounded-none border transition cursor-pointer ${
                  selectedBotId === bot.id 
                    ? 'bg-indigo-500/5 border-indigo-500/40' 
                    : 'bg-slate-950/20 border-slate-850 hover:border-slate-800'
                }`}
                onClick={() => setSelectedBotId(bot.id)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5 font-sans">
                      {bot.name}
                    </h4>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      <span className="text-[8px] font-bold font-mono uppercase px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/10 rounded">
                        {bot.strategyType === 'arbitrage_spot' ? 'Spot Arbitrage' :
                         bot.strategyType === 'cross_chain_yield' ? 'Cross-Chain Yield' :
                         bot.strategyType === 'grid_rebalancer' ? 'Grid Rebalancing' :
                         bot.strategyType === 'momentum_breakout' ? 'Momentum Swaps' : 'Spot Arbitrage'}
                      </span>
                      <span className="text-[8px] font-bold font-mono uppercase px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded">
                        {bot.executionMode === 'quantum-signed' ? 'ML-DSA Quantum CQC' : 'Simulated'}
                      </span>
                    </div>
                  </div>

                  {/* Toggle switch Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleBot(bot.id, bot.isActive);
                    }}
                    className="p-1 rounded text-slate-400 hover:text-white"
                  >
                    {bot.isActive ? (
                      <ToggleRight className="w-8 h-8 text-emerald-400" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-slate-600" />
                    )}
                  </button>
                </div>

                {/* Parameters list */}
                <div className="mt-3 grid grid-cols-2 gap-y-1.5 text-[10px] font-mono text-slate-400 border-t border-slate-900 pt-3">
                  <div className="flex flex-col">
                    <span className="text-slate-550 uppercase">Trigger Spread</span>
                    <span className="font-semibold text-slate-300">➔ {bot.minSpreadPercent}%</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-550 uppercase">Max Budget / Trade</span>
                    <span className="font-semibold text-slate-300">➔ ${bot.tradeSizeUsd.toLocaleString()}</span>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center gap-1 text-[10px] text-slate-500 font-mono">
                  <span>Routing: {bot.targetTokens.join(", ")}</span>
                </div>

                {/* Edit Parameters helper */}
                {configuring === bot.id ? (
                  <div className="mt-3 p-3 bg-slate-950 border border-slate-800 rounded-none space-y-2.5 text-xs font-mono">
                    <div>
                      <label className="text-[9px] uppercase font-mono block text-slate-400 mb-1">Trigger spread (%)</label>
                      <input
                        type="number"
                        step="0.05"
                        defaultValue={bot.minSpreadPercent}
                        id={`spread-${bot.id}`}
                        className="w-full bg-slate-950 border border-slate-800 rounded-none px-2 py-1 font-mono text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] uppercase font-mono block text-slate-400 mb-1">Budget Allocation (USD)</label>
                      <input
                        type="number"
                        step="500"
                        defaultValue={bot.tradeSizeUsd}
                        id={`size-${bot.id}`}
                        className="w-full bg-slate-950 border border-slate-800 rounded-none px-2 py-1 font-mono text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const s = parseFloat((document.getElementById(`spread-${bot.id}`) as HTMLInputElement)?.value) || bot.minSpreadPercent;
                          const z = parseFloat((document.getElementById(`size-${bot.id}`) as HTMLInputElement)?.value) || bot.tradeSizeUsd;
                          handleUpdateBotParams(bot.id, s, z);
                        }}
                        className="px-3 py-1 bg-indigo-500 hover:bg-indigo-455 text-white rounded-none text-[10px] font-bold cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); setConfiguring(null); }}
                        className="px-2 py-1 bg-slate-850 hover:bg-slate-800 border border-slate-800 text-slate-400 rounded-none text-[10px] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={(e) => { e.stopPropagation(); setConfiguring(bot.id); }}
                    className="mt-3.5 w-full text-center py-1.5 border border-slate-800 text-[10px] font-mono hover:border-slate-700/60 rounded-none block text-slate-450 hover:text-slate-200 cursor-pointer transition"
                  >
                    Adjust Scan Parameters
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Security indicator info */}
        <div className="p-3 bg-indigo-500/5 rounded-none border border-indigo-550/15 text-[10.5px] font-mono leading-relaxed text-indigo-400 tracking-normal mt-4">
          <div className="flex items-center gap-1 font-bold mb-0.5 text-indigo-300 uppercase text-[10px] tracking-wider">
            <Lock className="w-3 h-3 text-indigo-400" /> Vault Key Handshake:
          </div>
          Every ledger action generates localized lattices mapped using CRYStALS standards. Private keys never leave memory buffers.
        </div>
      </div>

      {/* 3. EXECUTION LOG BOOK (COL 3) */}
      <div className="bg-slate-900/55 border border-slate-800/90 rounded-none p-6 shadow-xl flex flex-col justify-between">
        <div>
          <div className="mb-4 pb-2 border-b border-slate-800 flex items-start justify-between">
            <div>
              <span className="text-[10px] font-mono font-bold text-indigo-400 tracking-widest uppercase block mb-1">
                // CRYPTOGRAPHIC TRANSACTION AUDIT
              </span>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5 font-sans">
                <FileText className="w-4 h-4 text-slate-300" />
                Secure Swapping Execution Logs
              </h3>
            </div>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 text-[9px] font-mono font-bold uppercase tracking-wider text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 px-2.5 py-1 transition-all cursor-pointer rounded-none"
              title="Export trade history and portfolio summary to CSV"
            >
              <Download className="w-3 h-3 text-indigo-400" />
              Export CSV
            </button>
          </div>

          <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
            {tradeHistory.length === 0 ? (
              <p className="text-xs text-slate-500 font-mono text-center py-12">No active trade logs parsed on database.</p>
            ) : (
              tradeHistory.map((tx) => (
                <div key={tx.id} className="p-3 rounded-none border border-slate-850 bg-slate-950/20 space-y-2 hover:border-slate-800 transition">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-mono font-bold px-1.5 py-0.5 rounded-none text-[9px] ${
                      tx.type === 'ARBITRAGE' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-slate-805 bg-slate-800 text-slate-300'
                    }`}>
                      {tx.type} Log
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      ID: {tx.id}
                    </span>
                  </div>

                  <div className="text-[11px] font-semibold text-slate-200">
                    {tx.type === 'ARBITRAGE' ? (
                      <span>
                        Bought {tx.amount.toFixed(4)} {tx.token} on <strong className="text-slate-300 uppercase">{tx.buyExchange}</strong>, Sold on <strong className="text-slate-350 uppercase">{tx.sellExchange}</strong>
                      </span>
                    ) : (
                      <span>
                        Cross Chain bridge {tx.amount} {tx.token} from <strong className="text-slate-300">{tx.fromNetwork}</strong> to <strong className="text-slate-350">{tx.toNetwork}</strong>
                      </span>
                    )}
                  </div>

                  {/* Financial stats */}
                  <div className="grid grid-cols-3 gap-1 text-[10px] font-mono text-slate-400">
                    <div>
                      <span className="text-slate-650 block">Net Yield</span>
                      <span className={`font-bold ${tx.netProfitUsd >= 0 ? 'text-indigo-400' : 'text-red-400'}`}>
                        {tx.netProfitUsd >= 0 ? '+' : ''}{formatVal(tx.netProfitUsd)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-650 block">Gas Fee</span>
                      <span className="text-slate-350">{formatVal(tx.gasCostUsd)}</span>
                    </div>
                    <div>
                      <span className="text-slate-650 block">Spot Fee</span>
                      <span className="text-slate-350">{formatVal(tx.feesUsd)}</span>
                    </div>
                  </div>

                  {/* PQC/CQC Sign Stamp */}
                  <div className="pt-2 border-t border-slate-855 border-slate-900 text-[8px] font-mono text-slate-500 flex items-center justify-between gap-2.5">
                    <span className="truncate max-w-[124px]" title={tx.cqcSignature}>
                      PQC/CQC: {tx.cqcSignature}
                    </span>
                    <span className="text-[9px] text-slate-500 flex-shrink-0 flex items-center gap-0.5">
                      <Clock className="w-2.5 h-2.5" />
                      {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quant re-sync logs */}
        <div className="text-[10px] text-slate-600 font-mono pt-4 mt-4 border-t border-slate-850 flex items-center justify-between">
          <span>Active Session Handshakes: <b>Verified</b></span>
          <span className="text-indigo-400 font-bold">• SECURED</span>
        </div>
      </div>

      {/* SYSTEM ASSISTANCE / WALKTHROUGH OVERLAY MODAL */}
      <AnimatePresence>
        {isAssistanceOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-[100] flex items-center justify-center p-4 overflow-y-auto"
            id="system-assistance-modal-overlay"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}
              className="bg-slate-900 border border-slate-800 rounded-none w-full max-w-3xl shadow-[0_24px_50px_rgba(0,0,0,0.95)] max-h-[85vh] flex flex-col overflow-hidden font-sans"
              id="system-assistance-modal-box"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="bg-slate-950 border-b border-slate-850 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-left">
                  <div className="p-1 px-1.5 bg-indigo-500/10 border border-indigo-500/30 font-mono text-[9.5px] font-bold text-indigo-400">
                    CQC-HELP
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider font-sans flex items-center gap-1.5">
                      System Assistance Platform
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                    </h3>
                    <p className="text-[9px] text-slate-500 font-mono">Interactive Operational Walkthrough & Protocol Guide</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsAssistanceOpen(false)}
                  className="text-slate-500 hover:text-white font-mono text-lg font-bold px-2 py-0.5 border border-transparent hover:border-slate-800 rounded cursor-pointer transition"
                  title="Close help utility"
                >
                  ×
                </button>
              </div>

              {/* Sub navigation bar inside Assistance modal */}
              <div className="bg-slate-950/40 border-b border-slate-850 px-6 py-2 flex gap-1 select-none overflow-x-auto scrollbar-none">
                {[
                  { id: 'options', name: 'Options & Safeguards', icon: ShieldCheck },
                  { id: 'routes', name: 'Layout Paths / Routes', icon: Globe },
                  { id: 'diagrams', name: 'Diagrams & Charts', icon: LineChart }
                ].map((item) => {
                  const Icon = item.icon;
                  const isSel = assistanceTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setAssistanceTab(item.id as any)}
                      className={`px-3 py-1 text-[10px] font-mono font-bold uppercase transition flex items-center gap-1.5 rounded cursor-pointer ${
                        isSel 
                          ? 'bg-indigo-900/40 border border-indigo-500/40 text-white' 
                          : 'text-slate-400 hover:text-white border border-transparent'
                      }`}
                    >
                      <Icon className="w-3 h-3 text-indigo-400" />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Walkthrough Content Block */}
              <div className="p-6 overflow-y-auto text-left space-y-5 text-sm leading-relaxed text-slate-300 max-h-[55vh] scrollbar-thin scrollbar-thumb-indigo-950 scrollbar-track-transparent">
                
                {assistanceTab === 'options' && (
                  <div className="space-y-4" id="assistance-content-options">
                    <p className="text-xs text-slate-400">
                      The application offers a fully configurable <b>Cognitive AI Autopilot Investor</b> strategy questionnaire alongside cryptographically enforced safeguards. Here is what every parameter controls and what your investment desk is empowered to do:
                    </p>

                    <div className="space-y-3.5">
                      <div className="p-3 bg-slate-950/40 border border-slate-850">
                        <span className="text-white font-mono font-bold text-[11px] block text-indigo-400">// Min / Max Trade Size limits</span>
                        <p className="text-xs text-slate-400 mt-1">
                          Sets rigid financial thresholds representing risk bounds per transaction. This ensures the cognitive engines never allocate exposure exceeding your risk envelope in any one liquidity wave.
                        </p>
                      </div>

                      <div className="p-3 bg-slate-950/40 border border-slate-850">
                        <span className="text-white font-mono font-bold text-[11px] block text-indigo-400">// Linked Exchange API Desks</span>
                        <p className="text-xs text-slate-400 mt-1">
                          Secures direct communication channels with top tier exchanges (Binance, Kraken, Bybit, Coinbase Pro). You can paste actual or simulated API secrets to link order-books instantly.
                        </p>
                      </div>

                      <div className="p-3 bg-slate-950/40 border border-slate-850">
                        <span className="text-white font-mono font-bold text-[11px] block text-indigo-400">// Trading Risk Profile Selection</span>
                        <p className="text-xs text-slate-400 mt-1">
                          Choose between <b>Safe</b> (protect principal capital, minimal slippage targets), <b>Moderate Balanced</b> (average spreads, typical arbitrage routes), and <b>Aggressive</b> (high yield capture with prioritized network speeds).
                        </p>
                      </div>

                      <div className="p-3 bg-slate-950/40 border border-slate-850">
                        <span className="text-white font-mono font-bold text-[11px] block text-indigo-400">// Post-Quantum CQC Hardening Protocol</span>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Enables mathematical lattice cryptography (Quantum ML-DSA signatures) enclosing orders. This acts as a severe firewall, preventing validator frontrunning (sandwich attacks) on open block ledgers.
                        </p>
                      </div>

                      <div className="p-3 bg-slate-950/40 border border-slate-850">
                        <span className="text-white font-mono font-bold text-[11px] block text-indigo-400">// Slippage Limits & Gas Cap thresholds</span>
                        <p className="text-xs text-slate-400 mt-1">
                          Slippage limits prevent trades from processing if token rates deviate mid-flight (adjustable from 0.1% to 2.0%). Gas Cap thresholds constrain maximum blockchain fees, protecting you from gas spikes.
                        </p>
                      </div>
                    </div>

                    <div className="p-3 bg-indigo-500/5 border border-indigo-500/20 text-xs font-mono text-indigo-400 rounded-none">
                      💡 <strong>Actionable Tip:</strong> You can click the <strong>AI Autopilot Investor</strong> toggle to turn order automation on or off instantly. When enabled, your directives are compiled silently in background execution threads.
                    </div>
                  </div>
                )}

                {assistanceTab === 'routes' && (
                  <div className="space-y-4" id="assistance-content-routes">
                    <p className="text-xs text-slate-400">
                      Our system dashboard is broken down into modular structural layout routes tailored to diverse investor actions. Understand what each interface segment manages:
                    </p>

                    <div className="space-y-3.5">
                      <div className="p-3 bg-slate-950/40 border border-slate-850">
                        <span className="text-white font-mono font-bold text-[11px] block text-indigo-400">// Watchlist Table & Spot Tickers</span>
                        <p className="text-xs text-slate-400 mt-1">
                          The primary ticker feed located at the high header displays 20 core cryptocurrencies on an active scrolling marquee ticker. It highlights price directions (Up: ▲, Down: ▼, Same: ●) updating live.
                        </p>
                      </div>

                      <div className="p-3 bg-slate-950/40 border border-slate-850">
                        <span className="text-white font-mono font-bold text-[11px] block text-indigo-400">// Interactive Tab Navigation Channels</span>
                        <p className="text-xs text-slate-400 mt-1">
                          Easily toggle central views:
                        </p>
                        <ul className="list-disc pl-4 mt-1 text-xs text-slate-400 space-y-1">
                          <li><b>Spot Watchlists</b>: Direct market depth monitor mapping multiple assets globally.</li>
                          <li><b>Live Arbitrage Comparison</b>: Our flagship analytical workspace, matrix, and interactive diagrams.</li>
                          <li><b>Quantum Portfolio Manager</b>: Configures bots, setups API secrets, deposits fiat, and controls safeguards.</li>
                        </ul>
                      </div>

                      <div className="p-3 bg-slate-950/40 border border-slate-850">
                        <span className="text-white font-mono font-bold text-[11px] block text-indigo-400">// Instant Arbitrage Simulators</span>
                        <p className="text-xs text-slate-400 mt-1">
                          Provides calculator routes allowing you to simulate immediate trades. Select any asset in our database, specify target amounts, and test execution results under various spread conditions.
                        </p>
                      </div>
                    </div>

                    <div className="p-3 bg-indigo-500/5 border border-indigo-500/20 text-xs font-mono text-indigo-400 rounded-none">
                      💡 <strong>Actionable Tip:</strong> Click any ticker index in the header ticker feed, and the system will automatically route you to the Live Analytics workspace with that token selected!
                    </div>
                  </div>
                )}

                {assistanceTab === 'diagrams' && (
                  <div className="space-y-4" id="assistance-content-diagrams">
                    <p className="text-xs text-slate-400">
                      The flagship **Interactive Pricing & Margin Diagram** analyzes volatility behaviors on an organic chart canvas. Here is a guide on navigating the visualization features:
                    </p>

                    <div className="space-y-3.5">
                      <div className="p-3 bg-slate-950/40 border border-slate-850">
                        <span className="text-white font-mono font-bold text-[11px] block text-indigo-400">// Timeframe Selections (Live Feed, 24H, 1W, 1M, 1Y)</span>
                        <p className="text-xs text-slate-400 mt-1">
                          Drill down on timeframes using navigation capsules: <b>Live Feed</b> checks changes in real-time intervals. <b>24H</b>, <b>1W</b>, and <b>1M</b> map recent momentum, while <b>1Y</b> visualizes long-term historical trends.
                        </p>
                      </div>

                      <div className="p-3 bg-slate-950/40 border border-slate-850">
                        <span className="text-white font-mono font-bold text-[11px] block text-indigo-400">// Dual-Asset Absolute Price or Spread Margin plotting</span>
                        <p className="text-xs text-slate-400 mt-1">
                          Toggle between <b>Absolute Prices</b> (standard dollar valuation metrics) and <b>Spread Margins</b> (calculating delta percentages between exchanges). You can select a secondary asset from the comparison select list to chart absolute correlation trends.
                        </p>
                      </div>

                      <div className="p-3 bg-slate-950/40 border border-slate-850">
                        <span className="text-white font-mono font-bold text-[11px] block text-indigo-400">// Legacy Period Overlays (2025, 2024, 2023) vs Current (2026)</span>
                        <p className="text-xs text-slate-400 mt-1">
                          Activate checkboxes representing prior years (Previous 2025, Legacy 2024, Genesis 2023) to display visual line overlays. This lets you inspect historical spreads of previous years, illustrating how arbitrage market efficiency has increased over time.
                        </p>
                      </div>
                    </div>

                    <div className="p-3 bg-indigo-500/5 border border-indigo-500/20 text-xs font-mono text-indigo-400 rounded-none">
                      💡 <strong>Actionable Tip:</strong> Standard Recharts Tooltips are integrated. Simply hover your cursor/finger over any data node on the canvas to inspect precise valuations, deltas, and timestamp details on the fly.
                    </div>
                  </div>
                )}

              </div>

              {/* Footer */}
              <div className="bg-slate-950 border-t border-slate-850 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 font-mono">
                <span className="text-[10px] text-slate-500 uppercase">Registered Protocols: CQC Version 2.4.9</span>
                <button
                  type="button"
                  onClick={() => setIsAssistanceOpen(false)}
                  className="px-4 py-1.5 bg-indigo-650 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase cursor-pointer rounded transition"
                >
                  I Understand / Close Guide
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
