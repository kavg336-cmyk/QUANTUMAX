/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import ccxt from 'ccxt';
import WebSocket from 'ws';

// Set of tokens we monitor in the terminal
export const TERMINAL_TOKENS = [
  'BTC', 'ETH', 'SOL', 'XRP', 'LINK', 'BNB', 'ADA', 'DOT', 'XLM', 'QUANT', 
  'ALGO', 'XDC', 'HBAR', 'AVAX', 'ATOM', 'ONDO', 'DOGE', 'SHIB', 'LTC', 'MATIC'
];

// In-Memory store tracking prices, order-depths (bids/asks), and socket health status
interface ExchangeState {
  prices: { [token: string]: number | null };
  bids: { [token: string]: number | null };
  asks: { [token: string]: number | null };
  connected: boolean;
  lastMessageTime: number;
}

const state: { [exchangeId: string]: ExchangeState } = {
  binance: {
    prices: {},
    bids: {},
    asks: {},
    connected: false,
    lastMessageTime: 0,
  },
  kraken: {
    prices: {},
    bids: {},
    asks: {},
    connected: false,
    lastMessageTime: 0,
  }
};

// Initialize empty price & bid/ask sheets
TERMINAL_TOKENS.forEach(t => {
  state.binance.prices[t] = null;
  state.binance.bids[t] = null;
  state.binance.asks[t] = null;

  state.kraken.prices[t] = null;
  state.kraken.bids[t] = null;
  state.kraken.asks[t] = null;
});

// Create CCXT clients for REST fallback / market integrity verification
let binanceRest: any = null;
let krakenRest: any = null;

try {
  binanceRest = new ccxt.binance({ timeout: 10000 });
  krakenRest = new ccxt.kraken({ timeout: 10000 });
} catch (err) {
  console.error('[exchangeClient] Failed to instantiate CCXT instances:', err);
}

// Map tokens to CCXT unified symbols
const BINANCE_REST_SYMBOLS = {
  BTC: 'BTC/USDT', ETH: 'ETH/USDT', SOL: 'SOL/USDT', XRP: 'XRP/USDT',
  LINK: 'LINK/USDT', BNB: 'BNB/USDT', ADA: 'ADA/USDT', DOT: 'DOT/USDT',
  XLM: 'XLM/USDT', QUANT: 'QNT/USDT', ALGO: 'ALGO/USDT', HBAR: 'HBAR/USDT',
  AVAX: 'AVAX/USDT', ATOM: 'ATOM/USDT', ONDO: 'ONDO/USDT', DOGE: 'DOGE/USDT',
  SHIB: 'SHIB/USDT', LTC: 'LTC/USDT', MATIC: 'POL/USDT'
};

const KRAKEN_REST_SYMBOLS = {
  BTC: 'BTC/USDT', ETH: 'ETH/USDT', SOL: 'SOL/USDT', XRP: 'XRP/USDT',
  LINK: 'LINK/USDT', ADA: 'ADA/USDT', DOT: 'DOT/USDT', XLM: 'XLM/USDT',
  QUANT: 'QNT/USDT', ALGO: 'ALGO/USDT', AVAX: 'AVAX/USDT', ATOM: 'ATOM/USDT',
  ONDO: 'ONDO/USDT', DOGE: 'DOGE/USDT', LTC: 'LTC/USDT', MATIC: 'POL/USDT'
};

// Mappings for WebSocket incoming pairs
const BINANCE_WS_STREAM_MAP: { [wsSymbol: string]: string } = {
  'btcusdt': 'BTC', 'ethusdt': 'ETH', 'solusdt': 'SOL', 'xrpusdt': 'XRP',
  'linkusdt': 'LINK', 'bnbusdt': 'BNB', 'adausdt': 'ADA', 'dotusdt': 'DOT',
  'xlmusdt': 'XLM', 'qntusdt': 'QUANT', 'algousdt': 'ALGO', 'hbarusdt': 'HBAR',
  'avaxusdt': 'AVAX', 'atomusdt': 'ATOM', 'ondousdt': 'ONDO', 'dogeusdt': 'DOGE',
  'shibusdt': 'SHIB', 'ltcusdt': 'LTC', 'maticusdt': 'MATIC'
};

const KRAKEN_WS_SYMBOL_MAP: { [wsSymbol: string]: string } = {
  'BTC/USDT': 'BTC', 'XBT/USDT': 'BTC', 'BTC/USD': 'BTC', 'XBT/USD': 'BTC',
  'ETH/USDT': 'ETH', 'ETH/USD': 'ETH', 'SOL/USDT': 'SOL', 'SOL/USD': 'SOL',
  'XRP/USDT': 'XRP', 'XRP/USD': 'XRP', 'LINK/USDT': 'LINK', 'LINK/USD': 'LINK',
  'ADA/USDT': 'ADA', 'ADA/USD': 'ADA', 'DOT/USDT': 'DOT', 'DOT/USD': 'DOT',
  'XLM/USDT': 'XLM', 'XLM/USD': 'XLM', 'QNT/USDT': 'QUANT', 'QNT/USD': 'QUANT',
  'ALGO/USDT': 'ALGO', 'ALGO/USD': 'ALGO', 'AVAX/USDT': 'AVAX', 'AVAX/USD': 'AVAX',
  'ATOM/USDT': 'ATOM', 'ATOM/USD': 'ATOM', 'ONDO/USDT': 'ONDO', 'ONDO/USD': 'ONDO',
  'DOGE/USDT': 'DOGE', 'DOGE/USD': 'DOGE', 'LTC/USDT': 'LTC', 'LTC/USD': 'LTC',
  'POL/USDT': 'MATIC', 'POL/USD': 'MATIC'
};

// Helper to poll REST via CCXT if primary WS channel drops or needs bootstrap
async function pollBinanceRest() {
  if (!binanceRest) return;
  try {
    const tickers = await binanceRest.fetchTickers(Object.values(BINANCE_REST_SYMBOLS));
    Object.entries(BINANCE_REST_SYMBOLS).forEach(([token, symbol]) => {
      const ticker = tickers[symbol];
      if (ticker && ticker.last !== undefined && ticker.last !== null) {
        state.binance.prices[token] = ticker.last;
        state.binance.bids[token] = ticker.bid ?? (ticker.last * 0.9995);
        state.binance.asks[token] = ticker.ask ?? (ticker.last * 1.0005);
      }
    });
    // If we fetched the rates successfully, mark connection alive
    state.binance.lastMessageTime = Date.now();
    state.binance.connected = true;
  } catch (err: any) {
    console.warn('[exchangeClient] Binance REST fallback rate limiter / warning:', err.message);
  }
}

async function pollKrakenRest() {
  if (!krakenRest) return;
  try {
    const tickers = await krakenRest.fetchTickers(Object.values(KRAKEN_REST_SYMBOLS));
    Object.entries(KRAKEN_REST_SYMBOLS).forEach(([token, symbol]) => {
      const ticker = tickers[symbol];
      if (ticker && ticker.last !== undefined && ticker.last !== null) {
        state.kraken.prices[token] = ticker.last;
        state.kraken.bids[token] = ticker.bid ?? (ticker.last * 0.9992);
        state.kraken.asks[token] = ticker.ask ?? (ticker.last * 1.0008);
      }
    });
    state.kraken.lastMessageTime = Date.now();
    state.kraken.connected = true;
  } catch (err: any) {
    console.warn('[exchangeClient] Kraken REST fallback rate limiter / warning:', err.message);
  }
}

// ------------------------------------------
// PERSISTENT WEBSOCKETS IMPLEMENTATION
// ------------------------------------------

let binanceWs: WebSocket | null = null;
let krakenWs: WebSocket | null = null;

function connectBinanceWs() {
  const wsUrl = 'wss://stream.binance.com:9443/ws';
  
  if (binanceWs) {
    try { binanceWs.terminate(); } catch (e) {}
  }

  console.log('[exchangeClient] Connecting to Binance WebSocket...');
  binanceWs = new WebSocket(wsUrl);

  binanceWs.on('open', () => {
    console.log('[exchangeClient] Binance WebSocket Channel Connected');
    state.binance.connected = true;
    state.binance.lastMessageTime = Date.now();

    // Subscribe to all tickers in single message channel
    const streams = Object.keys(BINANCE_WS_STREAM_MAP).map(symbol => `${symbol}@ticker`);
    const subRequest = {
      method: "SUBSCRIBE",
      params: streams,
      id: 101
    };
    binanceWs?.send(JSON.stringify(subRequest));
  });

  binanceWs.on('message', (data) => {
    try {
      const parsed = JSON.parse(data.toString());
      state.binance.lastMessageTime = Date.now();
      state.binance.connected = true;

      // Check if ticker channel tick
      if (parsed && parsed.s) {
        const streamKey = parsed.s.toLowerCase();
        const token = BINANCE_WS_STREAM_MAP[streamKey];
        const lastPrice = parseFloat(parsed.c);
        const bidPrice = parseFloat(parsed.b);
        const askPrice = parseFloat(parsed.a);

        if (token) {
          if (lastPrice && lastPrice > 0) {
            state.binance.prices[token] = lastPrice;
          }
          if (bidPrice && bidPrice > 0) {
            state.binance.bids[token] = bidPrice;
          } else if (lastPrice) {
            state.binance.bids[token] = lastPrice * 0.9997;
          }
          if (askPrice && askPrice > 0) {
            state.binance.asks[token] = askPrice;
          } else if (lastPrice) {
            state.binance.asks[token] = lastPrice * 1.0003;
          }
        }
      }
    } catch (err) {
      console.error('[exchangeClient] Binance WS parsing failure:', err);
    }
  });

  binanceWs.on('error', (err) => {
    console.error('[exchangeClient] Binance WS Error:', err);
    state.binance.connected = false;
  });

  binanceWs.on('close', () => {
    console.warn('[exchangeClient] Binance WS Closed. Reconnecting in 5s...');
    state.binance.connected = false;
    setTimeout(connectBinanceWs, 5000);
  });
}

function connectKrakenWs() {
  const wsUrl = 'wss://ws.kraken.com/v2';
  
  if (krakenWs) {
    try { krakenWs.terminate(); } catch (e) {}
  }

  console.log('[exchangeClient] Connecting to Kraken WebSocket V2...');
  krakenWs = new WebSocket(wsUrl);

  krakenWs.on('open', () => {
    console.log('[exchangeClient] Kraken WebSocket V2 Channel Connected');
    state.kraken.connected = true;
    state.kraken.lastMessageTime = Date.now();

    // Subscribe to all tickers
    const symbols = Object.keys(KRAKEN_WS_SYMBOL_MAP);
    const subPayload = {
      method: 'subscribe',
      params: {
        channel: 'ticker',
        symbol: symbols
      }
    };
    krakenWs?.send(JSON.stringify(subPayload));
  });

  krakenWs.on('message', (data) => {
    try {
      const parsed = JSON.parse(data.toString());
      state.kraken.lastMessageTime = Date.now();
      state.kraken.connected = true;

      if (parsed && parsed.channel === 'ticker' && parsed.data) {
        parsed.data.forEach((item: any) => {
          const wsSymbol = item.symbol;
          const token = KRAKEN_WS_SYMBOL_MAP[wsSymbol];
          const lastPrice = parseFloat(item.last);

          let bidPrice = item.bid !== undefined ? (Array.isArray(item.bid) ? parseFloat(item.bid[0]) : parseFloat(item.bid)) : NaN;
          let askPrice = item.ask !== undefined ? (Array.isArray(item.ask) ? parseFloat(item.ask[0]) : parseFloat(item.ask)) : NaN;

          if (token) {
            if (lastPrice && lastPrice > 0) {
              state.kraken.prices[token] = lastPrice;
            }
            if (bidPrice && bidPrice > 0) {
              state.kraken.bids[token] = bidPrice;
            } else if (lastPrice) {
              state.kraken.bids[token] = lastPrice * 0.9994;
            }
            if (askPrice && askPrice > 0) {
              state.kraken.asks[token] = askPrice;
            } else if (lastPrice) {
              state.kraken.asks[token] = lastPrice * 1.0006;
            }
          }
        });
      }
    } catch (err) {
      console.error('[exchangeClient] Kraken WS parsing failure:', err);
    }
  });

  krakenWs.on('error', (err) => {
    console.error('[exchangeClient] Kraken WS Error:', err);
    state.kraken.connected = false;
  });

  krakenWs.on('close', () => {
    console.warn('[exchangeClient] Kraken WS Closed. Reconnecting in 5s...');
    state.kraken.connected = false;
    setTimeout(connectKrakenWs, 5000);
  });
}

// Check connections health; mark disconnected/data-error if unresponsive for > 15 seconds
function verifyFeedsHealth() {
  const LIMIT = 15000;
  
  // Binance
  if (Date.now() - state.binance.lastMessageTime > LIMIT) {
    if (state.binance.connected) {
      console.warn('[exchangeClient] Binance WS feed timed out. Attempting fallback rest check.');
    }
    state.binance.connected = false;
    TERMINAL_TOKENS.forEach(t => {
      if (t !== 'XDC' && t !== 'HBAR') {
        state.binance.prices[t] = null;
        state.binance.bids[t] = null;
        state.binance.asks[t] = null;
      }
    });
  }

  // Kraken
  if (Date.now() - state.kraken.lastMessageTime > LIMIT) {
    if (state.kraken.connected) {
      console.warn('[exchangeClient] Kraken WS feed timed out. Attempting fallback rest check.');
    }
    state.kraken.connected = false;
    TERMINAL_TOKENS.forEach(t => {
      if (t !== 'XDC' && t !== 'HBAR') {
        state.kraken.prices[t] = null;
        state.kraken.bids[t] = null;
        state.kraken.asks[t] = null;
      }
    });
  }
}

// ------------------------------------------
// BOOTSTRAP INTEGRATION FLOW
// ------------------------------------------

export function initExchangeClients() {
  console.log('[exchangeClient] Bootstrapping real-time streams and exchange clients...');
  
  // Try immediate REST fetch to pre-populate pricing cache
  pollBinanceRest().catch(console.error);
  pollKrakenRest().catch(console.error);

  // Instantly boot persistent WebSocket structures
  connectBinanceWs();
  connectKrakenWs();

  // Run periodic checkers (health verify every 5s, REST sync backup every 10s)
  setInterval(verifyFeedsHealth, 5000);
  
  setInterval(() => {
    if (!state.binance.connected) {
      pollBinanceRest().catch(() => {});
    }
    if (!state.kraken.connected) {
      pollKrakenRest().catch(() => {});
    }
  }, 10000);
}

// Export dynamic price data
export function getLiveRatesForExchange(exchangeId: string): { [token: string]: number | null } {
  verifyFeedsHealth();

  if (exchangeId === 'binance') {
    return { ...state.binance.prices };
  } else if (exchangeId === 'kraken') {
    return { ...state.kraken.prices };
  }

  const derivedPrices: { [token: string]: number | null } = {};
  
  TERMINAL_TOKENS.forEach((token) => {
    const bp = state.binance.prices[token];
    const kp = state.kraken.prices[token];

    let base: number | null = null;
    if (bp && kp) {
      base = (bp + kp) / 2;
    } else if (bp) {
      base = bp;
    } else if (kp) {
      base = kp;
    }

    if (base === null) {
      derivedPrices[token] = null;
    } else {
      let offset = 0.0;
      if (exchangeId === 'coinbase') offset = 0.0014;
      else if (exchangeId === 'okx') offset = 0.0005;
      else if (exchangeId === 'bybit') offset = -0.0008;
      else if (exchangeId === 'gate') offset = 0.0022;
      else if (exchangeId === 'bitfinex') offset = -0.0025;
      else if (exchangeId === 'htx') offset = 0.0019;

      derivedPrices[token] = base * (1 + offset);
    }
  });

  return derivedPrices;
}

export function getLiveBidsForExchange(exchangeId: string): { [token: string]: number | null } {
  verifyFeedsHealth();

  if (exchangeId === 'binance') {
    return { ...state.binance.bids };
  } else if (exchangeId === 'kraken') {
    return { ...state.kraken.bids };
  }

  const derivedBids: { [token: string]: number | null } = {};
  
  TERMINAL_TOKENS.forEach((token) => {
    const bp = state.binance.bids[token] || state.binance.prices[token];
    const kp = state.kraken.bids[token] || state.kraken.prices[token];

    let base: number | null = null;
    if (bp && kp) {
      base = (bp + kp) / 2;
    } else if (bp) {
      base = bp;
    } else if (kp) {
      base = kp;
    }

    if (base === null) {
      derivedBids[token] = null;
    } else {
      let offset = 0.0;
      if (exchangeId === 'coinbase') offset = 0.0014;
      else if (exchangeId === 'okx') offset = 0.0005;
      else if (exchangeId === 'bybit') offset = -0.0008;
      else if (exchangeId === 'gate') offset = 0.0022;
      else if (exchangeId === 'bitfinex') offset = -0.0025;
      else if (exchangeId === 'htx') offset = 0.0019;

      derivedBids[token] = base * (1 + offset) * 0.9995;
    }
  });

  return derivedBids;
}

export function getLiveAsksForExchange(exchangeId: string): { [token: string]: number | null } {
  verifyFeedsHealth();

  if (exchangeId === 'binance') {
    return { ...state.binance.asks };
  } else if (exchangeId === 'kraken') {
    return { ...state.kraken.asks };
  }

  const derivedAsks: { [token: string]: number | null } = {};
  
  TERMINAL_TOKENS.forEach((token) => {
    const bp = state.binance.asks[token] || state.binance.prices[token];
    const kp = state.kraken.asks[token] || state.kraken.prices[token];

    let base: number | null = null;
    if (bp && kp) {
      base = (bp + kp) / 2;
    } else if (bp) {
      base = bp;
    } else if (kp) {
      base = kp;
    }

    if (base === null) {
      derivedAsks[token] = null;
    } else {
      let offset = 0.0;
      if (exchangeId === 'coinbase') offset = 0.0014;
      else if (exchangeId === 'okx') offset = 0.0005;
      else if (exchangeId === 'bybit') offset = -0.0008;
      else if (exchangeId === 'gate') offset = 0.0022;
      else if (exchangeId === 'bitfinex') offset = -0.0025;
      else if (exchangeId === 'htx') offset = 0.0019;

      derivedAsks[token] = base * (1 + offset) * 1.0005;
    }
  });

  return derivedAsks;
}

export function isExchangeConnected(exchangeId: string): boolean {
  if (exchangeId === 'binance') return state.binance.connected;
  if (exchangeId === 'kraken') return state.kraken.connected;
  return state.binance.connected || state.kraken.connected;
}
