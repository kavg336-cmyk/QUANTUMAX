/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TokenPrice {
  token: string;
  price: number; // in USD
  volume24h: number;
}

export interface ExchangePrices {
  exchangeId: string;
  exchangeName: string;
  fees: {
    maker: number; // e.g. 0.001 (0.1%)
    taker: number;
    withdrawal: { [token: string]: number };
  };
  supportedTokens: string[];
  prices: { [token: string]: number };
  bids?: { [token: string]: number };
  asks?: { [token: string]: number };
  liquidityScore: number; // 1-100
  apiStatus: 'active' | 'inactive' | 'quantum-hardened';
}

export interface ArbitrageOpportunity {
  id: string;
  token: string;
  buyExchange: string;
  sellExchange: string;
  buyPrice: number;
  sellPrice: number;
  grossSpread: number; // raw price diff in %
  netSpread: number; // after subtracting taker fees on both and withdrawal/transfer gas
  estimatedProfitUsd: number; // based on a standard $1,000 reference trade
  riskLevel: 'Low' | 'Medium' | 'High';
  executionTimeSec: number;
  routeGasCostUsd: number;
  timestamp: string;
}

export interface GasFeeInfo {
  network: string;
  networkName: string;
  baseFeeGwei: number;
  priorityFeeGwei: number;
  transferCostUsd: number;
  swapCostUsd: number;
  speed: 'slow' | 'standard' | 'fast';
  congestionLevel: 'Low' | 'Moderate' | 'High' | 'Overloaded';
}

export interface PortfoliosState {
  totalUsdValue: number;
  totalProfit24h: number;
  totalProfitPercent24h: number;
  exchanges: {
    [exchangeId: string]: {
      apiKeyName: string;
      apiSecretMasked: string;
      isQuantumHardened: boolean;
      cqcPublicKeyId?: string;
      balances: { [token: string]: number };
    };
  };
  allocation: { token: string; percentage: number; valueUsd: number }[];
  riskMetrics: {
    sharpeRatio: number;
    valueAtRiskUsd: number;
    beta: number;
    volatilityPercent: number;
  };
}

export interface ArbitrageBotConfig {
  id: string;
  name: string;
  isActive: boolean;
  minSpreadPercent: number; // e.g. 0.5%
  tradeSizeUsd: number; // max budget per trade
  targetExchanges: string[];
  targetTokens: string[];
  executionMode: 'simulated' | 'quantum-signed';
  autoRebalance: boolean;
  strategyType?: 'arbitrage_spot' | 'cross_chain_yield' | 'grid_rebalancer' | 'momentum_breakout';
}

export interface TradeHistoryLog {
  id: string;
  timestamp: string;
  type: 'ARBITRAGE' | 'CROSS_CHAIN_SWAP' | 'REBALANCE' | 'GATEWAY_TRANSFER' | 'AI_COGNITIVE_TRADE';
  token: string;
  buyExchange?: string;
  sellExchange?: string;
  fromNetwork?: string;
  toNetwork?: string;
  amount: number;
  grossProfitUsd: number;
  netProfitUsd: number;
  gasCostUsd: number;
  feesUsd: number;
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  cqcSignature: string; // Quantum hardened digital signature token representation: ML-DSA
  executionPrice?: number; // Execution price of the primary asset
  referencePrice?: number; // Comparative benchmark/reference price (e.g. aggregate average or expected price)
  notes?: string; // Descriptive log entry comparing slippage, spreads, or latency savings
}

export interface CqcSecurityMetrics {
  quantumKeysEnabled: boolean;
  mldsaPublicKey: string; // Post-quantum signing key representation
  mlkemSessionKey: string; // Post-quantum key exchange representation
  entropyScoreCheck: number; // Entropy evaluation in bits (e.g. 256)
  mitmBreachAttemptsPrevented: number;
  activeEncryptedChannels: number;
}

export interface AppSettings {
  currency: string;
  riskLevel: 'basic' | 'medium' | 'aggressive';
  isTestAccount: boolean;
  testAccountCapital: number;
  trainingProgressPercent: number;
  residenceRegion: 'US' | 'EU' | 'OTHER';
}

export const CURRENCIES: {
  [key: string]: { symbol: string; rate: number; label: string }
} = {
  USD: { symbol: '$', rate: 1.0, label: 'US Dollar (USD)' },
  EUR: { symbol: '€', rate: 0.92, label: 'Euro (EUR)' },
  GBP: { symbol: '£', rate: 0.79, label: 'British Pound (GBP)' },
  JPY: { symbol: '¥', rate: 156.4, label: 'Japanese Yen (JPY)' },
  CAD: { symbol: 'C$', rate: 1.37, label: 'Canadian Dollar (CAD)' },
  AUD: { symbol: 'A$', rate: 1.51, label: 'Australian Dollar (AUD)' },
  CHF: { symbol: 'Fr', rate: 0.90, label: 'Swiss Franc (CHF)' },
  CNY: { symbol: '¥', rate: 7.24, label: 'Chinese Yuan (CNY)' },
  INR: { symbol: '₹', rate: 83.30, label: 'Indian Rupee (INR)' }
};

export interface CryptoAddressEntry {
  token: string;
  address: string;
  cqcCertId: string;
  cqcHardeningType: string;
  registeredAt: string;
}

export interface EmailAlertConfig {
  enabled: boolean;
  privateEmail: string;
  targetToken: string;
  alertThresholdPercent: number;
  alertDirection: 'up' | 'down' | 'any';
}

export interface DispatchedAlertLog {
  id: string;
  timestamp: string;
  recipientEmail: string;
  subject: string;
  message: string;
  token: string;
  priceValueUsd: number;
  direction: 'UP' | 'DOWN';
  status: 'SENT' | 'SIMULATED';
}

export interface ClientUser {
  email: string;
  verified: boolean;
  ibanEnabled: boolean;
  iban: string;
  ledger?: CryptoAddressEntry[];
  alertConfig?: EmailAlertConfig;
  alertLogs?: DispatchedAlertLog[];
  residenceRegion?: 'US' | 'EU' | 'OTHER';
  aiStudioApiKey?: string;
}
