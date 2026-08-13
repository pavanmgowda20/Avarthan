import React from 'react';

export function HowItWorks() {
  const steps = [
    {
      step: '01',
      title: 'INSERT',
      description: 'The user places waste into the AVARTHAN inlet aperture.',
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
    <section id="how-it-works" className="py-24 bg-white text-slate-900 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-mono tracking-widest text-blue-700 uppercase bg-blue-100/80 px-4 py-1.5 rounded-full border border-blue-200 font-semibold shadow-sm">
            SYSTEM ARCHITECTURE
          </span>
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-blue-950 tracking-tight">
            HOW AVARTHAN WORKS
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            A seamless 5-step automated workflow designed for fast, engaging, and verified waste disposal.
          </p>
        </div>

        {/* 5-STEP HORIZONTAL CARDS PROCESS */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {steps.map((item) => (
            <div 
              key={item.step}
              className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-500/50 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-2xl font-mono font-extrabold text-blue-600">
                    {item.step}
                  </span>
                  <span className="text-2xl">{item.icon}</span>
                </div>
                <h3 className="text-xl font-bold font-display text-blue-950 mb-2 group-hover:text-blue-600 transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4 font-medium">
                  {item.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 text-[10px] font-mono text-emerald-700 font-bold uppercase tracking-widest">
                {item.highlight}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
