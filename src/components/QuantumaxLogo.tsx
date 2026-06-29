/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

const qLogo = '/src/assets/images/q_logo_1780590819297.png';

interface QuantumaxLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function QuantumaxLogo({ className = '', size = 'md' }: QuantumaxLogoProps) {
  // Dimension mappings depending on the selected size variant
  const isSm = size === 'sm';
  const isLg = size === 'lg';

  if (isSm) {
    return (
      <img
        src={qLogo}
        alt="Quantumax Logo"
        className={`object-contain rounded shrink-0 select-none ${className}`}
        referrerPolicy="no-referrer"
        style={{ contentVisibility: 'auto' }}
      />
    );
  }

  // Large responsive layouts (md, lg)
  return (
    <div 
      className={`flex flex-col items-center justify-center select-none ${isLg ? 'w-full py-16 px-4 relative overflow-hidden bg-[#0a0f1d] min-h-[500px]' : 'w-[280px] h-[220px] shrink-0'}`}
      id="quantumax-authentic-logo-assembly"
    >
      {/* Background radial highlight */}
      {isLg && (
        <div 
          className="absolute inset-0 pointer-events-none select-none z-0 opacity-80" 
          style={{
            backgroundImage: 'radial-gradient(circle at 50% 40%, rgba(34, 110, 147, 0.22) 0%, rgba(10, 15, 29, 0) 65%)'
          }}
        />
      )}

      {/* Image Core */}
      <img
        src={qLogo}
        alt="Quantumax Logo Lg"
        className={`relative z-10 transition-transform duration-500 hover:scale-[1.02] shadow-2xl object-contain ${isLg ? 'w-[120px] sm:w-[150px] h-auto rounded-lg' : 'w-full h-[150px] rounded-md'}`}
        referrerPolicy="no-referrer"
        style={{ filter: 'drop-shadow(0 0 12px rgba(34, 211, 238, 0.5))' }}
      />

      {/* Hero Display text for LARGE or MEDIUM layout views */}
      {!isSm && (
        <div className="mt-6 text-center flex flex-col items-center z-10">
          <h1
            className="text-4xl sm:text-5xl md:text-6xl font-black tracking-[0.24em] font-sans text-transparent bg-clip-text select-none uppercase"
            style={{
              backgroundImage: 'linear-gradient(to bottom, #ffffff, #e0f2fe, #7dd3fc, #0284c7)',
              filter: 'drop-shadow(0 4px 12px rgba(6, 182, 212, 0.45)) drop-shadow(0 2px 4px rgba(0, 0, 0, 0.95))',
              WebkitTextStroke: '1px rgba(34, 211, 238, 0.2)'
            }}
          >
            QUANTUMAX
          </h1>

          <p className="mt-3 text-[10px] sm:text-[11.5px] font-medium font-sans text-slate-350 tracking-[0.2em] uppercase opacity-95 leading-relaxed max-w-[90vw] select-none text-slate-300">
            Multi-Exchange Trade Terminal
          </p>

          {/* Bottom right subtle 4-pointed diamond star sparkle */}
          {isLg && (
            <div className="absolute bottom-12 right-12 animate-pulse pointer-events-none opacity-40">
              <svg className="w-6 h-6 text-cyan-400" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L14.85 9.15L22 12L14.85 14.85L12 22L9.15 14.85L2 12L9.15 9.15L12 2Z" />
              </svg>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
