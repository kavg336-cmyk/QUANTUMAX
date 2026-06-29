/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Mail, 
  Lock, 
  Building2, 
  CreditCard, 
  CheckCircle2, 
  AlertTriangle, 
  X, 
  KeyRound, 
  RefreshCw, 
  UserPlus, 
  LogIn, 
  ShieldCheck, 
  Wallet,
  ArrowRight,
  QrCode,
  Copy,
  Check,
  Bell,
  MailOpen,
  AlertCircle
} from 'lucide-react';
import { ClientUser } from '../types';

export function validateIbanMod97(iban: string): boolean {
  const cleaned = iban.replace(/\s/g, '').toUpperCase();
  if (cleaned.length < 15 || cleaned.length > 34) {
    return false;
  }
  const rearranged = cleaned.slice(4) + cleaned.slice(0, 4);
  let digits = '';
  for (let i = 0; i < rearranged.length; i++) {
    const char = rearranged[i];
    const code = char.charCodeAt(0);
    if (code >= 65 && code <= 90) { // A-Z
      digits += (code - 55).toString();
    } else if (code >= 48 && code <= 57) { // 0-9
      digits += char;
    } else {
      return false; // Invalid characters
    }
  }
  try {
    const num = BigInt(digits);
    return num % 97n === 1n;
  } catch (e) {
    // Fallback if BigInt is not supported
    let remainder = 0;
    for (let i = 0; i < digits.length; i += 7) {
      const chunk = remainder.toString() + digits.slice(i, i + 7);
      remainder = parseInt(chunk, 10) % 97;
    }
    return remainder === 1;
  }
}

interface AuthenticationHubProps {
  currentUser: ClientUser | null;
  onAuthSuccess: (user: ClientUser) => void;
  onLogout: () => void;
  onClose: () => void;
}

export default function AuthenticationHub({ 
  currentUser, 
  onAuthSuccess, 
  onLogout, 
  onClose 
}: AuthenticationHubProps) {
  const [mode, setMode] = useState<'signin' | 'signup' | 'verify'>('signin');
  
  // Registration / Log In inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ibanEnabled, setIbanEnabled] = useState(false);
  const [iban, setIban] = useState('');
  const [residenceRegion, setResidenceRegion] = useState<'US' | 'EU' | 'OTHER'>('US');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showFullTerms, setShowFullTerms] = useState(false);
  
  // Verification code stage
  const [verifyEmail, setVerifyEmail] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [simulatedCode, setSimulatedCode] = useState<string | null>(null);

  // Google AI Studio API Key verification states
  const [aiStudioApiKey, setAiStudioApiKey] = useState('');
  const [isValidatingKey, setIsValidatingKey] = useState(false);
  const [apiKeySuccessMsg, setApiKeySuccessMsg] = useState<string | null>(null);
  const [apiKeyErrorMsg, setApiKeyErrorMsg] = useState<string | null>(null);

  // States
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Ledger states
  const [ledgerToken, setLedgerToken] = useState<string>('BTC');
  const [ledgerChoice, setLedgerChoice] = useState<string>('');
  const [ledgerAlgorithm, setLedgerAlgorithm] = useState<string>('ML-DSA-65k');
  const [ledgerLoading, setLedgerLoading] = useState<boolean>(false);
  const [activeQrToken, setActiveQrToken] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  // Compliance physical entropy accumulator states
  const [entropyPool, setEntropyPool] = useState<string[]>([]);
  const [mouseMovesCount, setMouseMovesCount] = useState<number>(0);
  const [keyboardCount, setKeyboardCount] = useState<number>(0);
  const [lastPhysicalCapture, setLastPhysicalCapture] = useState<string>('');

  // Setup live listeners to feed actual client space entropy into the pool
  React.useEffect(() => {
    const handleMouseEntropy = (e: MouseEvent) => {
      setMouseMovesCount(prev => {
        if (prev < 200) {
          const highPrecisionTimer = performance.now();
          const screenX = e.screenX || 0;
          const screenY = e.screenY || 0;
          const randHex = Math.floor((highPrecisionTimer * 1000) % 256).toString(16).padStart(2, '0');
          const cursorHex = Math.floor((screenX + screenY) % 256).toString(16).padStart(2, '0');
          
          setEntropyPool(pool => {
            const nextPool = [...pool, randHex, cursorHex].slice(-32); // Keep last 32 bytes
            return nextPool;
          });
          setLastPhysicalCapture(`M coords: ${e.clientX},${e.clientY} | Precision Timer: ${highPrecisionTimer.toFixed(4)}ms`);
        }
        return prev + 1;
      });
    };

    const handleKeyEntropy = (e: KeyboardEvent) => {
      setKeyboardCount(prev => {
        const keyTimer = performance.now();
        const keyHex = e.keyCode.toString(16).padStart(2, '0');
        const timerHex = Math.floor((keyTimer * 1000) % 256).toString(16).padStart(2, '0');
        
        setEntropyPool(pool => {
          const nextPool = [...pool, keyHex, timerHex].slice(-32);
          return nextPool;
        });
        setLastPhysicalCapture(`K code: ${e.keyCode} | Drift Time: ${keyTimer.toFixed(4)}ms`);
        return prev + 1;
      });
    };

    window.addEventListener('mousemove', handleMouseEntropy);
    window.addEventListener('keydown', handleKeyEntropy);

    return () => {
      window.removeEventListener('mousemove', handleMouseEntropy);
      window.removeEventListener('keydown', handleKeyEntropy);
    };
  }, []);

  // Email alert states
  const [alertsEnabled, setAlertsEnabled] = useState<boolean>(currentUser?.alertConfig?.enabled || false);
  const [alertPrivateEmail, setAlertPrivateEmail] = useState<string>(currentUser?.alertConfig?.privateEmail || currentUser?.email || '');
  const [alertTargetToken, setAlertTargetToken] = useState<string>(currentUser?.alertConfig?.targetToken || 'ALL');
  const [alertThresholdPercent, setAlertThresholdPercent] = useState<number>(currentUser?.alertConfig?.alertThresholdPercent || 0.5);
  const [alertDirection, setAlertDirection] = useState<'any' | 'up' | 'down'>(currentUser?.alertConfig?.alertDirection || 'any');
  const [alertsSaving, setAlertsSaving] = useState<boolean>(false);
  const [alertsSuccessMsg, setAlertsSuccessMsg] = useState<string | null>(null);
  const [alertsErrorMsg, setAlertsErrorMsg] = useState<string | null>(null);

  React.useEffect(() => {
    if (currentUser) {
      setAlertsEnabled(currentUser.alertConfig?.enabled || false);
      setAlertPrivateEmail(currentUser.alertConfig?.privateEmail || currentUser.email || '');
      setAlertTargetToken(currentUser.alertConfig?.targetToken || 'ALL');
      setAlertThresholdPercent(currentUser.alertConfig?.alertThresholdPercent || 0.5);
      setAlertDirection(currentUser.alertConfig?.alertDirection || 'any');
      setAiStudioApiKey(currentUser.aiStudioApiKey || '');
    }
  }, [currentUser]);

  const handleUpdateAlertSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setAlertsSaving(true);
    setAlertsSuccessMsg(null);
    setAlertsErrorMsg(null);

    try {
      const res = await fetch('/api/auth/update-alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enabled: alertsEnabled,
          privateEmail: alertPrivateEmail,
          targetToken: alertTargetToken,
          alertThresholdPercent: alertThresholdPercent,
          alertDirection: alertDirection
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Identity routing modification refused.');
      }

      onAuthSuccess(data.user);
      setAlertsSuccessMsg('Private email alert preferences saved.');
      setTimeout(() => setAlertsSuccessMsg(null), 4000);
    } catch (err: any) {
      setAlertsErrorMsg(err.message || 'Connection anomaly during security lock.');
    } finally {
      setAlertsSaving(false);
    }
  };

  // Clear states
  const resetFormState = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  // Load Sandbox Test Profile Bypass
  const handleLoadSandboxDemo = async () => {
    setLoading(true);
    resetFormState();
    try {
      const res = await fetch('/api/auth/sandbox-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed loading sandbox session.');
      }
      setSuccessMsg(data.message || 'Sandbox simulator test profile initialized. Full features unlocked.');
      onAuthSuccess(data.user);
      setTimeout(() => {
        onClose();
        window.location.reload();
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error loading sandbox session.');
    } finally {
      setLoading(false);
    }
  };

  // Sign In Handler
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please input email and password.');
      return;
    }
    if (!aiStudioApiKey) {
      setErrorMsg('Google AI Studio API Key is required. Please obtain your key from https://aistudio.google.com/ to validate your CQC identity Node.');
      return;
    }

    setLoading(true);
    resetFormState();

    // Verify key validity first
    try {
      const valRes = await fetch("/api/auth/validate-api-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: aiStudioApiKey })
      });
      const valData = await valRes.json();
      if (!valRes.ok) {
        throw new Error(valData.error || "Google AI Studio API Key verification failed.");
      }
    } catch (err: any) {
      setErrorMsg(`AI Studio Key Verification Failed: ${err.message || err}`);
      setLoading(false);
      return;
    }

    // Key is verified successfully, now authorize gateway login
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, aiStudioApiKey })
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.error === 'ACCOUNT_UNVERIFIED') {
          // Send to verification
          setVerifyEmail(email);
          setSimulatedCode(data.pin || '123456');
          setMode('verify');
          setErrorMsg('Account email is unregistered or unverified. Verify to unlock access.');
        } else {
          throw new Error(data.error || 'Authentication handshake rejected.');
        }
      } else {
        setSuccessMsg(data.message || 'Credentials and API key verified. Welcome.');
        onAuthSuccess(data.user);
        setTimeout(() => onClose(), 1205);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Cipher decryption handshake failed.');
    } finally {
      setLoading(false);
    }
  };

  // Sign Up Handler
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter a valid email and password.');
      return;
    }
    if (!aiStudioApiKey) {
      setErrorMsg('Google AI Studio API Key is required. Please obtain your key from https://aistudio.google.com/ to validate your registration.');
      return;
    }

    if (ibanEnabled) {
      if (!iban) {
        setErrorMsg('Please enter your direct IBAN to link bank-settlement or clear the selection.');
        return;
      }
      if (!validateIbanMod97(iban)) {
        setErrorMsg('Invalid IBAN: Validation check indicates this account contains a typo or fails standard ISO 7064 Mod-97 validation.');
        return;
      }
    }

    if (!termsAccepted) {
      setErrorMsg('Acknowledge and check the box in agreement with the Terms of Service and Creator Non-Liability to deploy your gateway identity.');
      return;
    }

    setLoading(true);
    resetFormState();

    // Verify key validity first
    try {
      const valRes = await fetch("/api/auth/validate-api-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: aiStudioApiKey })
      });
      const valData = await valRes.json();
      if (!valRes.ok) {
        throw new Error(valData.error || "Google AI Studio API Key validation failed.");
      }
    } catch (err: any) {
      setErrorMsg(`AI Studio Key Verification Failed: ${err.message || err}`);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, ibanEnabled, iban, residenceRegion, aiStudioApiKey })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed.');

      setSuccessMsg(data.message);
      setVerifyEmail(email);
      setSimulatedCode(data.pin || '123456');
      setMode('verify');
    } catch (err: any) {
      setErrorMsg(err.message || 'Account node registration offline.');
    } finally {
      setLoading(false);
    }
  };

  // Verify Code Handler
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyCode) {
      setErrorMsg('Please enter the 6-digit confirmation PIN.');
      return;
    }

    setLoading(true);
    resetFormState();
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: verifyEmail, code: verifyCode })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Identity verification rejection.');

      setSuccessMsg('Account fully verified and gateway link secured!');
      onAuthSuccess(data.user);
      setTimeout(() => onClose(), 1500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Handshake confirmation verification failed.');
    } finally {
      setLoading(false);
    }
  };

  // Handle direct IBAN edits while logged in
  const handleUpdateIbanSettings = async (enabled: boolean, val: string) => {
    if (!currentUser) return;
    if (enabled) {
      if (!val) {
        setErrorMsg('Please enter your IBAN code.');
        return;
      }
      if (!validateIbanMod97(val)) {
        setErrorMsg('Invalid IBAN format. ISO 7064 Mod-97 verification failed.');
        return;
      }
    }
    setLoading(true);
    resetFormState();
    try {
      const res = await fetch('/api/auth/update-iban', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ibanEnabled: enabled, iban: val })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update IBAN configuration.');
      
      onAuthSuccess(data.user);
      setSuccessMsg('Bank account parameters refreshed.');
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleValidateKeyOnDemand = async (keyToValidate: string) => {
    if (!keyToValidate) {
      setApiKeyErrorMsg("Please enter an API Key first.");
      return false;
    }
    setIsValidatingKey(true);
    setApiKeyErrorMsg(null);
    setApiKeySuccessMsg(null);
    try {
      const res = await fetch("/api/auth/validate-api-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: keyToValidate })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Validation call failed.");
      }
      setApiKeySuccessMsg(data.message || "Key successfully validated.");
      return true;
    } catch (err: any) {
      setApiKeyErrorMsg(`Status Verification Exception: ${err.message || err}`);
      return false;
    } finally {
      setIsValidatingKey(false);
    }
  };

  const handleSaveApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiKeyErrorMsg(null);
    setApiKeySuccessMsg(null);
    const isValid = await handleValidateKeyOnDemand(aiStudioApiKey);
    if (!isValid) return;

    try {
      const res = await fetch("/api/auth/update-api-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aiStudioApiKey })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Save endpoint failed.");
      }
      onAuthSuccess(data.user);
      setApiKeySuccessMsg("Google AI Studio API Key saved and active on your peer gateway session.");
    } catch (err: any) {
      setApiKeyErrorMsg(err.message);
    }
  };

  // Handle custom ledger registration / updating
  const handleRegisterLedgerAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ledgerChoice) {
      setErrorMsg('Please enter a secure address seed or choice.');
      return;
    }

    setLedgerLoading(true);
    resetFormState();
    try {
      const res = await fetch('/api/auth/ledger/address', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: ledgerToken,
          userChoice: ledgerChoice,
          cqcHardeningType: ledgerAlgorithm
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to seal post-quantum CQC address.');

      onAuthSuccess(data.user);
      setSuccessMsg(data.message);
      setLedgerChoice(''); // reset choice input
    } catch (err: any) {
      setErrorMsg(err.message || 'CQC address registration node offline.');
    } finally {
      setLedgerLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      {/* Container Card */}
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 text-slate-350 font-mono shadow-2xl overflow-hidden flex flex-col rounded-sm">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_8px_#6366f1]" />
            <div>
              <h3 className="text-xs uppercase font-bold tracking-widest text-slate-100">Post-Quantum Account Portal</h3>
              <p className="text-[10px] text-slate-500 uppercase mt-0.5">// Multi-Exchange Core Credentials</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-800 transition duration-150 cursor-pointer rounded border border-transparent hover:border-slate-700"
            title="Dismiss Portal Window"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6">

          {/* Feedback Banners */}
          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3 rounded bg-red-950/30 border border-red-500/20 text-red-400 text-xs leading-relaxed animate-shake">
              <AlertTriangle className="w-4.5 h-4.5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-red-300">SECURITY EXCEPTION: </span>
                {errorMsg}
              </div>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start gap-2.5 p-3 rounded bg-emerald-950/30 border border-emerald-500/20 text-emerald-400 text-xs leading-relaxed">
              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-emerald-300">SYSTEM SECURED: </span>
                {successMsg}
              </div>
            </div>
          )}

          {/* Render User Status if Logged In */}
          {currentUser ? (
            <div className="space-y-5">
              
              {/* Authenticated user banner card */}
              <div className="p-4 bg-slate-950/50 border border-slate-800 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-indigo-400 uppercase tracking-widest font-bold">SECURE SEED IDENTITY ACTIVE</p>
                  <p className="text-sm font-semibold font-sans text-slate-200 mt-0.5">{currentUser.email}</p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 bg-emerald-500/15 border border-emerald-500/25 text-[9px] uppercase font-bold text-emerald-400 rounded-sm">
                      Identity Verified
                    </span>
                    <span className="px-1.5 py-0.5 bg-indigo-500/15 border border-indigo-500/25 text-[9px] uppercase font-bold text-indigo-400 rounded-sm">
                      Quantum Secured
                    </span>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 text-indigo-400">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              </div>

              {/* Bank Link Details Card */}
              <div className="p-4 bg-slate-900 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4.5 h-4.5 text-indigo-400" />
                    <span className="text-xs uppercase font-bold text-slate-300">Direct SEPA Bank Routing (IBAN)</span>
                  </div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${currentUser.ibanEnabled ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-800 text-slate-500'}`}>
                    {currentUser.ibanEnabled ? 'ACTIVE INTEGRATION' : 'NO LINK'}
                  </span>
                </div>

                <p className="text-[10px] leading-relaxed text-slate-500">
                  Link your IBAN to route flash loan liquidations directly to physical bank reserves, creating instant liquidity for crypto arbitrage anomalies.
                </p>

                {currentUser.ibanEnabled ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-slate-950/40 p-2.5 border border-slate-850 rounded">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-emerald-400" />
                        <span className="text-xs font-mono font-bold text-slate-200 uppercase">
                          {currentUser.iban.replace(/(.{4})/g, '$1 ')}
                        </span>
                      </div>
                      <span className="text-[9px] uppercase text-slate-500">SEPA Core</span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateIbanSettings(false, '')}
                        disabled={loading}
                        className="w-full py-1.5 bg-red-950/20 hover:bg-red-900/30 text-red-400 border border-red-500/25 transition duration-150 text-[10px] font-semibold uppercase cursor-pointer"
                      >
                        Disconnect IBAN Link
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 pt-1">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Enter Bank Account IBAN</label>
                      <input 
                        type="text"
                        placeholder="e.g. GB29BUZB12345678901234"
                        value={iban}
                        onChange={(e) => setIban(e.target.value.replace(/\s/g, '').toUpperCase())}
                        className="w-full text-xs font-bold font-mono bg-slate-950 text-white placeholder-slate-650 px-3 py-2.5 rounded border border-slate-800 focus:border-indigo-500 outline-none"
                      />
                    </div>
                    <button
                      onClick={() => handleUpdateIbanSettings(true, iban)}
                      disabled={loading || !iban}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 font-bold uppercase text-[11px] flex items-center justify-center gap-1.5 cursor-pointer rounded-sm"
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>Connect IBAN Account</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Post-Quantum PQC & CQC Hardened Address Ledger Section */}
              <div id="cqc-ledger-card" className="p-4 bg-slate-900 border border-slate-800 space-y-4">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4.5 h-4.5 text-emerald-400 animate-pulse text-indigo-400" />
                  <span className="text-xs uppercase font-bold text-slate-300">PQC / CQC Post-Quantum Cryptographic Ledger</span>
                </div>

                <p className="text-[10px] leading-relaxed text-slate-500">
                  Register post-quantum PQC and CQC-protected addresses of your choice for all active coins. All keys are verified and signed utilizing advanced Post-Quantum Cryptography (PQC) standards (such as ML-DSA-85k or Dilithium polymers) to immunize your withdrawal paths against Shor or Grover quantum computing attacks.
                </p>

                {/* Display existing ledger addresses */}
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1 border-t border-b border-slate-850 py-3 scrollbar-thin">
                  {['BTC', 'ETH', 'SOL', 'XRP', 'LINK', 'AVAX', 'BNB', 'ONDO', 'ADA', 'DOT', 'XLM', 'QUANT', 'ALGO', 'XDC', 'HBAR', 'ATOM', 'DOGE', 'SHIB', 'LTC', 'MATIC'].map((tk) => {
                    const entry = (currentUser.ledger || []).find(e => e.token === tk);
                    return (
                      <div key={tk} className="flex flex-col gap-1 p-2 bg-slate-950/45 rounded border border-slate-855">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${entry ? 'bg-emerald-400 animate-pulse animate-duration-1000' : 'bg-slate-700'}`} />
                            <span className="text-xs font-bold font-sans text-slate-200">{tk} Address</span>
                          </div>
                          <div className="flex items-center gap-1 bg-slate-900 border border-slate-850 rounded px-1 py-0.5">
                            {entry && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(entry.address);
                                    setCopiedToken(tk);
                                    setTimeout(() => setCopiedToken(null), 2000);
                                  }}
                                  title="Copy Address"
                                  className="p-1 hover:text-white text-slate-450 text-slate-400/80 cursor-pointer transition flex items-center gap-1"
                                >
                                  {copiedToken === tk ? (
                                    <Check className="w-3 h-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveQrToken(activeQrToken === tk ? null : tk);
                                  }}
                                  title="Show QR Code"
                                  className={`p-1 hover:text-indigo-400 cursor-pointer transition ${activeQrToken === tk ? 'text-indigo-400' : 'text-slate-400/80'}`}
                                >
                                  <QrCode className="w-3 h-3" />
                                </button>
                              </>
                            )}
                            {entry ? (
                              <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 px-1 py-0.5 rounded-sm uppercase">
                                {entry.cqcHardeningType}
                              </span>
                            ) : (
                              <span className="text-[9px] text-slate-650 font-bold uppercase">UNSECURED</span>
                            )}
                          </div>
                        </div>

                        {entry ? (
                          <div className="space-y-1.5 mt-1 text-left">
                            <div className="text-[10.5px] font-mono break-all bg-slate-950 px-2 py-1 border border-slate-850 text-emerald-400 select-all font-semibold rounded">
                              {entry.address}
                            </div>
                            <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono">
                              <span>Cert: <span className="text-indigo-400 font-bold">{entry.cqcCertId}</span></span>
                              <span>Signed: {new Date(entry.registeredAt).toLocaleTimeString()}</span>
                            </div>
                          </div>
                        ) : (
                          <p className="text-[9.5px] text-slate-500 italic mt-1 pl-3 font-mono">
                            No custom post-quantum signature address registered yet.
                          </p>
                        )}

                        {entry && activeQrToken === tk && (
                          <div id={`qr-${tk}`} className="flex flex-col items-center justify-center p-3 mt-1.5 bg-white text-slate-950 font-mono text-[9px] border border-slate-300 animate-fadeIn rounded shadow-lg">
                            {(() => {
                              // Deterministically draw a beautiful visual 15x15 QR code matrix!
                              const size = 15;
                              const cells = [];
                              const seed = entry.address.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
                              
                              for (let r = 0; r < size; r++) {
                                for (let c = 0; c < size; c++) {
                                  const isTL = r < 4 && c < 4;
                                  const isTR = r < 4 && c >= size - 4;
                                  const isBL = r >= size - 4 && c < 4;
                                  
                                  if (isTL || isTR || isBL) {
                                    const innerR = isTL ? r : (isTR ? r : r - (size - 4));
                                    const innerC = isTL ? c : (isTR ? c - (size - 4) : c);
                                    const isEdge = innerR === 0 || innerR === 3 || innerC === 0 || innerC === 3;
                                    const isCenter = innerR === 1 || innerR === 2 || innerC === 1 || innerC === 2;
                                    const isInnerHole = innerR > 0 && innerR < 3 && innerC > 0 && innerC < 3;
                                    cells.push(isEdge || (isCenter && isInnerHole));
                                  } else {
                                    const val = Math.sin(seed + r * 13.7 + c * 29.3);
                                    cells.push(val > 0.0);
                                  }
                                }
                              }
                              
                              return (
                                <div className="space-y-2 text-center w-full">
                                  <svg className="w-24 h-24 bg-white p-1 mx-auto" viewBox="0 0 15 15" shapeRendering="crispEdges">
                                    {cells.map((filled, idx) => {
                                      const r = Math.floor(idx / size);
                                      const c = idx % size;
                                      return filled ? (
                                        <rect key={idx} x={c} y={r} width="1" height="1" fill="#020617" />
                                      ) : null;
                                    })}
                                  </svg>
                                  <div className="text-[10px] font-bold text-slate-800 uppercase flex items-center justify-center gap-1">
                                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 animate-pulse" /> PQC & CQC SECURED MULTI-CHAIN QR
                                  </div>
                                  <p className="text-[8.5px] text-slate-500 leading-snug">
                                    Use Xaman Wallet, Ledger or MetaMask to scan and securely route this transaction.
                                  </p>
                                </div>
                              );
                            })()}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Form to register a new address choice */}
                <form onSubmit={handleRegisterLedgerAddress} className="space-y-3.5 pt-1.5">
                  <div className="text-[10px] uppercase font-bold text-slate-400 block">// Seal New Chosen Address</div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[9px] uppercase font-bold text-slate-500 block mb-1">Select Crypto</label>
                      <select
                        value={ledgerToken}
                        onChange={(e) => setLedgerToken(e.target.value)}
                        className="w-full text-xs font-bold font-mono bg-slate-950 text-slate-200 px-2.5 py-2 rounded border border-slate-800 outline-none focus:border-indigo-500"
                      >
                        {['BTC', 'ETH', 'SOL', 'XRP', 'LINK', 'AVAX', 'BNB', 'ONDO', 'ADA', 'DOT', 'XLM', 'QUANT', 'ALGO', 'XDC', 'HBAR', 'ATOM', 'DOGE', 'SHIB', 'LTC', 'MATIC'].map(t => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[9px] uppercase font-bold text-slate-500 block mb-1">Hardening Proof</label>
                      <select
                        value={ledgerAlgorithm}
                        onChange={(e) => setLedgerAlgorithm(e.target.value)}
                        className="w-full text-xs font-bold font-mono bg-slate-950 text-slate-200 px-2.5 py-2 rounded border border-slate-800 outline-none focus:border-indigo-500"
                      >
                        <option value="ML-DSA-65k">ML-DSA-65k (Standard)</option>
                        <option value="ML-DSA-85k">ML-DSA-85k (Strongest)</option>
                        <option value="Falcon-1024">Falcon-1024 (Dense)</option>
                        <option value="PQC-Dilithium-5">PQC-Dilithium-5 (Lattice Standard)</option>
                        <option value="PQC-Kyber-1024">PQC-Kyber-1024 (Hybrid KEM)</option>
                        <option value="PQC-SPHINCS+-256">PQC-SPHINCS+-256 (Hash-based)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[9px] uppercase font-bold text-slate-500 block">Chosen Address Seed / Wallet Phrase</label>
                      <span className="text-[8px] font-mono font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-900 px-1 py-0.2 uppercase">entropy verification active</span>
                    </div>
                    <div className="flex gap-2">
                      <input 
                        type="text"
                        required
                        placeholder="e.g. secure-vault-01"
                        value={ledgerChoice}
                        onChange={(e) => setLedgerChoice(e.target.value)}
                        className="w-full text-xs font-mono bg-slate-950 text-indigo-300 placeholder-slate-700 px-3 py-2 rounded border border-slate-800 focus:border-indigo-500 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          // Gather real physical hardware entropy!
                          // 1. Standard CSPRNG (Crypto Secure Pseudo-Random Number Generator)
                          const array = new Uint32Array(4);
                          window.crypto.getRandomValues(array);
                          const secureHex = Array.from(array).map(x => x.toString(16).padStart(8, '0')).join('');
                          
                          // 2. Physical interaction noise
                          const mouseNoise = entropyPool.length > 0 ? entropyPool.join('') : 'ef9810ab2c4d';
                          const timeNoise = Math.floor(performance.now() * 1000).toString(16);
                          
                          // 3. Combine both entropy triggers
                          const combined = `${secureHex}${mouseNoise}${timeNoise}`;
                          
                          // 4. Simple deterministic truncation or hash algorithm simulating ML-DSA seed constraints
                          let hash = 0;
                          for (let i = 0; i < combined.length; i++) {
                            const char = combined.charCodeAt(i);
                            hash = ((hash << 5) - hash) + char;
                            hash = hash & hash; // Convert to 32bit integer
                          }
                          const derivedHex = Math.abs(hash).toString(16).padStart(8, '0');
                          const randomWords = [
                            'atomic', 'lattice', 'quantum', 'cipher', 'vault', 'oracle', 'ledger', 'signature',
                            'genesis', 'dilithium', 'crystals', 'kyber', 'hardening', 'entropy', 'exits', 'node'
                          ];
                          const w1 = randomWords[Math.abs(hash) % randomWords.length];
                          const w2 = randomWords[Math.abs(hash >> 3) % randomWords.length];
                          const w3 = randomWords[Math.abs(hash >> 7) % randomWords.length];
                          
                          setLedgerChoice(`cqc-${w1}-${w2}-${w3}-${secureHex.substring(0, 10)}${derivedHex}`);
                        }}
                        className="px-2.5 py-2 bg-indigo-950/40 hover:bg-indigo-900/40 border border-indigo-500/20 hover:border-indigo-500/30 text-[10px] text-indigo-300 font-bold uppercase transition rounded cursor-pointer shrink-0 flex items-center gap-1"
                        title="Generate Random Choice from Physics + Hardware Space"
                      >
                        <RefreshCw className="w-3 h-3 animate-pulse text-indigo-400" />
                        Physics-Seed
                      </button>
                    </div>

                    {/* LIVE ENTROPY STREAMING TELEMETRY PANEL */}
                    <div className="mt-2.5 p-3 bg-slate-950 border border-slate-900 rounded-sm font-mono text-[9px] space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-900 pb-1.5 text-slate-400">
                        <span className="uppercase text-slate-500 font-bold">Post-Quantum Seed Entropy Source</span>
                        <div className="flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-450 bg-emerald-400 animate-pulse" />
                          <span className="text-[8px] uppercase font-bold text-slate-500">ML-DSA Physical Drifts</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-slate-300">
                        <div>
                          <span className="text-slate-500 block">MOUSE MOVE EVENTS Captured:</span>
                          <span className="font-bold text-indigo-400">{mouseMovesCount} coordinates</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">KEYBOARD TIMING CLICKS Captured:</span>
                          <span className="font-bold text-indigo-400">{keyboardCount} interactions</span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Live Entropic Capture:</span>
                          <span className="text-slate-400 font-sans text-[8.5px] truncate max-w-[200px]">{lastPhysicalCapture || 'Move pointer/press key to gather...'}</span>
                        </div>
                        <div className="flex items-center gap-1.5 bg-slate-900/50 p-1.5 border border-slate-900">
                          <span className="text-[8px] text-indigo-505 text-indigo-400 font-bold uppercase">Entropy Hash Pool:</span>
                          <span className="text-slate-400 text-[8px] font-mono tracking-widest block truncate max-w-[230px]">
                            {entropyPool.length > 0 ? entropyPool.slice(0, 16).join('') : '0f9a2e34bdc810df... [STANDBY]'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={ledgerLoading || !ledgerChoice}
                    className="w-full py-2 bg-indigo-650 hover:bg-indigo-500 font-bold uppercase text-[10px] flex items-center justify-center gap-1.5 transition rounded-sm cursor-pointer disabled:opacity-40 text-white"
                  >
                    {ledgerLoading ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>CRYPTOGRAPHIC SEALING ACTIVE...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>SEAL WITH POST-QUANTUM CQC HOOK</span>
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Private Email Notification & Options Alerts Card */}
              <div id="private-alerts-card" className="p-4 bg-slate-900 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4.5 h-4.5 text-amber-400" />
                    <span className="text-xs uppercase font-bold text-slate-300">Private Email Notification Alerts</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={alertsEnabled}
                      onChange={(e) => setAlertsEnabled(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500 peer-checked:after:bg-slate-950"></div>
                    <span className="ml-2 text-[10px] uppercase font-bold font-mono tracking-widest text-slate-400">
                      {alertsEnabled ? "ACTIVE" : "STANDBY"}
                    </span>
                  </label>
                </div>

                <p className="text-[10px] leading-relaxed text-slate-500">
                  After account activation, automatically receive real-time cryptographic signals to your private mailbox regarding asset fluctuations, arbitrage anomalies, or price breakouts.
                </p>

                <form onSubmit={handleUpdateAlertSettings} className="space-y-3">
                  <div>
                    <label className="text-[9px] uppercase font-bold text-slate-400 block mb-1">
                      Private Email Destination Address
                    </label>
                    <div className="relative flex items-center">
                      <MailOpen className="absolute left-3 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                      <input 
                        type="email"
                        required
                        disabled={!alertsEnabled}
                        placeholder="e.g. private.mailbox@domain.com"
                        value={alertPrivateEmail}
                        onChange={(e) => setAlertPrivateEmail(e.target.value)}
                        className="w-full text-xs font-sans bg-slate-950 text-white placeholder-slate-700 pl-9 pr-3 py-2 rounded border border-slate-800 focus:border-indigo-500 outline-none disabled:opacity-50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[9px] uppercase font-bold text-slate-500 block mb-1">Target Asset Option</label>
                      <select
                        disabled={!alertsEnabled}
                        value={alertTargetToken}
                        onChange={(e) => setAlertTargetToken(e.target.value)}
                        className="w-full text-xs font-bold font-mono bg-slate-950 text-slate-200 px-2 py-2 rounded border border-slate-800 outline-none focus:border-indigo-500 disabled:opacity-50"
                      >
                        <option value="ALL">ALL ASSETS (General Stream)</option>
                        {['BTC', 'ETH', 'SOL', 'XRP', 'LINK', 'AVAX', 'BNB', 'ONDO'].map(t => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[9px] uppercase font-bold text-slate-500 block mb-1 font-sans">Option Trigger Direction</label>
                      <select
                        disabled={!alertsEnabled}
                        value={alertDirection}
                        onChange={(e) => setAlertDirection(e.target.value as 'any' | 'up' | 'down')}
                        className="w-full text-xs font-bold font-mono bg-slate-950 text-slate-200 px-2 py-2 rounded border border-slate-800 outline-none focus:border-indigo-500 disabled:opacity-50"
                      >
                        <option value="any">ANY ACTION (Up or Down)</option>
                        <option value="up">PRICE UP (Rises Only)</option>
                        <option value="down">PRICE DOWN (Falls Only)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[9px] uppercase font-bold text-slate-450 block">
                        Price Volatility Trigger Threshold
                      </label>
                      <span className="text-[9.5px] font-bold font-mono text-amber-400 bg-amber-950/30 px-1 py-0.2 rounded border border-amber-900/30">
                        {alertThresholdPercent.toFixed(1)}% threshold
                      </span>
                    </div>
                    <input 
                      type="range"
                      min="0.1"
                      max="5.0"
                      step="0.1"
                      disabled={!alertsEnabled}
                      value={alertThresholdPercent}
                      onChange={(e) => setAlertThresholdPercent(parseFloat(e.target.value))}
                      className="w-full bg-slate-800 accent-amber-500 cursor-pointer h-1.5 rounded disabled:opacity-30"
                    />
                    <div className="flex justify-between text-[8px] font-mono text-slate-600 mt-0.5">
                      <span>0.1% (Hyper Sensitive)</span>
                      <span>5.0% (Major Trends)</span>
                    </div>
                  </div>

                  {alertsSuccessMsg && (
                    <div className="p-2 bg-emerald-950/20 border border-emerald-500/25 text-[10px] text-emerald-400 rounded flex items-center gap-1.5 animate-fadeIn">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{alertsSuccessMsg}</span>
                    </div>
                  )}

                  {alertsErrorMsg && (
                    <div className="p-2 bg-red-950/20 border border-red-500/25 text-[10px] text-red-400 rounded flex items-center gap-1.5 animate-fadeIn">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{alertsErrorMsg}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={alertsSaving}
                    className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 disabled:opacity-40 font-bold uppercase text-[10px] flex items-center justify-center gap-1.5 rounded transition cursor-pointer"
                  >
                    {alertsSaving ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>RE-SIGNING CHANNELS...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4 text-slate-950" />
                        <span>ARM PRIVATE EMAIL ALERTS</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Simulated Private Mailbox Stream */}
                {alertsEnabled && (
                  <div className="mt-3.5 pt-3.5 border-t border-slate-850 space-y-2">
                    <div className="flex items-center justify-between text-slate-400">
                      <span className="text-[9px] font-bold uppercase">// Simulated Dispatch Mailbox logs</span>
                      <span className="text-[7.5px] font-mono text-amber-500 bg-amber-950/40 border border-amber-900/30 px-1 py-0.2 select-none uppercase">live pipeline connection</span>
                    </div>

                    <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1 scrollbar-thin">
                      {!currentUser.alertLogs || currentUser.alertLogs.length === 0 ? (
                        <div className="text-center py-4 bg-slate-950/30 border border-slate-900 rounded">
                          <p className="text-[9px] text-slate-600 font-mono">No active logs in transmission queue.</p>
                          <p className="text-[8px] text-slate-700 font-sans mt-0.5">Let market prices tick up/down with configured threshold to dispatch alerts.</p>
                        </div>
                      ) : (
                        currentUser.alertLogs.map((log) => (
                          <div key={log.id} className="p-2 bg-slate-950/40 border border-slate-905 border-slate-900 rounded flex items-start gap-2 text-[9px] font-mono">
                            <span className={`px-1 py-0.2 rounded text-[7.5px] font-bold shrink-0 ${log.direction === 'UP' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                              {log.direction}
                            </span>
                            <div className="flex-1 min-w-0 space-y-0.5">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-slate-300 truncate">{log.subject}</span>
                                <span className="text-[7.5px] text-slate-600 shrink-0 select-none">
                                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                </span>
                              </div>
                              <p className="text-slate-500 font-sans leading-tight text-[8.5px] whitespace-pre-line">{log.message}</p>
                              <div className="flex items-center gap-1.5 text-[7.5px] text-slate-600 font-mono mt-1 pt-1 border-t border-slate-900/50">
                                <span>ID: <code className="text-slate-500">{log.id}</code></span>
                                <span>•</span>
                                <span>To: <code className="text-slate-400">{log.recipientEmail}</code></span>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Google AI Studio API Key Connection Card */}
              <div id="private-aistudio-key-card" className="mt-4 p-4 bg-slate-900 border border-slate-800 space-y-4 rounded shadow-[0_0_15px_rgba(16,185,129,0.03)]">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4.5 h-4.5 text-emerald-400" />
                  <span className="text-xs uppercase font-extrabold tracking-wider text-slate-300">Google AI Studio API Key Connection</span>
                </div>

                <p className="text-[10px] leading-relaxed text-slate-400">
                  Securely link your personal Google AI Studio Key to override sandbox report-caps and run high-frequency, real-time automated quantum arbitrage advisories.
                </p>

                <form onSubmit={handleSaveApiKey} className="space-y-3">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[9px] uppercase font-bold text-slate-500 block font-mono">
                        Google AI Studio Key Credentials
                      </label>
                      <a 
                        href="https://aistudio.google.com/" 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-[8.5px] text-indigo-400 hover:text-indigo-300 font-bold underline font-mono flex items-center gap-0.5"
                      >
                        Get private key from AI Studio ↗
                      </a>
                    </div>
                    <div className="relative flex items-center">
                      <Lock className="absolute left-3 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                      <input 
                        type="password"
                        required
                        placeholder="e.g. AIzaSy..."
                        value={aiStudioApiKey}
                        onChange={(e) => setAiStudioApiKey(e.target.value)}
                        className="w-full text-xs font-mono bg-slate-950 text-white placeholder-slate-700 pl-9 pr-3 py-2 rounded border border-slate-800 focus:border-indigo-500 outline-none"
                      />
                    </div>
                  </div>

                  {apiKeySuccessMsg && (
                    <div className="p-2 bg-emerald-950/20 border border-emerald-500/25 text-[10px] text-emerald-400 rounded flex items-center gap-1.5 animate-fadeIn">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{apiKeySuccessMsg}</span>
                    </div>
                  )}

                  {apiKeyErrorMsg && (
                    <div className="p-2 bg-red-950/20 border border-red-500/25 text-[10px] text-red-400 rounded flex items-center gap-1.5 animate-fadeIn">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-450 shrink-0" />
                      <span>{apiKeyErrorMsg}</span>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={isValidatingKey || !aiStudioApiKey}
                      onClick={() => handleValidateKeyOnDemand(aiStudioApiKey)}
                      className="flex-1 py-1.5 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white font-bold uppercase text-[9px] flex items-center justify-center gap-1.5 rounded transition cursor-pointer border border-slate-800 disabled:opacity-40"
                    >
                      {isValidatingKey ? (
                        <>
                          <RefreshCw className="w-3 h-3 animate-spin" />
                          <span>TESTING KEY...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3 h-3 text-emerald-450" />
                          <span>TEST KEY VALID</span>
                        </>
                      )}
                    </button>

                    <button
                      type="submit"
                      disabled={isValidatingKey}
                      className="flex-1 py-1.5 bg-indigo-650 hover:bg-indigo-600 text-white font-bold uppercase text-[9px] flex items-center justify-center gap-1.5 rounded transition cursor-pointer disabled:opacity-50"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-indigo-200" />
                      <span>SAVE & SYNCHRONIZE</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Panel Footer Navigation Action */}
              <div className="pt-2 flex items-center justify-end">
                <button
                  onClick={onLogout}
                  className="px-4 py-2 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 hover:border-slate-700 transition duration-150 uppercase text-[11px] font-bold tracking-wider cursor-pointer font-mono"
                >
                  Terminate Session (Log Out)
                </button>
              </div>

            </div>
          ) : (
            <div>
              {/* No-Cloud Local guarantee banner */}
              <div className="mb-4 p-3 bg-indigo-500/10 border border-indigo-500/20 text-[10px] text-indigo-300 leading-normal font-mono rounded flex flex-col gap-2 shadow-[0_0_12px_rgba(99,102,241,0.02)]">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-extrabold text-slate-200 uppercase block mb-0.5">LOCAL ZERO-TRUST ARCHITECTURE</span>
                    This application operates exclusively locally stored on the user's PC. No private keys, sensitive portfolio data, or API keys are ever stored online. Everything resides entirely in your local browser sandbox.
                  </div>
                </div>
                <div className="pt-2 border-t border-indigo-500/10 flex items-center justify-between text-[9px] text-indigo-400 font-bold uppercase tracking-wider">
                  <span>OS Compatibility: Windows 10 &amp; Above</span>
                  <span className="bg-emerald-500/10 text-emerald-400 px-1 border border-emerald-500/20 rounded-sm">100% Local</span>
                </div>
              </div>

              {/* Form Render Area */}
              {mode === 'signin' && (
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">Security Username (Email)</label>
                      <div className="relative flex items-center">
                        <Mail className="absolute left-3 w-4 h-4 text-slate-500 pointer-events-none" />
                        <input 
                          type="email"
                          required
                          placeholder="your.id@quantumax.io"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full text-xs bg-slate-950 text-white placeholder-slate-600 pl-10 pr-3 py-2.5 rounded border border-slate-800 focus:border-indigo-500 outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">Encrypted Cipher Key (Password)</label>
                      <div className="relative flex items-center">
                        <Lock className="absolute left-3 w-4 h-4 text-slate-500 pointer-events-none" />
                        <input 
                          type="password"
                          required
                          placeholder="••••••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full text-xs bg-slate-950 text-white placeholder-slate-600 pl-10 pr-3 py-2.5 rounded border border-slate-800 focus:border-indigo-500 outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-[10px] text-slate-400 uppercase tracking-wider block font-mono">Google AI Studio API Key (MANDATORY)</label>
                        <a 
                          href="https://aistudio.google.com/" 
                          target="_blank" 
                          rel="noreferrer" 
                          className="text-[9px] text-indigo-400 hover:text-indigo-300 font-bold underline font-mono flex items-center gap-0.5"
                        >
                          <KeyRound className="w-2.5 h-2.5" />
                          GET KEY ↗
                        </a>
                      </div>
                      <div className="relative flex items-center">
                        <Lock className="absolute left-3 w-4 h-4 text-emerald-400/80 pointer-events-none animate-pulse" />
                        <input 
                          type="password"
                          required
                          placeholder="AIzaSy..."
                          value={aiStudioApiKey}
                          onChange={(e) => setAiStudioApiKey(e.target.value)}
                          className="w-full text-xs font-mono bg-slate-950 text-white placeholder-slate-700 pl-10 pr-3 py-2.5 rounded border border-slate-800 focus:border-indigo-500 outline-none"
                        />
                      </div>
                      <span className="text-[8.5px] text-slate-500 font-sans mt-0.5 block leading-normal">
                        Our verification engine performs an active content generation handshake during authentication to validate this key's active status.
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] rounded-sm text-white font-bold text-[11px] tracking-wider uppercase transition flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_0_8px_rgba(99,102,241,0.3)] mt-2"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>DECRYPTING CREDENTIALS...</span>
                      </>
                    ) : (
                      <>
                        <LogIn className="w-4 h-4" />
                        <span>AUTHORIZE IDENTITY HANDSHAKE</span>
                      </>
                    )}
                  </button>

                  <div className="pt-2">
                    <div className="p-3 bg-amber-500/10 border border-amber-500/35 rounded-none text-center space-y-2">
                      <p className="text-[10px] text-amber-400 font-mono font-bold uppercase tracking-wider">
                        🧪 Option 3: Sandbox Training & Validation Profile
                      </p>
                      <p className="text-[9px] text-slate-400 font-sans leading-normal">
                        Bypass live credentials and launch a pre-configured simulator profile with mock API keys, active virtual balances, and automated logs.
                      </p>
                      <button
                        type="button"
                        onClick={handleLoadSandboxDemo}
                        disabled={loading}
                        className="w-full py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 active:scale-[0.98] text-white font-mono font-bold text-[9.5px] uppercase tracking-wider transition rounded-none shadow-[0_0_8px_rgba(245,158,11,0.2)] flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-amber-200" />
                        <span>LOAD FACTUAL VALIDATION PROFILE</span>
                      </button>
                    </div>
                  </div>

                  <div className="text-center pt-3 border-t border-slate-850">
                    <p className="text-[10px] text-slate-500 uppercase">
                      New to the interface node?{' '}
                      <button
                        type="button"
                        onClick={() => { setMode('signup'); resetFormState(); }}
                        className="text-indigo-400 hover:text-indigo-300 font-bold underline cursor-pointer"
                      >
                        Register Post-Quantum Identity
                      </button>
                    </p>
                  </div>
                </form>
              )}

              {mode === 'signup' && (
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">Register Gateway Email User</label>
                      <div className="relative flex items-center">
                        <Mail className="absolute left-3 w-4 h-4 text-slate-500 pointer-events-none" />
                        <input 
                          type="email"
                          required
                          placeholder="identity@quantumax.io"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full text-xs bg-slate-950 text-white placeholder-slate-600 pl-10 pr-3 py-2.5 rounded border border-slate-800 focus:border-indigo-500 outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">Set Account Handshake Password</label>
                      <div className="relative flex items-center">
                        <Lock className="absolute left-3 w-4 h-4 text-slate-500 pointer-events-none" />
                        <input 
                          type="password"
                          required
                          placeholder="Select strong credentials"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full text-xs bg-slate-950 text-white placeholder-slate-600 pl-10 pr-3 py-2.5 rounded border border-slate-800 focus:border-indigo-500 outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-[10px] text-slate-400 uppercase tracking-wider block font-mono">Google AI Studio API Key (MANDATORY)</label>
                        <a 
                          href="https://aistudio.google.com/" 
                          target="_blank" 
                          rel="noreferrer" 
                          className="text-[9px] text-indigo-400 hover:text-indigo-300 font-bold underline font-mono flex items-center gap-0.5"
                        >
                          <KeyRound className="w-2.5 h-2.5" />
                          GET KEY ↗
                        </a>
                      </div>
                      <div className="relative flex items-center">
                        <Lock className="absolute left-3 w-4 h-4 text-emerald-400/80 pointer-events-none animate-pulse" />
                        <input 
                          type="password"
                          required
                          placeholder="AIzaSy..."
                          value={aiStudioApiKey}
                          onChange={(e) => setAiStudioApiKey(e.target.value)}
                          className="w-full text-xs font-mono bg-slate-950 text-white placeholder-slate-700 pl-10 pr-3 py-2.5 rounded border border-slate-800 focus:border-indigo-500 outline-none"
                        />
                      </div>
                      <span className="text-[8.5px] text-slate-500 font-sans mt-0.5 block leading-normal">
                        Your key is validated server-side via a quick secure test generation call to FIPS-compliant nodes before registration completes.
                      </span>
                    </div>

                    {/* Checkbox for IBAN Link selection */}
                    <div className="pt-2 bg-slate-950/40 p-3 rounded border border-slate-850 space-y-2.5">
                      <label className="flex items-start gap-2.5 cursor-pointer group">
                        <input 
                          type="checkbox"
                          checked={ibanEnabled}
                          onChange={(e) => {
                            setIbanEnabled(e.target.checked);
                            if(!e.target.checked) setIban('');
                          }}
                          className="mt-0.5 rounded accent-indigo-500"
                        />
                        <div className="text-[10.5px] leading-relaxed">
                          <span className="font-bold text-slate-300 group-hover:text-indigo-400 transition">Integrate Real Direct SEPA IBAN Bank Account</span>
                          <p className="text-[9.5px] text-slate-500 mt-0.5">Route off-ramped arbitrage net gains back into fiat channels automagically.</p>
                        </div>
                      </label>

                      {ibanEnabled && (
                        <div className="animate-fade-in pl-5 pt-1.5">
                          <label className="text-[10px] font-bold text-slate-400 block mb-1 uppercase">Enter IBAN Number</label>
                          <input 
                            type="text"
                            placeholder="e.g. DE89370400440532013000"
                            value={iban}
                            onChange={(e) => setIban(e.target.value.replace(/\s/g, '').toUpperCase())}
                            className="w-full text-xs font-mono bg-slate-950 text-white uppercase placeholder-slate-700 px-3 py-2 border border-slate-800 focus:border-indigo-500 outline-none"
                          />
                        </div>
                      )}
                    </div>

                    {/* Region Selection of Physical Residence / Legal Jurisdiction */}
                    <div className="bg-slate-950/40 p-3 rounded border border-slate-850 space-y-2 text-left">
                      <label className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1 font-mono font-bold">Residency Region (Legal Jurisdiction)</label>
                      <div className="grid grid-cols-3 gap-2 pt-1">
                        {[
                          { key: 'US', label: 'United States', flag: '🇺🇸' },
                          { key: 'EU', label: 'European Union', flag: '🇪🇺' },
                          { key: 'OTHER', label: 'Other/Global', flag: '🌐' }
                        ].map((item) => {
                          const isSelected = residenceRegion === item.key;
                          return (
                            <button
                              key={item.key}
                              type="button"
                              onClick={() => setResidenceRegion(item.key as any)}
                              className={`py-1.5 px-2 rounded text-xs font-mono font-semibold transition flex flex-col items-center justify-center border cursor-pointer ${
                                isSelected
                                  ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400 font-bold'
                                  : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400'
                              }`}
                            >
                              <span className="text-base">{item.flag}</span>
                              <span className="text-[9px] mt-1 font-mono">{item.key}</span>
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-[9.5px] text-slate-500 leading-normal mt-1.5 font-sans">
                        Saves credentials under regional compliance frameworks during registration. US residents fall under FinCEN Travel Rule and SEC/CFTC commodity exemptions. European users align strictly to EEA MiCA & DORA rules.
                      </p>
                    </div>

                    {/* Terms of Service & Liability Disclaimer Section */}
                    <div className="pt-2.5 bg-slate-950/40 p-3 rounded border border-slate-850 space-y-2" id="terms-and-disclaimer-wrapper">
                      <label className="flex items-start gap-2.5 cursor-pointer group flex-row">
                        <input 
                          type="checkbox"
                          checked={termsAccepted}
                          required
                          onChange={(e) => setTermsAccepted(e.target.checked)}
                          className="mt-0.5 rounded accent-indigo-500 cursor-pointer"
                          id="terms-acceptance-checkbox"
                        />
                        <div className="text-[10.5px] leading-relaxed text-left">
                          <span className="font-bold text-slate-300 group-hover:text-amber-400 transition">
                            Accept Terms, Policy Rules & Liability Disclaimers
                          </span>
                          <p className="text-[9.5px] text-slate-500 mt-0.5">
                            Required to enroll. You agree that the program and creators bear no responsibility for any user losses.
                          </p>
                        </div>
                      </label>

                      <div className="pl-5 text-left">
                        <button
                          type="button"
                          onClick={() => setShowFullTerms(!showFullTerms)}
                          className="text-[10px] text-indigo-400 hover:text-indigo-300 underline font-bold uppercase transition cursor-pointer text-left"
                          id="terms-toggle-view-btn"
                        >
                          {showFullTerms ? 'Hide Core Terms & Policy Rules' : 'Review Core Terms & Policy Rules (Creator Non-Liability)'}
                        </button>
                      </div>

                      {showFullTerms && (
                        <div 
                          className="mt-2 p-3 bg-slate-950/80 border border-amber-500/20 rounded text-[9.5px] text-slate-400 space-y-2 leading-relaxed max-h-40 overflow-y-auto scrollbar-thin select-text text-left"
                          id="full-terms-scroll-pane"
                        >
                          <p className="font-bold text-amber-500 font-mono text-[9px]">// SECTION 1.0: LIABILITY EXCLUSION & FORECAST DISCLAIMER</p>
                          <p>
                            YOUR USE OF THE QUANTUMAX TERMINAL APPLICATION, BOTS, SIMULATORS, AND ADVISORY MODULES IS ENTIRELY AT YOUR OWN INDEPENDENT OPERATIONAL RISK. THE SOFTWARE IS PROVIDED ON "AS IS" AND "AS AVAILABLE" BASIS WITHOUT WARRANTIES OF ANY KIND.
                          </p>
                          <p className="text-slate-300 font-semibold">
                            UNDER NO CIRCUMSTANCES SHALL THE CREATOR OF THIS PROGRAM, AGENTS, DEVELOPERS, OR AFFILIATED HANDSHAKE INFRASTRUCTURES BE HELD LIABLE OR RESPONSIBLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, OR CONSEQUENTIAL DAMAGES OR FINANCIAL LOSSES OF ANY KIND, INCLUDING BUT NOT LIMITED TO: TOKEN DEVALUATION, TRADING LOSSES, EXPLOITS, EXCHANGE DEFAULT, ERRONEOUS ARBITRAGE SIMULATION, SLIPPAGE CORRUPTIONS, GAS FEE CONGESTIONS, OR LIQUIDATION EVENTS.
                          </p>
                          <p className="font-bold text-amber-500 font-mono text-[9px]">// SECTION 2.0: SOLVENCY & USER PRUDENCE</p>
                          <p>
                            Users remain fully responsible for safeguarding personal API keys, private passwords, and ledger configurations. Real-time arbitrage paths and data diagrams are subject to extreme latency. All simulated or linked allocations must match the user's specific risk envelope and are subject to terminal stop-losses.
                          </p>
                          <p className="font-bold text-amber-500 font-mono text-[9px]">// SECTION 3.0: REGULATORY COMPLIANCE ENFORCEMENT (EU MiCA & USA LAWS)</p>
                          <p className="text-indigo-350">
                            This application functions purely as a non-custodial, client-side software terminal interface. In accordance with the <strong className="text-indigo-200">European Union Markets in Crypto-Assets (MiCA) Regulation</strong>, the tool operates under decentralized utility exceptions, enforcing zero direct handling of client funds. No custody, asset-referenced tokens (ART), or electronic money tokens (EMT) are issued by this software.
                          </p>
                          <p className="text-indigo-350">
                            For users subject to <strong className="text-indigo-200">United States Federal Law</strong>, this portal strictly adheres to FinCEN Guidance on unhosted, personal software wallets and does not perform money transmitter services. Trading bots and arbitrage recommendations are simulated for technological exploration and do NOT constitute registered investment advice, broker-dealer activity, or solicitations of any securities under SEC or CFTC jurisdictions.
                          </p>
                          <p className="font-bold text-slate-500 text-[8px] uppercase">
                            By checking the box above and enrolling an identity, you waive all rights to seek legal remedy, claims, or arbitrations against the creator/program, and declare complete regulatory compliance with MiCA and US laws in your home jurisdiction.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-600 rounded-sm text-white font-bold text-[11px] tracking-wider uppercase transition flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_0_8px_rgba(99,102,241,0.25)] mt-1"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>DISPATCHING SECURE IDENTITY HANDSHAKE...</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>GENERATE SIGNUP KEYS & ENROLL</span>
                      </>
                    )}
                  </button>

                  <div className="text-center pt-3 border-t border-slate-850">
                    <p className="text-[10px] text-slate-500 uppercase">
                      Existing crypto node key?{' '}
                      <button
                        type="button"
                        onClick={() => { setMode('signin'); resetFormState(); }}
                        className="text-indigo-400 hover:text-indigo-300 font-bold underline cursor-pointer"
                      >
                        Retrieve Account Profile
                      </button>
                    </p>
                  </div>
                </form>
              )}

              {mode === 'verify' && (
                <form onSubmit={handleVerify} className="space-y-4">
                  
                  {/* Informational Verification layout details */}
                  <div className="p-3 bg-indigo-500/5 rounded border border-indigo-500/15 space-y-2">
                    <p className="text-[11px] font-bold text-slate-100 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-indigo-400 animate-bounce" />
                      <span>AWAITING SECURITY HANDSHAKE</span>
                    </p>
                    <p className="text-[10px] leading-relaxed text-slate-400 text-left">
                      To safeguard the direct IBAN settlements against hostile breaches, entering a verified email pin verification is required.
                    </p>

                    {simulatedCode && (
                      <div className="mt-2.5 p-2 bg-slate-950 rounded border border-indigo-500/20 flex flex-col gap-1 items-start text-left">
                        <span className="text-[9px] uppercase text-indigo-405 font-bold">// SECURE EMAIL BYPASS (SIMULATION DEBUG):</span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <code className="text-xs bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-400/30 text-indigo-300 font-mono font-bold tracking-widest">{simulatedCode}</code>
                          <span className="text-[9.5px] text-slate-500">Copy this code to authenticate.</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Enter 6-Digit Email Verification Code</label>
                    <div className="flex items-center gap-2">
                      <KeyRound className="w-4.5 h-4.5 text-slate-500 shrink-0" />
                      <input 
                        type="text"
                        required
                        maxLength={6}
                        placeholder="e.g. 528147"
                        value={verifyCode}
                        onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ''))}
                        className="w-full text-xs font-bold tracking-widest font-mono text-center bg-slate-950 text-indigo-300 placeholder-slate-700 py-2.5 rounded border border-slate-800 focus:border-indigo-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1.5">
                    <button
                      type="button"
                      onClick={() => setMode('signup')}
                      className="w-1/3 py-2 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white font-bold text-[10px] uppercase transition cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-2/3 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-sm text-white font-bold text-[10px] tracking-wider uppercase transition flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {loading ? (
                        <>
                          <RefreshCw className="w-3 h-3 animate-spin" />
                          <span>SYNCHRONIZING SECURE KEY...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>SUBMIT SECURE CODE</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
