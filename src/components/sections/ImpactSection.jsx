import React from 'react';

export function ImpactSection() {
  const impacts = [
    {
      category: 'ENVIRONMENTAL POTENTIAL',
      badgeColor: 'border-emerald-500 text-emerald-400 bg-emerald-500/10',
      points: [
        'Designed to encourage responsible waste disposal directly at high-footfall beach spots.',
        'Supports improved plastic recovery by incentivizing segregation at the source.',
        'Can help reduce the volume of lightweight litter that reaches marine waters.'
      ]
    },
    {
      category: 'BEHAVIORAL INCENTIVES',
      badgeColor: 'border-cyan-500 text-cyan-400 bg-cyan-500/10',
      points: [
        'Turns a routine disposal action into an interactive, positive experience.',
        'Provides immediate visual feedback and points reinforcement on the bin screen.',
        'Encourages visitors to think about responsible disposal before littering.'
      ]
    },
    {
      category: 'SYSTEM INTEGRATION',
      badgeColor: 'border-teal-400 text-teal-300 bg-teal-500/10',
      points: [
        'Generates rich waste-disposal telemetry and material distribution data.',
        'Can support municipal authorities in optimizing beach cleaning schedules.',
        'Creates opportunities to connect multiple smart bins into a smart-city network.'
      ]
    }
  ];

  return (
    <section id="impact" className="py-24 bg-slate-50 text-slate-900 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-mono tracking-widest text-blue-700 uppercase bg-blue-100/80 px-4 py-1.5 rounded-full border border-blue-200 font-semibold shadow-sm">
            PROPOSED VALUE
          </span>
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-blue-950 tracking-tight">
            SMALL ACTIONS.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-cyan-600 to-teal-600">
              BIGGER IMPACT.
            </span>
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
            Understanding how intelligent point-of-disposal technology can shape long-term coastal cleanliness.
          </p>
        </div>

        {/* 3 CATEGORY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {impacts.map((col) => (
            <div 
              key={col.category}
              className="p-8 rounded-3xl bg-white border border-slate-200 shadow-md space-y-6"
            >
              <span className={`text-xs font-mono font-bold tracking-wider px-3 py-1 rounded-full border ${col.badgeColor.replace('bg-emerald-500/10', 'bg-emerald-50 text-emerald-700 border-emerald-300').replace('bg-cyan-500/10', 'bg-blue-50 text-blue-700 border-blue-300').replace('bg-teal-500/10', 'bg-teal-50 text-teal-700 border-teal-300')}`}>
                {col.category}
              </span>

              <ul className="space-y-4">
                {col.points.map((pt, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed font-medium">
                    <span className="text-emerald-600 font-bold mt-0.5">✓</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
