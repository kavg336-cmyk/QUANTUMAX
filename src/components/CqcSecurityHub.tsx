/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldCheck, 
  Lock, 
  KeyRound, 
  RefreshCw, 
  Trash2,
  CheckCircle,
  Database,
  Globe,
  Settings
} from 'lucide-react';
import { CqcSecurityMetrics } from '../types';

interface CqcSecurityHubProps {
  metrics: CqcSecurityMetrics;
  onRotateKeys: (exchangeId?: string) => Promise<any>;
  residenceRegion?: 'US' | 'EU' | 'OTHER';
  aiStudioApiKey?: string;
  onPurgeApiKey?: () => Promise<void>;
  onClearAllKeys?: () => Promise<boolean>;
}

export default function CqcSecurityHub({ 
  metrics, 
  onRotateKeys, 
  residenceRegion = 'US',
  aiStudioApiKey = '',
  onPurgeApiKey,
  onClearAllKeys
}: CqcSecurityHubProps) {
  const [rotating, setRotating] = useState(false);
  const [purgingKey, setPurgingKey] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handlePurgeSessionKeys() {
    if (!onPurgeApiKey) return;
    setPurgingKey(true);
    setSuccessMsg(null);
    try {
      await onPurgeApiKey();
      setSuccessMsg("Session API key purged successfully from transient memory.");
    } catch {
      setSuccessMsg("Session key purge failed.");
    } finally {
      setPurgingKey(false);
    }
  }

  async function handleClearAll() {
    if (!onClearAllKeys) return;
    setPurgingKey(true);
    setSuccessMsg(null);
    try {
      const ok = await onClearAllKeys();
      if (ok) {
        setSuccessMsg("All credentials, exchange key mappings, and session API keys have been completely deleted.");
      } else {
        setSuccessMsg("Credentials clearing action encountered a handshake warning.");
      }
    } catch {
      setSuccessMsg("Purging action failed.");
    } finally {
      setPurgingKey(false);
    }
  }

  async function handleKeyRotation() {
    setRotating(true);
    setSuccessMsg(null);
    try {
      await onRotateKeys();
      setSuccessMsg("API encryption keys rotated. Established secure, clean transport tunnels.");
    } catch (e) {
      setSuccessMsg("Rotation failed.");
    } finally {
      setRotating(false);
    }
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded p-6 shadow-lg" id="api-security-hub-root">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 pb-4 border-b border-slate-800 gap-4">
        <div>
          <span className="text-[10px] font-mono font-bold text-cyan-400 tracking-widest uppercase block mb-1">
            API CREDENTIALS & WORKSPACE SECURITY
          </span>
          <h2 className="text-base font-bold text-white flex items-center gap-2 font-sans md:text-lg">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            Security & Authentication Center
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleKeyRotation}
            disabled={rotating}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-300 text-xs font-mono font-bold flex items-center gap-1.5 transition duration-150 disabled:opacity-50 cursor-pointer rounded"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${rotating ? 'animate-spin text-cyan-400' : ''}`} />
            ROTATE API TUNNEL KEYS
          </button>
        </div>
      </div>

      {/* Main layout grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-xs">
        
        {/* Column 1: API Configuration Status */}
        <div className="p-4 bg-slate-950 border border-slate-800 rounded flex flex-col justify-between space-y-4">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1.5 mb-3">
              <Globe className="w-4 h-4 text-cyan-400" /> Credential Profiles
            </span>
            <div className="space-y-2.5">
              <div className="flex justify-between items-center pb-2 border-b border-slate-900">
                <span className="text-slate-400">Gemini AI Key:</span>
                <span className={`${aiStudioApiKey ? 'text-emerald-400 font-bold' : 'text-amber-500 font-bold'}`}>
                  {aiStudioApiKey ? 'LOADED (SESSION)' : 'FALLBACK MODE'}
                </span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-900">
                <span className="text-slate-400">Kraken Proxy:</span>
                <span className="text-teal-400">ACTIVE</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-900">
                <span className="text-slate-400">Binance Tunnel:</span>
                <span className="text-teal-400">ACTIVE</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Compliance Region:</span>
                <span className="text-indigo-400 font-bold">{residenceRegion}</span>
              </div>
            </div>
          </div>
          
          <div className="text-[10.5px] text-slate-400 bg-slate-900/30 p-2 border border-slate-850/50 rounded">
            API keys are strictly managed inside your personal workspace browser environment and never forwarded to persistent database systems.
          </div>
        </div>

        {/* Column 2: Key Rotation & Session Protection */}
        <div className="p-4 bg-slate-950 border border-slate-800 rounded flex flex-col justify-between space-y-4">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1.5 mb-3">
              <KeyRound className="w-4 h-4 text-cyan-400" /> Session Encryption
            </span>
            <p className="text-[11px] text-slate-400 leading-normal mb-3">
              Rotates unique session parameters used for client-side multi-exchange simulation. Re-establishes pristine handshake sockets to avoid persistent session tracing. 
            </p>
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-400">Tunnel Keys:</span>
                <span className="text-indigo-400 font-semibold uppercase">AES-256-GCM</span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-400">Session Channels:</span>
                <span className="text-indigo-400 font-bold">{metrics.activeEncryptedChannels} Tunnels</span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-400">MitM Protections:</span>
                <span className="text-indigo-400 font-bold">{metrics.mitmBreachAttemptsPrevented} Enforced</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
            <Lock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Cryptographic handshakes updated automatically.</span>
          </div>
        </div>

        {/* Column 3: Ephemeral Key Scrubbing */}
        <div className="p-4 bg-slate-950 border border-slate-800 rounded flex flex-col justify-between space-y-4">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1.5 mb-3">
              <Database className="w-4 h-4 text-cyan-400" /> Wiping & Purge Tools
            </span>
            <p className="text-[11px] text-slate-400 leading-normal">
              Directly zeroes out key variables and wipes transient memory caches in this browser process context for ultimate peace of mind.
            </p>
            
            {aiStudioApiKey && (
              <div className="mt-2.5 p-2 bg-slate-900 border border-slate-850 rounded text-[10px] text-slate-450 text-slate-400">
                <span className="text-slate-500 block mb-0.5">Masked API Key:</span>
                <span className="font-bold">{aiStudioApiKey.slice(0, 8)}...{aiStudioApiKey.slice(-4)}</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            {aiStudioApiKey && (
              <button
                type="button"
                disabled={purgingKey}
                onClick={handlePurgeSessionKeys}
                className="w-full py-2 bg-red-950 hover:bg-red-900/40 border border-red-900/30 text-red-400 hover:text-red-300 font-bold text-[10px] tracking-wider uppercase transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 rounded"
              >
                {purgingKey ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                    <span>SCRUBBING MEMORY POINTERS...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5 text-red-500" />
                    <span>PURGE AI STUDIO API KEY</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              disabled={purgingKey}
              onClick={handleClearAll}
              className="w-full py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] tracking-wider uppercase transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 rounded"
            >
              {purgingKey ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                  <span>WIPING ALL SYSTEM KEYS...</span>
                </>
              ) : (
                <>
                  <Trash2 className="w-3.5 h-3.5 text-white" />
                  <span>WIPE & DELETE ALL API KEYS</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>

      {/* Success notification bar */}
      {successMsg && (
        <div className="mt-4 p-3 bg-emerald-950/40 border border-emerald-900/30 rounded flex items-center gap-1.5 text-xs text-emerald-400 font-mono font-medium">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Regulatory compliance standards section */}
      <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] font-mono text-slate-500">
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-cyan-400" />
          <span className="uppercase tracking-wider font-bold text-slate-400">Regulatory Framework Alignments:</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 justify-end text-[9px]">
          <span className="px-2 py-0.5 bg-slate-950 border border-slate-800 text-cyan-400 rounded uppercase font-semibold">
            Non-Custodial Design
          </span>
          {(residenceRegion === 'EU' || residenceRegion === 'OTHER') && (
            <span className="px-2 py-0.5 bg-slate-950 border border-slate-800 text-cyan-400 rounded uppercase font-semibold">
              EU MiCA / DORA Resilient
            </span>
          )}
          {(residenceRegion === 'US' || residenceRegion === 'OTHER') && (
            <span className="px-2 py-0.5 bg-slate-950 border border-slate-800 text-cyan-400 rounded uppercase font-semibold">
              US FinCEN Compliant
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
