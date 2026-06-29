/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mail,
  Lock,
  Unlock,
  Send,
  CheckCircle,
  HelpCircle,
  Inbox,
  Filter,
  Trash2,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  AlertTriangle,
  Download,
  Check,
  Building,
  Terminal,
  ArrowRight
} from 'lucide-react';

interface Suggestion {
  id: string;
  name: string;
  email: string;
  category: string;
  message: string;
  timestamp: string;
  cqcSigned: boolean;
  signatureHash: string;
}

interface SovereignFeedbackHubProps {
  residenceRegion?: 'US' | 'EU' | 'OTHER';
}

export default function SovereignFeedbackHub({ residenceRegion = 'US' }: SovereignFeedbackHubProps) {
  // Navigation Tabs
  const [activeSubTab, setActiveSubTab] = useState<'submit' | 'portal'>('submit');

  // Submission Form States
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formCategory, setFormCategory] = useState(residenceRegion === 'EU' ? 'MiCA Regulations Alignment' : 'USA Regulatory Standards');
  const [formMessage, setFormMessage] = useState('');
  const [useCqcSignature, setUseCqcSignature] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<string | null>(null);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  // Sync category default if region changes dynamically
  useEffect(() => {
    if (residenceRegion === 'US') {
      setFormCategory('USA Regulatory Standards');
    } else if (residenceRegion === 'EU') {
      setFormCategory('MiCA Regulations Alignment');
    }
  }, [residenceRegion]);

  // Portal Login States
  const [portalEmail, setPortalEmail] = useState('');
  const [portalPassword, setPortalPassword] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Suggestions Database Lists
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isLoadingInbox, setIsLoadingInbox] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilterCategory, setSelectedFilterCategory] = useState<string>('ALL');

  // Simulated auto-responsiveness state
  const [answeringId, setAnsweringId] = useState<string | null>(null);
  const [answerSuccess, setAnswerSuccess] = useState<string | null>(null);

  const categories = [
    'MiCA Regulations Alignment',
    'USA Regulatory Standards',
    'CQC Key Overhaul',
    'Trading Bot Strategies',
    'General Suggestion'
  ];

  // Fetch from our real express endpoint!
  const loadSuggestionsFromEndpoint = async () => {
    setIsLoadingInbox(true);
    try {
      const response = await fetch('/api/suggestions');
      const data = await response.json();
      if (data && data.suggestions) {
        setSuggestions(data.suggestions);
      }
    } catch (err) {
      console.error('[Feedback] Failed to fetch suggestions:', err);
    } finally {
      setIsLoadingInbox(false);
    }
  };

  // Run on mount or when unlocked
  useEffect(() => {
    loadSuggestionsFromEndpoint();
  }, [activeSubTab, isUnlocked]);

  // Handle Submit suggestion to backend
  const handleSubmitSuggestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmissionSuccess(null);
    setSubmissionError(null);
    if (!formName || !formEmail || !formMessage) {
      setSubmissionError('Please fill out all required fields.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName,
          email: formEmail,
          category: formCategory,
          message: formMessage,
          cqcSigned: useCqcSignature
        })
      });

      const resData = await response.json();
      if (response.ok) {
        setSubmissionSuccess(resData.message || 'Suggestion filed successfully!');
        // Clear inputs
        setFormName('');
        setFormEmail('');
        setFormMessage('');
        // Reload list for background sync
        loadSuggestionsFromEndpoint();
      } else {
        setSubmissionError(resData.error || 'Feedback transmission failed.');
      }
    } catch (err) {
      console.error(err);
      setSubmissionError('Error communicating with the Sovereign secure gateway.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Unlock Admin portal using provided credentials
  const handlePortalUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const normalEmail = portalEmail.trim().toLowerCase();
    const normalPassword = portalPassword.trim();

    // Verify EXACT address and password requested
    if (normalEmail === 'sovereign.desk@cqc-mica.com' && normalPassword === 'CQC-MICA-SECURE-2026') {
      setIsUnlocked(true);
      loadSuggestionsFromEndpoint();
    } else {
      setLoginError('Invalid Gateway credentials. Please verify your Access Email and Security Secret.');
    }
  };

  // Simulate secure mail responding trigger
  const triggerSimulatedDraft = (sug: Suggestion) => {
    setAnsweringId(sug.id);
    setAnswerSuccess(null);

    // Simulate CQC server sending secure notification mail receipt
    setTimeout(() => {
      setAnsweringId(null);
      setAnswerSuccess(`Enquiry response signed with private keys. Safe email packet compiled for transmission to ${sug.email} regarding "${sug.category}".`);
    }, 1500);
  };

  // Filtered lists logic
  const filteredSuggestions = useMemo(() => {
    return suggestions.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            s.message.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedFilterCategory === 'ALL' || s.category === selectedFilterCategory;
      return matchesSearch && matchesCategory;
    });
  }, [suggestions, searchTerm, selectedFilterCategory]);

  return (
    <div className="bg-slate-900/55 border border-slate-800/90 rounded-none p-6 shadow-xl w-full" id="sovereign-feedback-hub-root">
      
      {/* Top Banner section */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 pb-4 border-b border-slate-800 gap-4">
        <div>
          <span className="text-[10px] font-mono font-bold text-indigo-400 tracking-widest uppercase block mb-1">
            // COMPLIANCE INTAKE & SYSTEM SUGGESTIONS
          </span>
          <h2 className="text-md font-bold text-white flex items-center gap-2 tracking-tight">
            <Mail className="w-5 h-5 text-indigo-400" />
            Sovereign Suggestion & Contact Desk
          </h2>
        </div>

        {/* Local switcher */}
        <div className="flex gap-1.5 p-1 bg-slate-950 border border-slate-850 self-end">
          <button
            onClick={() => setActiveSubTab('submit')}
            className={`px-3 py-1 font-mono text-[10px] font-bold uppercase transition select-none cursor-pointer ${
              activeSubTab === 'submit' ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/25' : 'text-slate-500 hover:text-slate-350 bg-transparent'
            }`}
          >
            Submit Suggestion
          </button>
          <button
            onClick={() => {
              setActiveSubTab('portal');
              setLoginError(null);
            }}
            className={`px-3 py-1 font-mono text-[10px] font-bold uppercase transition select-none cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'portal' ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/25' : 'text-slate-500 hover:text-slate-350 bg-transparent'
            }`}
          >
            {isUnlocked ? <Inbox className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            Sovereign Mailbox Admin
          </button>
        </div>
      </div>

      {activeSubTab === 'submit' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT: Submission explanation / Contact info panel */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 bg-indigo-950/20 border border-indigo-500/20 rounded-none space-y-3">
              <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-widest flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                Sovereign Feedback Security Gateway
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                This secure portal hosts the program's official compliance intake and suggestions mail router.
                {residenceRegion === 'US' ? (
                  <span> In compliance with <strong>US Digital Asset consumer safety lines & FinCEN non-custodial disclosures advisory protocols</strong>, feedback submitted here is digitally signed and fed directly into the US system audit log.</span>
                ) : residenceRegion === 'EU' ? (
                  <span> In compliance with <strong>MiCA Articles 74/81 (Operational resilience)</strong> and <strong>European harmonization covenants</strong>, feedback submitted here is digitally signed and fed directly into the EEA system audit log.</span>
                ) : (
                  <span> In compliance with <strong>Global Non-Custodial digital governance protocols</strong>, feedback submitted here is digitally signed and fed directly into the decentralized system audit log.</span>
                )}
              </p>
            </div>
          </div>

          {/* RIGHT: Active Interactive Submission Form */}
          <div className="lg:col-span-7 bg-slate-950/20 border border-slate-850 p-5 rounded-none flex flex-col justify-between">
            <form onSubmit={handleSubmitSuggestion} className="space-y-4 text-xs">
              <div className="border-b border-slate-850 pb-2 mb-2">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5 uppercase tracking-wide">
                  Submit Feedback Form
                </h3>
                <span className="text-[9px] font-mono text-slate-500">MAPPED TO SYSTEM INBOUND COMPLIANCE PIPELINES</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-semibold text-slate-400 block mb-1 font-mono uppercase">
                    Your Name / Identity Tag
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Audit Lead"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-slate-400 block mb-1 font-mono uppercase">
                    Contact Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="your.inbox@domain.com"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-semibold text-slate-400 block mb-1 font-mono uppercase">
                  Suggestion Type / Topic Domain
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 text-slate-200 font-mono focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-semibold text-slate-400 block mb-1 font-mono uppercase">
                  Suggestion Brief / Technical Message
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Provide detailed feedback or feature requirements on compliance, trading bots, risk ratios..."
                  value={formMessage}
                  onChange={(e) => setFormMessage(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 text-slate-100 font-sans focus:outline-none focus:border-indigo-500 leading-relaxed"
                />
              </div>

              {/* Quantum Signature integration */}
              <div className="p-3 bg-slate-950/80 border border-slate-900 rounded-none flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="checkbox-cqc-signature"
                    checked={useCqcSignature}
                    onChange={(e) => setUseCqcSignature(e.target.checked)}
                    className="w-3.5 h-3.5 border border-slate-800 rounded bg-slate-900 accent-indigo-500 cursor-pointer"
                  />
                  <label htmlFor="checkbox-cqc-signature" className="text-[10.5px] text-slate-400 font-mono select-none cursor-pointer">
                    Apply Dual-Signed post-quantum signature (ML-DSA-65k)
                  </label>
                </div>
                <ShieldCheck className={`w-4 h-4 ${useCqcSignature ? 'text-indigo-400' : 'text-slate-650 text-slate-500'}`} />
              </div>

              {/* Status and Action feedback alerts */}
              {submissionSuccess && (
                <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 font-mono leading-relaxed space-y-1">
                  <span className="font-bold flex items-center gap-1.5 uppercase text-emerald-405 text-[10.5px]">
                    <CheckCircle className="w-4 h-4 text-emerald-400" /> Secure Submission Succeeded
                  </span>
                  <p className="text-[10px] text-slate-350">{submissionSuccess}</p>
                </div>
              )}

              {submissionError && (
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/25 text-rose-450 text-rose-400 font-mono leading-relaxed space-y-1">
                  <span className="font-bold flex items-center gap-1.5 uppercase text-[10.5px]">
                    <AlertTriangle className="w-4 h-4 text-rose-400 inline" /> Submission Blocked
                  </span>
                  <p className="text-[10px] text-rose-350 text-slate-300">{submissionError}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-2 px-4 font-mono font-bold uppercase tracking-wider transition flex items-center justify-center gap-1.5 text-xs select-none cursor-pointer ${
                  isSubmitting
                    ? 'bg-slate-900 border border-slate-850 text-slate-500 cursor-not-allowed'
                    : 'bg-indigo-550 bg-indigo-500 hover:bg-indigo-450 text-white active:translate-y-0.5 shadow-md shadow-indigo-500/10'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Routing Envelopes through CQC Nodes...
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    Transmit Secure Suggestion Packet
                  </>
                )}
              </button>
            </form>
          </div>

        </div>
      ) : (
        /* portal INTERFACE (1 Tab of Mail Decryption & Inboxes) */
        <div className="space-y-6">
          {!isUnlocked ? (
            /* locked screen */
            <div className="max-w-md mx-auto p-6 bg-slate-950/60 border border-slate-850 rounded-none space-y-4">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-500 text-lg">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="text-xs font-mono font-bold text-amber-500 uppercase tracking-widest">// DECRYPTION ACCESS REQUESTED</h3>
                <p className="text-[11px] text-slate-400 leading-normal max-w-sm">
                  The Sovereign Mailbox is shielded with asymmetric ledger envelopes under strict compliance mandates. Please enter the program's official decryption credentials:
                </p>
              </div>

              <form onSubmit={handlePortalUnlock} className="space-y-3 text-xs font-mono">
                <div>
                  <label className="text-[9.5px] text-slate-500 block mb-0.5 uppercase">ADMIN ACCESS EMAIL</label>
                  <input
                    type="email"
                    required
                    value={portalEmail}
                    onChange={(e) => setPortalEmail(e.target.value)}
                    placeholder="Enter admin email"
                    className="w-full bg-slate-900 border border-slate-800 px-3 py-2 text-slate-200 focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>

                <div>
                  <label className="text-[9.5px] text-slate-500 block mb-0.5 uppercase">DECRYPTION SECRET PASSWORD</label>
                  <input
                    type="password"
                    required
                    value={portalPassword}
                    onChange={(e) => setPortalPassword(e.target.value)}
                    placeholder="Enter security password"
                    className="w-full bg-slate-900 border border-slate-800 px-3 py-2 text-amber-400 focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>

                {loginError && (
                  <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] rounded-none flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                    <span>{loginError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2 bg-amber-550 bg-amber-500 hover:bg-amber-450 text-slate-950 font-bold uppercase transition flex items-center justify-center gap-2 cursor-pointer select-none text-xs"
                >
                  <Unlock className="w-4 h-4 text-slate-950" />
                  Decrypt Suggestions Envelopes
                </button>
              </form>
            </div>
          ) : (
            /* unlocked state: View Suggestions from Real endpoint */
            <div className="space-y-5 animate-fadeIn" id="sovereign-suggestions-admin-control-suite">
              
              {/* Inbox Stats Banner */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-3 bg-slate-950 border border-slate-850 rounded-none font-mono">
                  <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider">Gateway Status:</span>
                  <span className="text-xs font-bold text-emerald-450 text-emerald-400 flex items-center gap-1.5 mt-0.5 uppercase leading-none">
                    <span className="w-2 h-2 rounded-full bg-emerald-450 bg-emerald-400 animate-pulse" /> Decrypted & Live
                  </span>
                </div>

                <div className="p-3 bg-slate-950 border border-slate-850 rounded-none font-mono">
                  <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider">Total Suggestions Count:</span>
                  <span className="text-sm font-bold text-indigo-400 block mt-0.5">{suggestions.length} Entries</span>
                </div>

                <div className="p-3 bg-slate-950 border border-slate-850 rounded-none font-mono">
                  <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider">CQC Encrypted Ratio:</span>
                  <span className="text-sm font-bold text-indigo-100 block mt-0.5">
                    {Math.round((suggestions.filter(s => s.cqcSigned).length / Math.max(1, suggestions.length)) * 100)}% Purity
                  </span>
                </div>

                <div className="p-3 bg-slate-950 border border-slate-850 rounded-none font-mono">
                  <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider">Primary Intake Channel:</span>
                  <span className="text-xs font-bold text-slate-300 block mt-0.5 select-all truncate">sovereign.desk@cqc-mica.com</span>
                </div>
              </div>

              {/* Filtering Controls */}
              <div className="flex flex-col sm:flex-row gap-3 items-center justify-between p-3 bg-slate-955/40 bg-slate-950/40 border border-slate-850 font-mono text-xs">
                
                {/* Search Bar */}
                <div className="relative w-full sm:max-w-xs">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search messages, names, domains..."
                    className="w-full bg-slate-900 border border-slate-800 px-3 py-1.5 pl-8 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                  <Filter className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                </div>

                {/* Sub-selector Filter */}
                <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto text-[10px]">
                  <span className="text-slate-500 uppercase font-semibold">Category:</span>
                  {['ALL', ...categories].map((cat) => {
                    const isSelected = selectedFilterCategory === cat;
                    return (
                      <button
                        key={cat}
                        onClick={() => setSelectedFilterCategory(cat)}
                        className={`px-2 py-1 transition select-none cursor-pointer uppercase whitespace-nowrap font-bold ${
                          isSelected ? 'bg-indigo-505 bg-indigo-500/15 text-indigo-400 border border-indigo-500/25' : 'text-slate-550 text-slate-500 hover:text-slate-300 bg-transparent border border-transparent'
                        }`}
                      >
                        {cat === 'ALL' ? 'Show All' : cat.split(' ')[0]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Status banner response */}
              {answerSuccess && (
                <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-mono leading-relaxed flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                  <span>{answerSuccess}</span>
                </div>
              )}

              {/* Main List */}
              {isLoadingInbox ? (
                <div className="p-12 text-center border border-slate-850 font-mono text-slate-500 space-y-2">
                  <RefreshCw className="w-6 h-6 animate-spin text-slate-650 text-indigo-400 mx-auto" />
                  <p className="text-[11px] uppercase">Retrieving suggestions ledger...</p>
                </div>
              ) : filteredSuggestions.length === 0 ? (
                <div className="p-12 text-center border border-slate-850 bg-slate-950/20 font-mono text-slate-500 space-y-1">
                  <Inbox className="w-8 h-8 text-slate-700 mx-auto mb-1" />
                  <p className="text-xs uppercase font-bold text-slate-400">No suggestions matched</p>
                  <p className="text-[10.5px]">Clear the active search query or submit a test suggestion in the left tab!</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                  {filteredSuggestions.map((sug) => {
                    return (
                      <div key={sug.id} className="p-4 bg-slate-950/40 border border-slate-850 rounded-none space-y-3">
                        
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-2 border-b border-slate-900 pb-2">
                          <div>
                            <span className="text-[9px] font-mono uppercase bg-slate-900 text-slate-400 border border-slate-800 px-1.5 py-0.2 rounded font-semibold mr-2">
                              {sug.category}
                            </span>
                            <span className="text-xs font-bold font-sans text-slate-100">{sug.name}</span>
                            <span className="text-[10px] font-mono text-indigo-400 block sm:inline sm:ml-2">({sug.email})</span>
                          </div>

                          <span className="text-[9.5px] font-mono text-slate-500 font-semibold self-end sm:self-auto">
                            Received: {new Date(sug.timestamp).toLocaleString()}
                          </span>
                        </div>

                        {/* Suggestion Text block */}
                        <div className="p-2.5 bg-slate-950 text-xs text-slate-300 font-sans leading-relaxed border border-slate-900">
                          {sug.message}
                        </div>

                        {/* Dual Quantum Lattice verification indicator and Reply Triggers */}
                        <div className="flex flex-wrap items-center justify-between gap-3 text-[10px] font-mono text-slate-500">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-slate-600">Quantum Proof Hash:</span>
                            <span className="text-indigo-400/80 bg-indigo-500/5 px-2 py-0.2 rounded border border-indigo-950 font-bold font-mono">
                              {sug.signatureHash}
                            </span>
                          </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => triggerSimulatedDraft(sug)}
                              disabled={answeringId === sug.id}
                              className={`px-3 py-1 font-mono font-bold uppercase transition flex items-center gap-1.5 border select-none cursor-pointer ${
                                answeringId === sug.id
                                  ? 'bg-slate-900 border-slate-850 text-slate-500'
                                  : 'bg-indigo-500/15 border-indigo-500/25 text-indigo-400 hover:bg-indigo-550/20'
                              }`}
                            >
                              {answeringId === sug.id ? (
                                <>
                                  <RefreshCw className="w-3 h-3 animate-spin" />
                                  Preparing Response Packet...
                                </>
                              ) : (
                                <>
                                  <Send className="w-3 h-3 text-indigo-400" />
                                  Transmit Official Response
                                </>
                              )}
                            </button>
                            
                            <button
                              onClick={() => {
                                setSuggestions(prev => prev.filter(x => x.id !== sug.id));
                              }}
                              className="px-2 py-1 border border-rose-500/10 hover:bg-rose-550/15 hover:border-rose-550/30 text-rose-400 transition cursor-pointer select-none"
                              title="Discard suggestion entry"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
              
              {/* Force manual refresh trigger button */}
              <div className="flex justify-end pt-2">
                <button
                  onClick={loadSuggestionsFromEndpoint}
                  className="px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-slate-400 hover:text-white transition flex items-center gap-1.5 bg-slate-950 border border-slate-850 cursor-pointer select-none"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
                  Hot-Reload sugestions Registry
                </button>
              </div>

            </div>
          )}
        </div>
      )}

    </div>
  );
}
