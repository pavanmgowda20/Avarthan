import React from 'react';

export function ProblemSection() {
  return (
    <section id="problem" className="py-24 bg-slate-950 text-slate-100 relative overflow-hidden">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-mono tracking-widest text-emerald-400 uppercase bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
            ROOT CAUSE ANALYSIS
          </span>
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-white tracking-tight leading-tight">
            THE PROBLEM ISN'T JUST WASTE.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-amber-300 to-orange-400">
              IT'S WHAT HAPPENS BEFORE AND AFTER IT.
            </span>
          </h2>
          <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
            Coastal waste is a complex challenge driven by human disposal habits, coastal environmental dynamics, and reliance on reactive cleanup efforts.
          </p>
        </div>

        {/* Contributing Factors Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-16">
          <div className="p-6 rounded-2xl bg-ocean-900/50 border border-slate-800 hover:border-cyan-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 font-mono font-bold text-lg mb-4">
              01
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Visitor Activity & Low Bin Use</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              High weekend visitor footfall leads to plastic bottles, food wrappers, and beverage cans left behind due to low engagement with static dustbins.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-ocean-900/50 border border-slate-800 hover:border-emerald-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 font-mono font-bold text-lg mb-4">
              02
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Rough Seas & Rain Conditions</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Not all waste originates on the beach. Heavy rainfall and rough sea tides carry marine debris ashore, compounding local litter issues.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-ocean-900/50 border border-slate-800 hover:border-amber-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 font-mono font-bold text-lg mb-4">
              03
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Dependence on Reactive Cleanup</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Municipal workers, contractors, and volunteers work tirelessly to clean beaches. However, without point-of-disposal incentives, waste constantly returns.
            </p>
          </div>
        </div>

        {/* VISUAL STORYTELLING FLOWCHART */}
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-ocean-900/90 to-ocean-950 border border-slate-800 shadow-2xl space-y-10">
          
          <div className="text-center space-y-2">
            <h3 className="text-xl font-bold text-slate-300 uppercase tracking-wider font-mono">
              THE TRADITIONAL RECURRING CYCLE
            </h3>
            <p className="text-sm text-slate-400">Why conventional cleaning alone cannot break the loop:</p>
          </div>

          {/* Traditional Cycle Steps */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
            {['PEOPLE', 'WASTE', 'BEACH', 'CLEANUP', 'WASTE RETURNS'].map((step, idx) => (
              <div key={step} className="flex items-center justify-center">
                <div className="w-full p-4 rounded-xl bg-slate-900/90 border border-rose-500/30 text-rose-300 font-mono text-sm font-bold shadow-md">
                  {step}
                </div>
                {idx < 4 && (
                  <span className="hidden sm:inline-block text-rose-500 text-lg font-bold ml-3">→</span>
                )}
              </div>
            ))}
          </div>

          {/* TRANSITION TO AVARTAN SOLUTION */}
          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-4 py-1.5 rounded-full bg-eco-500 text-slate-950 font-extrabold text-xs tracking-widest uppercase shadow-lg">
                ENTER AVARTAN APPROACH
              </span>
            </div>
          </div>

          {/* AVARTAN Solution Equation */}
          <div className="p-6 rounded-2xl bg-ocean-950 border border-cyan-500/40 text-center space-y-4">
            <h4 className="text-lg sm:text-xl font-mono text-cyan-400 font-bold">
              SMART DISPOSAL + AI RECOGNITION + REWARD = RESPONSIBLE BEHAVIOR
            </h4>
            <p className="text-sm text-slate-300 max-w-2xl mx-auto">
              By incentivizing disposal directly at the bin with instant computer-vision recognition and point rewards, AVARTAN transforms disposal into an engaging act of coastal stewardship.
            </p>
          </div>

        </div>

      </div>
    </section>
  );
}
