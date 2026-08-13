import React from 'react';

export function HowItWorks() {
  const steps = [
    {
      step: '01',
      title: 'INSERT',
      description: 'The user places waste into the AVARTAN inlet aperture.',
      icon: '📥',
      highlight: 'Aperture Inlet'
    },
    {
      step: '02',
      title: 'SCAN',
      description: 'The internal AI camera sweeps the object using visual optical inference.',
      icon: '📸',
      highlight: 'Inside Camera'
    },
    {
      step: '03',
      title: 'IDENTIFY',
      description: 'Computer vision determines material type (Plastic, Aluminum, Paper) & recyclability.',
      icon: '🔍',
      highlight: 'Material ID'
    },
    {
      step: '04',
      title: 'REWARD',
      description: 'System calculates points and awards immediate incentive to the display screen.',
      icon: '⭐',
      highlight: '+Points Generated'
    },
    {
      step: '05',
      title: 'DISPOSE',
      description: 'Accepted waste moves into the internal collection compartment.',
      icon: '♻️',
      highlight: 'Internal Compartment'
    }
  ];

  return (
    <section id="how-it-works" className="py-24 bg-ocean-950 text-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-mono tracking-widest text-cyan-400 uppercase bg-cyan-500/10 px-4 py-1.5 rounded-full border border-cyan-500/30">
            SYSTEM ARCHITECTURE
          </span>
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold tracking-tight">
            HOW AVARTAN WORKS
          </h2>
          <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
            A seamless 5-step automated workflow designed for fast, engaging, and verified waste disposal.
          </p>
        </div>

        {/* 5-STEP HORIZONTAL CARDS PROCESS */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {steps.map((item) => (
            <div 
              key={item.step}
              className="p-6 rounded-2xl bg-ocean-900/70 border border-slate-800 hover:border-cyan-500/50 transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-2xl font-mono font-extrabold text-cyan-400">
                    {item.step}
                  </span>
                  <span className="text-2xl">{item.icon}</span>
                </div>
                <h3 className="text-xl font-bold font-display text-white mb-2 group-hover:text-cyan-300 transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  {item.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800 text-[10px] font-mono text-emerald-400 uppercase tracking-widest">
                {item.highlight}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
