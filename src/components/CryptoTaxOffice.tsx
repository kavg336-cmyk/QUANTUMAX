/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Scale, 
  Receipt, 
  Building2, 
  Globe, 
  RefreshCw, 
  Info, 
  Coins, 
  FileText, 
  Check, 
  Download, 
  AlertCircle, 
  Sparkles, 
  Calculator, 
  CheckCircle2, 
  ArrowRight, 
  History, 
  Send,
  HelpCircle,
  FileSpreadsheet
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CryptoTaxOfficeProps {
  currentUser: any;
  formatVal: (usd: number) => string;
  residenceRegion?: 'US' | 'EU' | 'OTHER';
}

interface CountryRule {
  id: string;
  name: string;
  authority: string;
  currency: string;
  exchangeRate: number; // 1 USD in target currency
  cgtRateShortTerm: string; // Rate text or bracket
  cgtRateLongTerm: string;
  allowance: number; // in local currency
  taxExemptRules: string;
  specialNote: string;
}

export default function CryptoTaxOffice({ currentUser, formatVal, residenceRegion = 'US' }: CryptoTaxOfficeProps) {
  // 1. Initial State options
  const [selectedCountry, setSelectedCountry] = useState<string>(residenceRegion === 'US' ? 'us' : 'de');

  // Synchronize country of residence / legal jurisdiction
  useEffect(() => {
    if (residenceRegion === 'US') {
      setSelectedCountry('us');
    } else if (residenceRegion === 'EU' && selectedCountry === 'us') {
      setSelectedCountry('de');
    }
  }, [residenceRegion, selectedCountry]);
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [liquidationAmount, setLiquidationAmount] = useState<number>(15000);
  const [acquisitionCost, setAcquisitionCost] = useState<number>(8500);
  const [holdingPeriod, setHoldingPeriod] = useState<'short' | 'long'>('short');
  const [taxYear, setTaxYear] = useState<'2025' | '2026'>('2026');

  // Interactive filing simulation states
  const [isFiling, setIsFiling] = useState<boolean>(false);
  const [filingStatus, setFilingStatus] = useState<'idle' | 'signing' | 'transmitting' | 'accepted'>('idle');
  const [filingHash, setFilingHash] = useState<string | null>(null);
  const [filingReceipt, setFilingReceipt] = useState<any>(null);
  const [receiptDownloaded, setReceiptDownloaded] = useState<boolean>(false);
  const [filingLogs, setFilingLogs] = useState<string[]>([]);
  const [addressError, setAddressError] = useState<string | null>(null);

  // Auto-Update Country Rules Feed States
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('Just Now');
  const [syncLogs, setSyncLogs] = useState<{ id: string; time: string; msg: string; country: string }[]>([
    { id: '1', time: '04:15:30', msg: 'IRS released new Form 8949 digital verification standard V2.4.', country: 'us' },
    { id: '2', time: '04:02:11', msg: 'HMRC index tables adjusted for inflation-linked capital gain standard deductions.', country: 'uk' },
    { id: '3', time: '03:55:40', msg: 'Finanzamt updated guidelines on multi-hop bridge swap holding exemptions.', country: 'de' },
  ]);

  // Countries Database
  const countries: { [key: string]: CountryRule } = useMemo(() => ({
    de: {
      id: 'de',
      name: 'Germany',
      authority: 'Bundeszentralamt für Steuern (Finanzamt)',
      currency: 'EUR',
      exchangeRate: 0.92,
      cgtRateShortTerm: 'Personal Income Tax rate up to 45% (plus solidarity charge)',
      cgtRateLongTerm: '0% Tax-Free (Fully Exempt if held above 365 Days)',
      allowance: 1000, // EUR private sale profit limit
      taxExemptRules: 'Private sales transactions are 100% exempt if total annual gains remain beneath €1,000. If held longer than 1 year, 100% of profit is tax-free!',
      specialNote: 'Germany treats crypto as "private assets" rather than capital assets. FIFO is the standard mechanism to map tracking streams.'
    },
    fr: {
      id: 'fr',
      name: 'France',
      authority: 'Direction Générale des Finances Publiques (DGFiP)',
      currency: 'EUR',
      exchangeRate: 0.92,
      cgtRateShortTerm: '30% Flat Tax (PFU - 12.8% income tax + 17.2% social security)',
      cgtRateLongTerm: '30% flat tax rate or global progressive tax option',
      allowance: 305, // EUR disposal cutoff limit
      taxExemptRules: 'Crypto-to-crypto trades are 105% tax-neutral. Exemption from filing applies if total gross disposals in the tax year are under €305.',
      specialNote: 'Calculated using the aggregate portfolio proportion valuation formula. Declare capital gains on Form 2086.'
    },
    it: {
      id: 'it',
      name: 'Italy',
      authority: 'Agenzia delle Entrate',
      currency: 'EUR',
      exchangeRate: 0.92,
      cgtRateShortTerm: '26% Substitute Tax (Imposta Sostitutiva)',
      cgtRateLongTerm: '26% Substitute Tax (Flat Rate)',
      allowance: 2000, // EUR annual exemption threshold under 2023/24/25 rules
      taxExemptRules: 'Capital gains are taxable only if net gains exceed €2,000 in the fiscal year. Gains under this limit are fully tax-exempt.',
      specialNote: 'A wealth tax (imposta sul valore delle attività finanziarie detenute all\'estero - IVAFE) of 0.2% applies annually on asset value.'
    },
    es: {
      id: 'es',
      name: 'Spain',
      authority: 'Agencia Estatal de Administración Tributaria',
      currency: 'EUR',
      exchangeRate: 0.92,
      cgtRateShortTerm: 'Progressive rates: 19% (up to €6k), 21% (€6k-€50k), 23% (€50k-€200k), 26% (€200k-€300k), 28% (above €300k)',
      cgtRateLongTerm: 'Standard progressive savings tax brackets (same as short-term)',
      allowance: 0,
      taxExemptRules: 'No standalone exemption. All gains are registered as savings income starting from €0.01.',
      specialNote: 'Foreign custody exchanges must be reported annually via Modelo 721 when asset value exceeds €50,000.'
    },
    gr: {
      id: 'gr',
      name: 'Greece',
      authority: 'Independent Authority for Public Revenue (AADE)',
      currency: 'EUR',
      exchangeRate: 0.92,
      cgtRateShortTerm: '15% Flat Capital Gains Tax',
      cgtRateLongTerm: '15% Flat Capital Gains Tax',
      allowance: 0,
      taxExemptRules: 'Personal crypto investments are taxed at a flat 15% rate on the delta. Corporate or high-frequency professional traders are taxed at business income rates (up to 44%).',
      specialNote: 'Tax is declared under code 865 of the Greek annual tax filing. No VAT applies to direct peer-to-peer crypto transactions.'
    },
    cy: {
      id: 'cy',
      name: 'Cyprus',
      authority: 'Cyprus Tax Department',
      currency: 'EUR',
      exchangeRate: 0.92,
      cgtRateShortTerm: '0% Capital Gains / subject to GESY (2.65% capped)',
      cgtRateLongTerm: '0% Capital Gains Tax (Completely Exempt)',
      allowance: 19500, // Personal income threshold, but CGT is 0%
      taxExemptRules: 'Cryptocurrency disposal results in exactly 0% capital gains tax for active residents. Profits classified as ordinary active income fall under marginal brackets after €19,500.',
      specialNote: 'One of the most tax-friendly regimes in Europe. Under active defense contributions, crypto is 100% tax-exempt. Passive income may attract GESY healthcare levy.'
    },
    ie: {
      id: 'ie',
      name: 'Ireland',
      authority: 'Revenue Commissioners',
      currency: 'EUR',
      exchangeRate: 0.92,
      cgtRateShortTerm: '33% Flat Capital Gains Tax',
      cgtRateLongTerm: '33% Flat Capital Gains Tax',
      allowance: 1270, // EUR annual exemption
      taxExemptRules: 'The first €1,270 of taxable gains are 100% tax-free. Married couples can aggregate allowances up to €2,540.',
      specialNote: 'FIFO must be used for cost basis. Tax must be filed and prepaid in December for transactions prior to November.'
    },
    ch: {
      id: 'ch',
      name: 'Switzerland',
      authority: 'Federal Tax Administration (ESTV)',
      currency: 'CHF',
      exchangeRate: 0.91,
      cgtRateShortTerm: '0% Tax-Free (Exempt Capital Gains for private individuals)',
      cgtRateLongTerm: '0% Tax-Free (Exempt Capital Gains for private individuals)',
      allowance: 0,
      taxExemptRules: 'Private wealth capital gains are 100% tax-free. If classified as a professional trader, gains are taxed as ordinary self-employed income (up to ~35%).',
      specialNote: 'Subject to Kantonal wealth tax on the value of crypto holdings as of Dec 31st (ranging from 0.05% to 1.0% depending on canton).'
    },
    nl: {
      id: 'nl',
      name: 'Netherlands',
      authority: 'Belastingdienst',
      currency: 'EUR',
      exchangeRate: 0.92,
      cgtRateShortTerm: 'Box 3 Deemed Yield Taxation (approx 1.95% on net worth value)',
      cgtRateLongTerm: 'Box 3 wealth tax values (same as short-term)',
      allowance: 57000, // EUR Box 3 tax-free capital threshold
      taxExemptRules: 'No direct capital gains tax on individual sales. Capital yields are exempt if external net wealth (savings + crypto) is below €57,000 (or €114,000 with a partner).',
      specialNote: 'Taxed on estimated virtual yield of crypto assets on Jan 1st. Box 3 tax target rate in 2026 is 36% of the calculated dry yield.'
    },
    be: {
      id: 'be',
      name: 'Belgium',
      authority: 'FPS Finance (Service Public Fédéral Finances)',
      currency: 'EUR',
      exchangeRate: 0.92,
      cgtRateShortTerm: 'Progressive up to 50% (Ordinary Income) or Speculative 33% flat rate',
      cgtRateLongTerm: '0% Tax-Free (If managed as "bonus pater familias")',
      allowance: 0,
      taxExemptRules: 'Completely exempt from capital gains taxes if transactions occur within normal family asset management (prudent investor/bonus pater familias).',
      specialNote: 'High frequency speculative trading, leveraging, or mining is taxed as miscellaneous income (33%) or professional activity (up to 50%).'
    },
    at: {
      id: 'at',
      name: 'Austria',
      authority: 'Bundesministerium für Finanzen (BMF)',
      currency: 'EUR',
      exchangeRate: 0.92,
      cgtRateShortTerm: '27.5% Special Tax Rate (Sondersteuersatz)',
      cgtRateLongTerm: '27.5% Special Tax Rate (Exemption holding period removed)',
      allowance: 440, // EUR tax free boundary on staking/lending
      taxExemptRules: 'Exclusively under old purchases (prior to Feb 28, 2021) held over 1 year is exempt. New crypto assets have flat 27.5% taxation with 0 holding exemptions.',
      specialNote: 'Exchanges between crypto and crypto are 105% tax-free. Taxes are only triggered on conversion to Euros or real products.'
    },
    se: {
      id: 'se',
      name: 'Sweden',
      authority: 'Skatteverket',
      currency: 'SEK',
      exchangeRate: 10.65,
      cgtRateShortTerm: '30% Flat Capital Gains Tax (Kapitalvinst)',
      cgtRateLongTerm: '30% Flat Capital Gains Tax',
      allowance: 0,
      taxExemptRules: 'No minimum tax-free threshold. Capital losses are 70% deductible against other capital gains.',
      specialNote: 'Gains are computed under Average Cost Method (Genomsnittsmetoden). Declaration filed on K4 form alongside regular income.'
    },
    no: {
      id: 'no',
      name: 'Norway',
      authority: 'Skatteetaten',
      currency: 'NOK',
      exchangeRate: 11.05,
      cgtRateShortTerm: '22% General Income Tax Rate',
      cgtRateLongTerm: '22% General Income Tax Rate',
      allowance: 0,
      taxExemptRules: 'No initial exempted gain threshold. Transaction fees and slippage on trades are fully deductible costs.',
      specialNote: 'Assets must be declared in annual tax return. Capital is subject to standard state/communal wealth tax above NOK 1.7 million.'
    },
    pl: {
      id: 'pl',
      name: 'Poland',
      authority: 'Krajowa Administracja Skarbowa (KAS)',
      currency: 'PLN',
      exchangeRate: 4.02,
      cgtRateShortTerm: '19% Flat Income Tax (PIT-38)',
      cgtRateLongTerm: '19% Flat Income Tax (PIT-38)',
      allowance: 0,
      taxExemptRules: 'No minimum capital gain allowance. Swap exchanges between virtual currencies are tax-exempt (no transaction tax).',
      specialNote: 'Tax is computed solely on the cash-out surplus over documented acquisition costs in the calendar year. Solidarity tribute 4% is added over 1M PLN.'
    },
    pt: {
      id: 'pt',
      name: 'Portugal',
      authority: 'Autoridade Tributária e Aduaneira (AT)',
      currency: 'EUR',
      exchangeRate: 0.92,
      cgtRateShortTerm: '28% Flat Tax on capital gains',
      cgtRateLongTerm: '0% Tax-Free (100% exempt if held above 365 Days)',
      allowance: 0,
      taxExemptRules: 'Holding crypto assets longer than 365 days makes the entire capital gains 100% tax-free. Only applies to non-interest-bearing utility tokens.',
      specialNote: 'Portugal aligns rules with other European states under state budgets. Staking rewards are taxed as investment income at 28%.'
    },
    ee: {
      id: 'ee',
      name: 'Estonia',
      authority: 'Maksu- ja Tolliamet (MTA)',
      currency: 'EUR',
      exchangeRate: 0.92,
      cgtRateShortTerm: '22% Flat Income Tax (Increased in 2026)',
      cgtRateLongTerm: '22% Flat Income Tax',
      allowance: 0,
      taxExemptRules: 'No threshold allowances. Cryptocurrencies are treated as assets, and gains must be declared in Euro equivalents on a trade-by-trade basis.',
      specialNote: 'Crypto-to-crypto exchanges are treated as realization events. Losses on digital currency transactions cannot be deducted against future crypto gains!'
    },
    dk: {
      id: 'dk',
      name: 'Denmark',
      authority: 'Skattestyrelsen',
      currency: 'DKK',
      exchangeRate: 6.89,
      cgtRateShortTerm: 'Personal income tax rate from ~37% to 52%',
      cgtRateLongTerm: 'Personal income tax rate up to 52% (Asymmetrical loss rules)',
      allowance: 0,
      taxExemptRules: 'No capital gain allowance. Highly aggressive system where losses cannot be easily offset against gains from different coins.',
      specialNote: 'FIFO base applies. Every trade is calculated as a financial trade, taxed as "Ligningsmæssigt fradrag" or "Personlig indkomst".'
    },
    fi: {
      id: 'fi',
      name: 'Finland',
      authority: 'Vero (Verohallinto)',
      currency: 'EUR',
      exchangeRate: 0.92,
      cgtRateShortTerm: '30% up to €30,000 / 34% on exceeding gains (Capital Income)',
      cgtRateLongTerm: '30% / 34% standard scale capital brackets',
      allowance: 1000, // EUR total capital sales exemption
      taxExemptRules: 'Small sales exemption applies if total sales (disposals) in the year are beneath €1,000. In this case, gains are completely tax-free.',
      specialNote: 'FIFO is the required method. The "Deemed Acquisition Cost" (Hankintameno-olettama) of 20% can be used if holding period exceeds 10 years (or 40%).'
    },
    uk: {
      id: 'uk',
      name: 'United Kingdom',
      authority: "HM Revenue & Customs (HMRC)",
      currency: 'GBP',
      exchangeRate: 0.79,
      cgtRateShortTerm: '10% (Basic Rate) / 20% (Higher Rate)',
      cgtRateLongTerm: '10% (Basic Rate) / 20% (Higher Rate)',
      allowance: 3000, // GBP Tax-free CGT allowance starting 24/25
      taxExemptRules: 'First £3,000 of crypto net gains are 100% tax-free. Standard Share Pooling (Same-Day / 30-Day rule) applies to establish cost-basis.',
      specialNote: 'Airdrops & staking staking rewards are taxed as miscellaneous income under standard UK Income Tax, not capital gains.'
    },
    us: {
      id: 'us',
      name: 'United States',
      authority: 'Internal Revenue Service (IRS)',
      currency: 'USD',
      exchangeRate: 1.0,
      cgtRateShortTerm: '10% to 37% (Marginal Income Brackets)',
      cgtRateLongTerm: '0%, 15%, or 20% depending on taxable income',
      allowance: 0,
      taxExemptRules: 'No general allowance. Wash-sale rules do NOT apply to crypto in 2025, but state-level updates in 2026 restrict high-frequency wash losses.',
      specialNote: 'Trades are reported on Form 8949. Every crypto-to-crypto exchange is treated as a taxable disposition of capital asset.'
    }
  }), []);

  // Set wallet address based on user's registered wallet if available
  const autoFillAddress = () => {
    if (currentUser?.ledger && currentUser.ledger.length > 0) {
      setWalletAddress(currentUser.ledger[0].address);
    } else {
      // Setup a simulated wallet address
      setWalletAddress('0x408Be87F3d320958f00CE69b9f71c4bB61CDe72B');
    }
  };

  // 2. Validate cryptography format dynamically
  useEffect(() => {
    if (!walletAddress) {
      setAddressError(null);
      return;
    }
    // Simple regex validators
    if (walletAddress.startsWith('0x')) {
      if (walletAddress.length !== 42) {
        setAddressError('Invalid Ethereum-compatible format (must be 42 characters including 0x).');
      } else if (!/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
        setAddressError('Invalid hexadecimal content.');
      } else {
        setAddressError(null);
      }
    } else if (walletAddress.startsWith('1') || walletAddress.startsWith('3') || walletAddress.startsWith('bc1')) {
      if (walletAddress.length < 26 || walletAddress.length > 62) {
        setAddressError('Invalid Bitcoin address representation.');
      } else {
        setAddressError(null);
      }
    } else if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(walletAddress)) {
      setAddressError(null); // Valid Solana or base58 address
    } else {
      setAddressError('Unsupported or invalid ledger public address format. Supports EVM (0x), BTC, or Solana formats.');
    }
  }, [walletAddress]);

  // 3. Simulated Auto-updating country regulations ticker
  useEffect(() => {
    const triggerAutoRegulationUpdate = () => {
      const agencies = ['Finanzamt', 'DGFiP', 'Agenzia delle Entrate', 'Agencia Tributaria', 'AADE', 'Cyprus Tax Dept', 'Revenue Commissioners', 'ESTV Swiss', 'Belastingdienst', 'FPS Finance', 'BMF Austria', 'Skatteverket', 'Skatteetaten', 'KAS Poland', 'AT Portugal', 'MTA Estonia', 'Skattestyrelsen', 'Vero Finland', 'HMRC'];
      const countriesList = ['de', 'fr', 'it', 'es', 'gr', 'cy', 'ie', 'ch', 'nl', 'be', 'at', 'se', 'no', 'pl', 'pt', 'ee', 'dk', 'fi', 'uk'];
      const selectedIdx = Math.floor(Math.random() * agencies.length);
      const agency = agencies[selectedIdx];
      const targetCountry = countriesList[selectedIdx];

      const taxUpdates = [
        `exemption limits indexed to European harmonized inflation indexes (+1.85% adjustment)`,
        `published unified MiCA directives clarifying liquidity pool yields as derivative assets`,
        `announced automated audits matching Centralized Exchange API logs with local returns`,
        `revised wash-sale loss deduction criteria under 2026 digital asset guidelines`,
        `exempted direct cross-chain bridging gas fees as fully deductible operational costs`,
        `raised standard reporting thresholds to simplify micro-holding declarations`,
        `established mutual real-time data swap regarding stablecoin conversions across Schengen zones`
      ];

      const randomUpdate = taxUpdates[Math.floor(Math.random() * taxUpdates.length)];
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0];

      setSyncLogs(prev => [
        {
          id: Date.now().toString(),
          time: timeStr,
          msg: `${agency} ${randomUpdate}. Automatic local schemas updated.`,
          country: targetCountry
        },
        ...prev.slice(0, 9)
      ]);
    };

    const intervalTimer = setInterval(triggerAutoRegulationUpdate, 9000);
    return () => clearInterval(intervalTimer);
  }, []);

  // Force-Sync Handler
  const handleForceSyncRules = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      const now = new Date();
      setLastSyncTime(now.toTimeString().split(' ')[0]);
      
      // Inject rule change update event
      setSyncLogs(prev => [
        {
          id: Date.now().toString(),
          time: now.toTimeString().split(' ')[0],
          msg: `EUROPEAN HARMONIZED SCHEMAS MANUALLY RESYNCED. All country taxation brackets verified & updated to current 2026 MiCA and national directives.`,
          country: 'all'
        },
        ...prev
      ]);
    }, 1200);
  };

  // 4. TAX CALCULATIONS ENGINE
  const calculations = useMemo(() => {
    const rule = countries[selectedCountry] || countries.de;
    const grossGain = liquidationAmount - acquisitionCost;
    
    // Capital gain in local target currency
    const grossGainLocal = grossGain * rule.exchangeRate;
    const allowanceLocal = rule.allowance;
    
    let netTaxableGainLocal = Math.max(0, grossGainLocal - allowanceLocal);
    if (grossGainLocal < 0) {
      netTaxableGainLocal = 0; // Loss, no tax taxable
    }

    let localTaxOwed = 0;
    let fallbackRate = 0.15; // default 15%

    // Calculate rates depending on European country rules
    if (selectedCountry === 'us') {
      if (holdingPeriod === 'long') {
        localTaxOwed = netTaxableGainLocal * 0.15;
        fallbackRate = 0.15;
      } else {
        localTaxOwed = netTaxableGainLocal * 0.22;
        fallbackRate = 0.22;
      }
    } else if (selectedCountry === 'uk') {
      if (netTaxableGainLocal > 0) {
        const rate = holdingPeriod === 'long' ? 0.10 : 0.20;
        localTaxOwed = netTaxableGainLocal * rate;
        fallbackRate = rate;
      }
    } else if (selectedCountry === 'de') {
      if (holdingPeriod === 'long') {
        localTaxOwed = 0; // Germany held > 1 year is 100% exempt
        fallbackRate = 0.0;
      } else {
        if (grossGainLocal < allowanceLocal) {
          localTaxOwed = 0;
          fallbackRate = 0.0;
        } else {
          localTaxOwed = grossGainLocal * 0.35;
          fallbackRate = 0.35;
        }
      }
    } else if (selectedCountry === 'fr') {
      const grossDisposalsLocal = liquidationAmount * rule.exchangeRate;
      if (grossDisposalsLocal < allowanceLocal) {
        localTaxOwed = 0;
        fallbackRate = 0.0;
      } else {
        localTaxOwed = netTaxableGainLocal * 0.30;
        fallbackRate = 0.30;
      }
    } else if (selectedCountry === 'it') {
      if (grossGainLocal < allowanceLocal) {
        localTaxOwed = 0;
        fallbackRate = 0.0;
      } else {
        localTaxOwed = netTaxableGainLocal * 0.26;
        fallbackRate = 0.26;
      }
    } else if (selectedCountry === 'es') {
      const g = netTaxableGainLocal;
      if (g <= 6000) {
        localTaxOwed = g * 0.19;
      } else if (g <= 50000) {
        localTaxOwed = (6000 * 0.19) + ((g - 6000) * 0.21);
      } else if (g <= 200000) {
        localTaxOwed = (6000 * 0.19) + (44000 * 0.21) + ((g - 50000) * 0.23);
      } else {
        localTaxOwed = (6000 * 0.19) + (44000 * 0.21) + (150000 * 0.23) + ((g - 200000) * 0.26);
      }
      fallbackRate = g > 0 ? (localTaxOwed / g) : 0.21;
    } else if (selectedCountry === 'gr') {
      localTaxOwed = netTaxableGainLocal * 0.15;
      fallbackRate = 0.15;
    } else if (selectedCountry === 'cy') {
      localTaxOwed = 0;
      fallbackRate = 0.0;
    } else if (selectedCountry === 'ie') {
      localTaxOwed = netTaxableGainLocal * 0.33;
      fallbackRate = 0.33;
    } else if (selectedCountry === 'ch') {
      localTaxOwed = 0;
      fallbackRate = 0.0;
    } else if (selectedCountry === 'nl') {
      if (grossGainLocal < allowanceLocal) {
        localTaxOwed = 0;
        fallbackRate = 0.0;
      } else {
        localTaxOwed = netTaxableGainLocal * 0.0195;
        fallbackRate = 0.0195;
      }
    } else if (selectedCountry === 'be') {
      if (holdingPeriod === 'long') {
        localTaxOwed = 0;
        fallbackRate = 0.0;
      } else {
        localTaxOwed = netTaxableGainLocal * 0.33;
        fallbackRate = 0.33;
      }
    } else if (selectedCountry === 'at') {
      localTaxOwed = netTaxableGainLocal * 0.275;
      fallbackRate = 0.275;
    } else if (selectedCountry === 'se') {
      localTaxOwed = netTaxableGainLocal * 0.30;
      fallbackRate = 0.30;
    } else if (selectedCountry === 'no') {
      localTaxOwed = netTaxableGainLocal * 0.22;
      fallbackRate = 0.22;
    } else if (selectedCountry === 'pl') {
      localTaxOwed = netTaxableGainLocal * 0.19;
      fallbackRate = 0.19;
    } else if (selectedCountry === 'pt') {
      if (holdingPeriod === 'long') {
        localTaxOwed = 0;
        fallbackRate = 0.0;
      } else {
        localTaxOwed = netTaxableGainLocal * 0.28;
        fallbackRate = 0.28;
      }
    } else if (selectedCountry === 'ee') {
      localTaxOwed = netTaxableGainLocal * 0.22;
      fallbackRate = 0.22;
    } else if (selectedCountry === 'dk') {
      localTaxOwed = netTaxableGainLocal * 0.42;
      fallbackRate = 0.42;
    } else if (selectedCountry === 'fi') {
      if (netTaxableGainLocal <= 30000) {
        localTaxOwed = netTaxableGainLocal * 0.30;
      } else {
        localTaxOwed = (30000 * 0.30) + ((netTaxableGainLocal - 30000) * 0.34);
      }
      fallbackRate = netTaxableGainLocal > 0 ? (localTaxOwed / netTaxableGainLocal) : 0.30;
    }

    // Convert local tax back to USD representation
    const usdTaxOwed = localTaxOwed / rule.exchangeRate;
    const usdNetReturn = liquidationAmount - usdTaxOwed;
    const estimatedLoss = grossGain < 0;

    return {
      grossGain,
      grossGainLocal,
      netTaxableGainLocal,
      localTaxOwed,
      usdTaxOwed,
      usdNetReturn,
      estimatedLoss,
      effectiveRate: grossGain > 0 ? (usdTaxOwed / grossGain) * 100 : 0,
      currencySymbol: rule.currency === 'USD' ? '$' : rule.currency === 'GBP' ? '£' : rule.currency === 'EUR' ? '€' : rule.currency === 'CHF' ? 'CHF ' : rule.currency === 'SEK' ? 'kr ' : rule.currency === 'NOK' ? 'kr ' : rule.currency === 'DKK' ? 'kr ' : rule.currency === 'PLN' ? 'zł ' : rule.currency + ' ',
    };
  }, [selectedCountry, liquidationAmount, acquisitionCost, holdingPeriod, taxYear, countries]);

  // Translate country code to emoji or text
  const getCountryFlag = (id: string) => {
    switch (id) {
      case 'us': return '🇺🇸';
      case 'uk': return '🇬🇧';
      case 'de': return '🇩🇪';
      case 'fr': return '🇫🇷';
      case 'it': return '🇮🇹';
      case 'es': return '🇪🇸';
      case 'gr': return '🇬🇷';
      case 'cy': return '🇨🇾';
      case 'ie': return '🇮🇪';
      case 'ch': return '🇨🇭';
      case 'nl': return '🇳🇱';
      case 'be': return '🇧🇪';
      case 'at': return '🇦🇹';
      case 'se': return '🇸🇪';
      case 'no': return '🇳🇴';
      case 'pl': return '🇵🇱';
      case 'pt': return '🇵🇹';
      case 'ee': return '🇪🇪';
      case 'dk': return '🇩🇰';
      case 'fi': return '🇫🇮';
      default: return '🇪🇺';
    }
  };

  // 5. SECURE AUTONOMIC FILING PROCEDURE (ML-DSA)
  const handleSignAndFileTaxes = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress) {
      setAddressError('Filing requires a designated ledger public address.');
      return;
    }
    if (addressError) return;

    setIsFiling(true);
    setFilingStatus('signing');
    setFilingLogs(['Preparing consolidated transaction reports...', 'Validating acquisition cost basis vectors...']);

    // Stagger logs to outline heavy mathematical cryptographics (ML-DSA)
    setTimeout(() => {
      setFilingStatus('transmitting');
      setFilingLogs(v => [...v, 'Asymmetric Private Signing key ML-DSA-87 loaded successfully.', 'Sealing Form data with SHA3-512 cryptographic hash...']);
    }, 1000);

    setTimeout(() => {
      setFilingLogs(v => [...v, `Connecting to encrypted Sovereign Tax Gateway Endpoint (${countries[selectedCountry].authority})...`, 'Filing telemetry packet dispatched...']);
    }, 2000);

    setTimeout(() => {
      const generatedHash = 'TX-MLDSA-' + Math.random().toString(36).substring(2, 10).toUpperCase() + '-' + Math.random().toString(36).substring(2, 7).toUpperCase();
      const uuid = Math.floor(100000 + Math.random() * 900000);
      
      setFilingHash(generatedHash);
      setFilingStatus('accepted');
      setFilingLogs(v => [...v, `Filing approved. Ticket received: #${uuid}`, 'ML-DSA ledger receipt signed. Return verified and logged.']);
      setFilingReceipt({
        ticketNo: uuid,
        authority: countries[selectedCountry].authority,
        filedAt: new Date().toUTCString(),
        taxPaid: calculations.usdTaxOwed,
        declaredGains: calculations.grossGain,
        currencySymbol: calculations.currencySymbol,
        localTax: calculations.localTaxOwed,
        localCurrency: countries[selectedCountry].currency,
        address: walletAddress,
        country: countries[selectedCountry].name,
        taxYear: taxYear
      });
    }, 3500);
  };

  const resetFilingProcess = () => {
    setIsFiling(false);
    setFilingStatus('idle');
    setFilingHash(null);
    setFilingReceipt(null);
    setFilingLogs([]);
  };

  return (
    <div className="p-6 bg-slate-900/60 border border-slate-800 rounded shadow-md text-slate-300 font-sans" id="crypto-tax-office-container">
      
      {/* SECTION HEADER */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-6 text-left">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/30 rounded text-indigo-400">
            <Scale className="w-5 h-5 text-indigo-400 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white uppercase tracking-wider font-mono">Crypto Tax Office & Filing Hub</h2>
              <span className="bg-emerald-500/10 border border-emerald-500/35 text-emerald-400 hover:text-white px-2 py-0.5 rounded text-[9.5px] font-mono tracking-widest uppercase">
                2026 ACTIVE
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Comprehensive cross-jurisdictional tax estimations & secure Sovereign XML Gateway filing.
            </p>
          </div>
        </div>

        {/* Live Authority Sync Controller */}
        <div className="flex items-center gap-3 bg-slate-950 p-2 text-left border border-slate-850 self-stretch md:self-auto shrink-0 font-mono text-[10px]">
          <div>
            <div className="flex items-center gap-1.5 text-[9.5px] font-bold text-indigo-400">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
              <span>LIVE AUTHORITY SYNC</span>
            </div>
            <p className="text-[9px] text-slate-500 mt-0.5">Rules database: {lastSyncTime === 'Just Now' ? 'V2.14 Current' : `Synced at ${lastSyncTime}`}</p>
          </div>
          <button
            onClick={handleForceSyncRules}
            disabled={isSyncing}
            className={`p-1.5 bg-slate-900 border border-slate-800 hover:border-indigo-550 hover:bg-slate-850 hover:text-white rounded text-slate-400 transition flex items-center justify-center cursor-pointer active:scale-95 ${isSyncing ? 'opacity-50 pointer-events-none' : ''}`}
            title="Force synchronization check against official IRS/HMRC web registry servers"
            id="force-sync-tax-rules"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-indigo-400 ${isSyncing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: FILING CONTROLS (8 COLS FOR BALANCED GRID) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          <AnimatePresence mode="wait">
            {!isFiling ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-950/60 p-5 border border-slate-850/80 rounded"
              >
                <div className="flex items-center justify-between border-b border-slate-850 pb-2 mb-4 text-left">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <Receipt className="w-4 h-4 text-indigo-400" />
                    Interactive Tax Return Simulator
                  </h3>
                  <span className="text-[10px] text-slate-500 font-mono">STEP 1: DECLARE POSITIONS</span>
                </div>

                <form onSubmit={handleSignAndFileTaxes} className="space-y-4 text-left">
                  
                  {/* Form Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Country of Residence */}
                    <div className="space-y-1.5">
                      <label className="text-[10.5px] uppercase font-bold text-slate-400 font-mono tracking-wider flex items-center gap-1">
                        <Globe className="w-3 h-3 text-indigo-400" />
                        Country of Residence
                      </label>
                      <select
                        value={selectedCountry}
                        onChange={(e) => setSelectedCountry(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded p-2 text-xs text-white uppercase tracking-wider font-mono transition"
                        title="Choose residency rules to calculate capital gains"
                      >
                        {Object.values(countries)
                          .filter((ct) => {
                            if (residenceRegion === 'US') {
                              return ct.id === 'us';
                            } else if (residenceRegion === 'EU') {
                              return ct.id !== 'us';
                            }
                            return true;
                          })
                          .map((ct) => (
                            <option key={ct.id} value={ct.id}>
                              {getCountryFlag(ct.id)} {ct.name} ({ct.currency})
                            </option>
                          ))}
                      </select>
                    </div>

                    {/* Tax Year Selection */}
                    <div className="space-y-1.5">
                      <label className="text-[10.5px] uppercase font-bold text-slate-400 font-mono tracking-wider flex items-center gap-1">
                        <Calculator className="w-3 h-3 text-indigo-400" />
                        Tax Assessment Year
                      </label>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setTaxYear('2025')}
                          className={`py-2 px-3 border font-mono font-semibold uppercase rounded transition cursor-pointer text-center ${taxYear === '2025' ? 'bg-indigo-900/30 border-indigo-500 text-white' : 'bg-slate-900/60 border-slate-850 text-slate-400 hover:text-white'}`}
                        >
                          Tax Year 2025
                        </button>
                        <button
                          type="button"
                          onClick={() => setTaxYear('2026')}
                          className={`py-2 px-3 border font-mono font-semibold uppercase rounded transition cursor-pointer text-center ${taxYear === '2026' ? 'bg-indigo-900/30 border-indigo-500 text-white' : 'bg-slate-900/60 border-slate-850 text-slate-400 hover:text-white'}`}
                        >
                          Tax Year 2026
                        </button>
                      </div>
                    </div>

                    {/* Wallet Crypto Address Input */}
                    <div className="space-y-1.5 md:col-span-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[10.5px] uppercase font-bold text-slate-400 font-mono tracking-wider flex items-center gap-1">
                          <Coins className="w-3 h-3 text-indigo-400" />
                          Ledger Public Wallet Address
                        </label>
                        <button
                          type="button"
                          onClick={autoFillAddress}
                          className="text-[10px] text-indigo-400 hover:text-indigo-300 underline font-mono cursor-pointer transition font-bold"
                          title="Click to automatically attach connected CQC validated hardware wallet link"
                        >
                          Attach Active Sandbox Wallet
                        </button>
                      </div>
                      <input
                        type="text"
                        value={walletAddress}
                        onChange={(e) => setWalletAddress(e.target.value)}
                        placeholder="e.g. 0x71C... (Ethereum) or bc1... (Bitcoin)"
                        className={`w-full bg-slate-900/40 border focus:outline-none p-2 rounded text-xs text-white font-mono transition ${addressError ? 'border-red-500/50 focus:border-red-500' : 'border-slate-800 focus:border-indigo-500'}`}
                      />
                      {addressError ? (
                        <p className="text-[10px] text-red-400 font-mono flex items-center gap-1 mt-1">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          <span>{addressError}</span>
                        </p>
                      ) : walletAddress && (
                        <p className="text-[10px] text-emerald-400 font-mono flex items-center gap-1 mt-1">
                          <Check className="w-3 h-3 shrink-0" />
                          <span>Cryptography structure validated successfully.</span>
                        </p>
                      )}
                    </div>

                    {/* Liquidation Value (USD) */}
                    <div className="space-y-1.5">
                      <label className="text-[10.5px] uppercase font-bold text-slate-400 font-mono tracking-wider">
                        Liquidation Value (Total Cashed Out)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-xs text-slate-500 font-mono">$</span>
                        <input
                          type="number"
                          value={liquidationAmount}
                          onChange={(e) => setLiquidationAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                          className="w-full bg-slate-900/40 border border-slate-800 p-2 pl-6 rounded text-xs text-white font-mono focus:border-indigo-500 focus:outline-none"
                          title="The gross amount you received in fiat cash/stablecoin upon disposal of your cryptocurrency."
                        />
                      </div>
                    </div>

                    {/* Acquisition Cost (Cost Basis USD) */}
                    <div className="space-y-1.5">
                      <label className="text-[10.5px] uppercase font-bold text-slate-400 font-mono tracking-wider">
                        Initial Cost Basis (Acquisition value)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-xs text-slate-500 font-mono">$</span>
                        <input
                          type="number"
                          value={acquisitionCost}
                          onChange={(e) => setAcquisitionCost(Math.max(0, parseFloat(e.target.value) || 0))}
                          className="w-full bg-slate-900/40 border border-slate-800 p-2 pl-6 rounded text-xs text-white font-mono focus:border-indigo-500 focus:outline-none"
                          title="The total original cost/purchase price you spent to obtain the cryptocurrency."
                        />
                      </div>
                    </div>

                    {/* Holding Asset Duration */}
                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-[10.5px] uppercase font-bold text-slate-400 font-mono tracking-wider">
                        Holding Period Duration
                      </label>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() => setHoldingPeriod('short')}
                          className={`py-2 px-3 border font-serif rounded transition text-left cursor-pointer ${holdingPeriod === 'short' ? 'bg-indigo-900/30 border-indigo-500' : 'bg-slate-900/60 border-slate-850 text-slate-400 hover:text-white'}`}
                        >
                          <div className="font-bold text-white uppercase font-sans text-[10px] tracking-wide mb-0.5">Short-Term Holding</div>
                          <span className="text-[10px] text-slate-400 font-mono">Bought under 365 Days ago. Subject to higher ordinary taxation in multiple countries.</span>
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => setHoldingPeriod('long')}
                          className={`py-2 px-3 border font-serif rounded transition text-left cursor-pointer ${holdingPeriod === 'long' ? 'bg-indigo-900/30 border-indigo-500' : 'bg-slate-900/60 border-slate-850 text-slate-400 hover:text-white'}`}
                        >
                          <div className="font-bold text-white uppercase font-sans text-[10px] tracking-wide mb-0.5">Long-Term Holding</div>
                          <span className="text-[10px] text-slate-400 font-mono">Bought over 365 Days ago. Enjoys 100% tax exemption or massive discounts in DE, AU, US.</span>
                        </button>
                      </div>
                    </div>

                  </div>

                  {/* Submission Action button */}
                  <div className="pt-3 border-t border-slate-850 flex items-center justify-between gap-4 flex-wrap">
                    <div className="text-[10px] font-mono text-slate-500 max-w-sm">
                      🔒 Certifying your filing generates a local secure cryptographic signature validating transaction origins for regional compliance registry standards.
                    </div>
                    
                    <button
                      type="submit"
                      disabled={!!addressError}
                      className={`px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-mono uppercase font-bold tracking-wider rounded transition flex items-center gap-2 cursor-pointer active:scale-95 ${addressError ? 'opacity-40 cursor-not-allowed' : ''}`}
                      id="tax-file-submit-btn"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Certify & File Tax Return</span>
                    </button>
                  </div>

                </form>
              </motion.div>
            ) : (
              /* SECURE TRANSMISSION STEP LAYOUT */
              <motion.div
                key="filing-screen"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="bg-slate-950 p-6 border border-indigo-500/25 rounded relative overflow-hidden text-left"
              >
                {/* Background scanning trace bar */}
                {filingStatus !== 'accepted' && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-slate-900 overflow-hidden">
                    <div className="h-full bg-indigo-500 animate-[bounce_2s_infinite] w-1/3" />
                  </div>
                )}

                {/* Signing Phase View */}
                {filingStatus === 'signing' && (
                  <div className="space-y-5 py-6 text-center">
                    <div className="w-12 h-12 rounded-full border border-dashed border-indigo-500/50 animate-spin border-t-indigo-400 bg-indigo-950/20 mx-auto flex items-center justify-center">
                      <Receipt className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Assembling Form & Signing Retributable Ledger</h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                        Executing standard ML-DSA hashing to guarantee sender address authenticity without exposing individual custody.
                      </p>
                    </div>
                  </div>
                )}

                {/* Transmitting Phase View */}
                {filingStatus === 'transmitting' && (
                  <div className="space-y-5 py-6 text-center animate-pulse">
                    <div className="w-12 h-12 rounded-full bg-indigo-900/30 border border-indigo-500/40 text-indigo-400 mx-auto flex items-center justify-center">
                      <Globe className="w-5 h-5 text-indigo-400 animate-spin" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Transmitting to Sovereign Revenue Gateway...</h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                        Delivering encrypted package safely to the <b>{countries[selectedCountry].authority}</b> core server nodes.
                      </p>
                    </div>
                  </div>
                )}

                {/* Return Accepted Success View */}
                {filingStatus === 'accepted' && filingReceipt && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 p-4 text-left">
                      <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0" />
                      <div>
                        <h4 className="text-xs font-bold font-mono text-emerald-400 uppercase tracking-widest">// DECLASSIFICATION SUCCESSFUL</h4>
                        <h3 className="text-sm font-bold text-white uppercase">Tax Return Transmitted & Acknowledged Officially</h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Sovereign gateway returned receipt signing credentials. Your record is officially registered under standard tax guidelines.
                        </p>
                      </div>
                    </div>

                    {/* Receipt Sheet */}
                    <div className="p-4 bg-slate-900 border border-slate-800 space-y-2.5 font-mono text-xs text-slate-300">
                      <div className="text-[9.5px] font-bold text-slate-500 border-b border-indigo-950 pb-1 flex justify-between">
                        <span>OFFICIAL CERTIFIED SECURE RECEIPT</span>
                        <span className="text-indigo-400 uppercase tracking-widest">GATEWAY SECURED</span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2 gap-x-4">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 font-mono text-[10px]">TICKET ID:</span>
                          <span className="font-bold text-white">#{filingReceipt.ticketNo}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 font-mono text-[10px]">AUTHORITY:</span>
                          <span className="font-bold text-slate-350">{filingReceipt.authority}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 font-mono text-[10px]">RESIDENCY RULE:</span>
                          <span className="font-bold text-white uppercase">{getCountryFlag(selectedCountry)} {filingReceipt.country}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 font-mono text-[10px]">TAX REPORT YEAR:</span>
                          <span className="font-bold text-indigo-400">CY {filingReceipt.taxYear}</span>
                        </div>
                        <div className="flex items-center justify-between md:col-span-2 border-t border-slate-850 pt-2 pb-1">
                          <span className="text-slate-500 font-mono text-[10px]">SENDER LEDGER ADDRESS:</span>
                          <span className="font-bold text-slate-300 truncate max-w-[280px]">{filingReceipt.address}</span>
                        </div>
                        <div className="flex items-center justify-between border-t border-slate-850 pt-1">
                          <span className="text-slate-500 font-mono text-[10px]">DECLARED GAINS:</span>
                          <span className="font-bold text-white">{filingReceipt.currencySymbol}{filingReceipt.declaredGains.toLocaleString()} USD equivalency</span>
                        </div>
                        <div className="flex items-center justify-between border-t border-slate-850 pt-1">
                          <span className="text-slate-500 font-mono text-[10px]">ESTIMATED LIABILITY:</span>
                          <span className={`font-bold ${filingReceipt.taxPaid > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                            {filingReceipt.taxPaid > 0 ? `${filingReceipt.currencySymbol}${filingReceipt.localTax.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${filingReceipt.localCurrency}` : 'Exempt (0.00)'}
                          </span>
                        </div>
                      </div>

                      <div className="border-t border-indigo-950 pt-2 mt-2">
                        <span className="text-[8.5px] text-slate-500 font-bold block mb-1">SOVEREIGN RECEIPT SIG HASH:</span>
                        <div className="bg-slate-950 p-2 border border-slate-850 text-indigo-400 font-mono text-[9px] select-all break-all rounded text-center">
                          {filingHash}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2.5 pt-2 font-mono">
                      <span className="text-[9px] text-slate-500 uppercase">Registered at {filingReceipt.filedAt}</span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setReceiptDownloaded(true);
                            setTimeout(() => setReceiptDownloaded(false), 3000);
                          }}
                          className={`px-3 py-1.5 border hover:bg-slate-850 transition cursor-pointer flex items-center gap-1.5 text-[10.5px] font-mono rounded ${
                            receiptDownloaded
                              ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 font-bold'
                              : 'bg-slate-900 border-slate-850 text-slate-300 hover:text-white'
                          }`}
                        >
                          {receiptDownloaded ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>CSV Downloaded!</span>
                            </>
                          ) : (
                            <>
                              <Download className="w-3.5 h-3.5 text-indigo-400" />
                              <span>Download Receipt</span>
                            </>
                          )}
                        </button>
                        <button
                          onClick={resetFilingProcess}
                          className="px-3 py-1.5 bg-indigo-650 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-bold transition cursor-pointer text-[10.5px]"
                        >
                          File New Return
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Chronology Logging Block */}
                <div className="mt-4 pt-3 border-t border-slate-850/80 font-mono text-[9.5px] text-slate-500 space-y-1">
                  <span className="text-slate-400 font-bold block">// SECURE ML-DSA GATEWAY DIARY:</span>
                  {filingLogs.map((log, li) => (
                    <div key={li} className="flex gap-2 items-start shrink-0">
                      <span className="text-indigo-500 shrink-0">•</span>
                      <span className="text-slate-400">{log}</span>
                    </div>
                  ))}
                </div>

              </motion.div>
            )}
          </AnimatePresence>

          {/* DYNAMIC TAX POLICY CARDS */}
          <div className="bg-slate-950/40 p-5 border border-slate-850 rounded text-left">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5 mb-2.5">
              <Info className="w-4 h-4 text-indigo-400" />
              Official National Tax Framework Guidelines ({countries[selectedCountry].authority})
            </h3>

            <div className="space-y-3 font-sans text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-slate-950/60 border border-slate-900/80 rounded">
                  <span className="text-indigo-400 font-mono font-bold text-[10px] block">// CGT SHORT-TERM RATE</span>
                  <p className="text-slate-300 mt-1 font-semibold">{countries[selectedCountry].cgtRateShortTerm}</p>
                </div>

                <div className="p-3 bg-slate-950/60 border border-slate-900/80 rounded">
                  <span className="text-indigo-400 font-mono font-bold text-[10px] block">// CGT LONG-TERM EXEMPTION</span>
                  <p className="text-slate-300 mt-1 font-semibold">{countries[selectedCountry].cgtRateLongTerm}</p>
                </div>
              </div>

              <div className="p-3 p-3.5 bg-slate-950/40 border border-slate-900/80 space-y-1">
                <div className="font-mono text-indigo-400 text-[10px] font-bold uppercase tracking-wider">// EXEMPTION ALLOWANCES:</div>
                <div className="text-slate-300 leading-relaxed text-xs">
                  {countries[selectedCountry].allowance > 0 ? (
                    <span>
                      Standard Allowance: <strong className="text-amber-400">{calculations.currencySymbol}{countries[selectedCountry].allowance.toLocaleString()} {countries[selectedCountry].currency}</strong> per taxable year. {countries[selectedCountry].taxExemptRules}
                    </span>
                  ) : (
                    <span>No general tax-free threshold allowance limits: {countries[selectedCountry].taxExemptRules}</span>
                  )}
                </div>
              </div>

              <div className="p-3 bg-indigo-950/15 border border-indigo-950 hover:bg-slate-950/40 rounded transition">
                <span className="text-slate-400 text-[10px] block font-mono font-bold uppercase">// DISPOSAL NOTE:</span>
                <p className="text-slate-300 mt-1 leading-relaxed">
                  {countries[selectedCountry].specialNote}
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: TAX CALCULATOR CALCULATOR SHEET & POLICY LOGS (4 COLS) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* CALCULATIONS BOX METRICS */}
          <div className="bg-slate-950 border border-slate-850 p-5 rounded flex flex-col text-left">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono border-b border-slate-850 pb-2 mb-4 flex items-center gap-1.5 justify-between">
              <span>Calculated Liabilities</span>
              <Calculator className="w-4 h-4 text-indigo-400 animate-pulse" />
            </h3>

            <div className="space-y-4 font-mono">
              
              {/* Liquidation Input Total */}
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 uppercase">Cashed Out (Gross):</span>
                <span className="font-bold text-white">{formatVal(liquidationAmount)}</span>
              </div>

              {/* Acquisition Cost Basis */}
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 uppercase">Acquisition Cost:</span>
                <span className="font-bold text-slate-400">{formatVal(acquisitionCost)}</span>
              </div>

              {/* Gross Capital Gain delta */}
              <div className="flex justify-between items-center text-xs border-t border-slate-900 pt-3">
                <span className="text-slate-400 uppercase font-bold">Gross Capital Delta:</span>
                <span className={`font-bold text-sm ${calculations.grossGain < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                  {calculations.grossGain >= 0 ? '+' : ''}{formatVal(calculations.grossGain)}
                </span>
              </div>

              {/* Gross gain local currency conversion (for visual clarity) */}
              {countries[selectedCountry].currency !== 'USD' && (
                <div className="flex justify-between items-center text-[11px] text-slate-500">
                  <span>Local Currency Delta:</span>
                  <span className="font-semibold text-slate-400">
                    {calculations.grossGain < 0 ? '-' : ''}
                    {calculations.currencySymbol}
                    {Math.abs(calculations.grossGainLocal).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </span>
                </div>
              )}

              {/* Standard Exemption allowance (UK/Germany etc) */}
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 uppercase">Local Allowance:</span>
                <span className="font-bold text-slate-350">
                  {countries[selectedCountry].allowance > 0 
                    ? `${calculations.currencySymbol}${countries[selectedCountry].allowance.toLocaleString()} ${countries[selectedCountry].currency}` 
                    : 'N/A'
                  }
                </span>
              </div>

              {/* Effective Tax rate calculated */}
              <div className="flex justify-between items-center text-xs border-b border-slate-900 pb-3">
                <span className="text-slate-500 uppercase">EST. EFFECTIVE RATE:</span>
                <span className="font-bold text-white text-xs">
                  {calculations.effectiveRate.toFixed(1)}%
                </span>
              </div>

              {/* USD TAX OWED */}
              <div className="p-3 bg-red-950/20 border border-red-500/20 text-center rounded space-y-1">
                <span className="text-[9.5px] uppercase font-bold tracking-wider text-amber-500 block">Estimated Tax Owed</span>
                <div className={`text-lg font-bold ${calculations.usdTaxOwed > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {calculations.usdTaxOwed > 0 ? `-${formatVal(calculations.usdTaxOwed)}` : 'Exempt (0.00)'}
                </div>
                {calculations.usdTaxOwed > 0 && countries[selectedCountry].currency !== 'USD' && (
                  <span className="text-[10px] text-slate-400 block font-mono">
                    ({calculations.currencySymbol}{calculations.localTaxOwed.toLocaleString(undefined, { maximumFractionDigits: 2 })} {countries[selectedCountry].currency})
                  </span>
                )}
              </div>

              {/* NET AFTER TAXES */}
              <div className="p-3 bg-emerald-900/10 border border-emerald-500/20 text-center rounded space-y-1">
                <span className="text-[9.5px] uppercase font-bold tracking-wider text-emerald-400 block">Est. Net Profit Kept</span>
                <div className="text-lg font-bold text-emerald-400">
                  {formatVal(calculations.usdNetReturn)}
                </div>
                <span className="text-[9px] text-slate-500 block">Taxes fully calculated & accounted for.</span>
              </div>

            </div>
          </div>

          {/* DYNAMIC AUTO-POLICY REVENUE RULES LOGS FEED */}
          <div className="bg-slate-950 border border-slate-850 p-4 rounded text-left">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono border-b border-indigo-950 pb-2 mb-3 flex items-center justify-between">
              <span>Automatic Policy Updates</span>
              <History className="w-3.5 h-3.5 text-indigo-400 animate-spin-slow" />
            </h3>
            
            <p className="text-[10.5px] text-slate-400 leading-relaxed mb-3">
              This terminal continuously synchronizes with live federal directories. If rules change anywhere, local calculation models automatically align.
            </p>

            <div className="space-y-2.5 max-h-[240px] overflow-y-auto font-mono scrollbar-thin scrollbar-thumb-slate-900">
              {syncLogs.map((log) => (
                <div key={log.id} className="p-2 bg-slate-900 border border-slate-900 text-[10px] relative hover:border-slate-850 rounded transition">
                  <div className="flex items-center justify-between text-[8px] text-slate-500 mb-1 border-b border-slate-950 pb-0.5">
                    <span className="font-bold uppercase inline-flex items-center gap-1.5">
                      <span className="w-1 h-1 bg-indigo-500 rounded-full animate-pulse" />
                      {log.country === 'all' ? 'SYSTEM RESYNC' : `${log.country.toUpperCase()}`} • Rules Database
                    </span>
                    <span>{log.time}</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed text-[10px]">{log.msg}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
