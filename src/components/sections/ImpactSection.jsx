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
    <section id="impact" className="py-24 bg-slate-950 text-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-mono tracking-widest text-eco-400 uppercase bg-eco-500/10 px-4 py-1.5 rounded-full border border-eco-500/30">
            PROPOSED VALUE
          </span>
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold tracking-tight">
            SMALL ACTIONS.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
              BIGGER IMPACT.
            </span>
          </h2>
          <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
            Understanding how intelligent point-of-disposal technology can shape long-term coastal cleanliness.
          </p>
        </div>

        {/* 3 CATEGORY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {impacts.map((col) => (
            <div 
              key={col.category}
              className="p-8 rounded-3xl bg-ocean-900/50 border border-slate-800 space-y-6"
            >
              <span className={`text-xs font-mono font-bold tracking-wider px-3 py-1 rounded-full border ${col.badgeColor}`}>
                {col.category}
              </span>

              <ul className="space-y-4">
                {col.points.map((pt, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-300 leading-relaxed">
                    <span className="text-emerald-400 font-bold mt-0.5">✓</span>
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
