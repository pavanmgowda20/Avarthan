import React from 'react';
import { Avartan3DViewer } from '../3d/Avartan3DViewer';
import { SimulationState } from '../../constants/simulation';

export function HeroSection() {
  const handleScrollTo = (e, href) => {
    e.preventDefault();
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="hero" className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden bg-gradient-to-b from-sky-50/80 via-white to-slate-50">
      
      {/* Ambient background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-400/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[400px] h-[400px] bg-cyan-400/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* LEFT: TEXT CONTENT */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            
            {/* Small label */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-mono tracking-widest uppercase font-semibold shadow-sm">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
              AI-POWERED SMART WASTE BIN
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl sm:text-6xl font-display font-extrabold text-blue-950 tracking-tight leading-none">
              MEET <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-700 via-cyan-600 to-teal-600">AVARTHAN</span>
            </h1>

            {/* Supporting Headline */}
            <h2 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-wide">
              TURNING WASTE DISPOSAL INTO A SMARTER, REWARDING EXPERIENCE.
            </h2>

            {/* Description */}
            <p className="text-base sm:text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 font-normal leading-relaxed">
              An AI-powered smart waste bin designed to recognize waste, encourage responsible disposal, and contribute to cleaner beaches and healthier marine ecosystems.
            </p>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
              <a
                href="#simulation"
                onClick={(e) => handleScrollTo(e, '#simulation')}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 hover:from-blue-700 hover:to-cyan-600 text-white font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all transform hover:-translate-y-1 text-center"
              >
                TRY THE SIMULATION
              </a>
              <a
                href="#what-is-avarthan"
                onClick={(e) => handleScrollTo(e, '#what-is-avarthan')}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-blue-950 font-bold text-sm uppercase tracking-wider transition-all text-center shadow-sm"
              >
                EXPLORE AVARTHAN
              </a>
            </div>

            {/* Micro Specs Bar */}
            <div className="pt-8 border-t border-slate-200 grid grid-cols-3 gap-4 text-center lg:text-left">
              <div>
                <span className="block text-xl font-bold font-mono text-blue-600">AI CAMERA</span>
                <span className="text-xs text-slate-500">Inside Inlet Scan</span>
              </div>
              <div>
                <span className="block text-xl font-bold font-mono text-emerald-600">REWARDS</span>
                <span className="text-xs text-slate-500">Instant Points</span>
              </div>
              <div>
                <span className="block text-xl font-bold font-mono text-cyan-600">BEACHES</span>
                <span className="text-xs text-slate-500">Coastal Focus</span>
              </div>
            </div>

          </div>

          {/* RIGHT: 3D BIN PREVIEW */}
          <div className="lg:col-span-6 relative">
            <Avartan3DViewer 
              simulationState={SimulationState.IDLE}
              totalPoints={0}
              wasteItems={[]}
              height="500px"
            />
          </div>

        </div>
      </div>
    </section>
  );
}
