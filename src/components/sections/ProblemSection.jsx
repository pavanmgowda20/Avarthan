import React from 'react';

export function ProblemSection() {
  return (
    <section id="problem" className="py-24 bg-white text-slate-900 relative overflow-hidden">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-mono tracking-widest text-blue-700 uppercase bg-blue-50 px-3.5 py-1.5 rounded-full border border-blue-200 font-semibold shadow-sm">
            ROOT CAUSE ANALYSIS
          </span>
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-blue-950 tracking-tight leading-tight">
            THE PROBLEM ISN'T JUST WASTE.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-600 via-amber-600 to-orange-600">
              IT'S WHAT HAPPENS BEFORE AND AFTER IT.
            </span>
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Coastal waste is a complex challenge driven by human disposal habits, coastal environmental dynamics, and reliance on reactive cleanup efforts.
          </p>
        </div>

        {/* Contributing Factors Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-16">
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-500/50 shadow-sm hover:shadow-md transition-all">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-mono font-bold text-lg mb-4">
              01
            </div>
            <h3 className="text-xl font-bold text-blue-950 mb-2">Visitor Activity & Low Bin Use</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              High weekend visitor footfall leads to plastic bottles, food wrappers, and beverage cans left behind due to low engagement with static dustbins.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-emerald-500/50 shadow-sm hover:shadow-md transition-all">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700 font-mono font-bold text-lg mb-4">
              02
            </div>
            <h3 className="text-xl font-bold text-blue-950 mb-2">Rough Seas & Rain Conditions</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Not all waste originates on the beach. Heavy rainfall and rough sea tides carry marine debris ashore, compounding local litter issues.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-amber-500/50 shadow-sm hover:shadow-md transition-all">
            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 font-mono font-bold text-lg mb-4">
              03
            </div>
            <h3 className="text-xl font-bold text-blue-950 mb-2">Dependence on Reactive Cleanup</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Municipal workers, contractors, and volunteers work tirelessly to clean beaches. However, without point-of-disposal incentives, waste constantly returns.
            </p>
          </div>
        </div>

        {/* VISUAL STORYTELLING FLOWCHART */}
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-slate-50 to-blue-50/50 border border-slate-200 shadow-xl space-y-10">
          
          <div className="text-center space-y-2">
            <h3 className="text-xl font-bold text-slate-700 uppercase tracking-wider font-mono">
              THE TRADITIONAL RECURRING CYCLE
            </h3>
            <p className="text-sm text-slate-500">Why conventional cleaning alone cannot break the loop:</p>
          </div>

          {/* Traditional Cycle Steps */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
            {['PEOPLE', 'WASTE', 'BEACH', 'CLEANUP', 'WASTE RETURNS'].map((step, idx) => (
              <div key={step} className="flex items-center justify-center">
                <div className="w-full p-4 rounded-xl bg-white border border-rose-200 text-rose-700 font-mono text-sm font-bold shadow-sm">
                  {step}
                </div>
                {idx < 4 && (
                  <span className="hidden sm:inline-block text-rose-400 text-lg font-bold ml-3">→</span>
                )}
              </div>
            ))}
          </div>

          {/* TRANSITION TO AVARTHAN SOLUTION */}
          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-4 py-1.5 rounded-full bg-blue-600 text-white font-extrabold text-xs tracking-widest uppercase shadow-md">
                ENTER AVARTHAN APPROACH
              </span>
            </div>
          </div>

          {/* AVARTHAN Solution Equation */}
          <div className="p-6 rounded-2xl bg-white border border-blue-200 text-center space-y-4 shadow-sm">
            <h4 className="text-lg sm:text-xl font-mono text-blue-700 font-extrabold">
              SMART DISPOSAL + AI RECOGNITION + REWARD = RESPONSIBLE BEHAVIOR
            </h4>
            <p className="text-sm text-slate-700 max-w-2xl mx-auto font-medium">
              By incentivizing disposal directly at the bin with instant computer-vision recognition and point rewards, AVARTHAN transforms disposal into an engaging act of coastal stewardship.
            </p>
          </div>

        </div>

      </div>
    </section>
  );
}
