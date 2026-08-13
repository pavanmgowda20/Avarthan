import React from 'react';

export function MissionSection() {
  const pillars = [
    {
      number: '01',
      title: 'RECOGNIZE',
      description: 'AI identifies the waste being disposed using an internal camera inside the inlet.',
      color: 'from-cyan-500 to-blue-600',
      badge: 'Computer Vision'
    },
    {
      number: '02',
      title: 'REWARD',
      description: 'Users receive instant points for responsible disposal, motivating repeated positive behavior.',
      color: 'from-eco-500 to-emerald-600',
      badge: 'Positive Reinforcement'
    },
    {
      number: '03',
      title: 'REDUCE',
      description: 'Better disposal behavior can help reduce the amount of waste that remains in coastal environments.',
      color: 'from-teal-400 to-cyan-500',
      badge: 'Environmental Goal'
    }
  ];

  return (
    <section id="mission" className="py-24 bg-ocean-950 text-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-mono tracking-widest text-eco-400 uppercase bg-eco-500/10 px-4 py-1.5 rounded-full border border-eco-500/30">
            STRATEGIC OBJECTIVE
          </span>
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold tracking-tight">
            OUR MISSION
          </h2>
          <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
            To use AI-powered waste recognition and reward-based interaction to encourage responsible disposal, improve waste segregation, and reduce the amount of waste that remains in coastal environments.
          </p>
        </div>

        {/* THREE PILLARS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {pillars.map((pillar) => (
            <div 
              key={pillar.number}
              className="p-8 rounded-3xl bg-ocean-900/50 border border-slate-800 hover:border-slate-700 transition-all duration-300 relative group overflow-hidden"
            >
              {/* Top Accent Gradient Bar */}
              <div className={`h-1.5 w-full bg-gradient-to-r ${pillar.color} absolute top-0 left-0`} />

              <div className="flex justify-between items-start mb-6">
                <span className="text-4xl font-extrabold font-mono text-slate-500 group-hover:text-white transition-colors">
                  {pillar.number}
                </span>
                <span className="text-[11px] font-mono tracking-wider uppercase px-3 py-1 rounded-full bg-slate-800 text-slate-300">
                  {pillar.badge}
                </span>
              </div>

              <h3 className="text-2xl font-extrabold font-display text-white mb-3 tracking-wide">
                {pillar.title}
              </h3>

              <p className="text-sm text-slate-400 leading-relaxed font-normal">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
