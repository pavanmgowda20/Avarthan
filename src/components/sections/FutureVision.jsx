import React from 'react';

export function FutureVision() {
  const roadmap = [
    {
      num: '01',
      title: 'REAL AI VISION',
      desc: 'Deploy custom-trained TensorFlow/PyTorch edge models for real-time offline material recognition inside bin camera hardware.'
    },
    {
      num: '02',
      title: 'SMART REWARD ACCOUNT',
      desc: 'Allow visitors to sync points via QR codes or mobile wallet accounts for local store discounts and beach perks.'
    },
    {
      num: '03',
      title: 'WASTE ANALYTICS',
      desc: 'Dashboard to track waste classification breakdown, peak disposal hours, and seasonal plastic accumulation trends.'
    },
    {
      num: '04',
      title: 'SMART COLLECTION ALERTS',
      desc: 'IoT fill-level sensors to alert municipal cleaning trucks precisely when internal compartments reach capacity.'
    },
    {
      num: '05',
      title: 'MULTI-COMPARTMENT SORTING',
      desc: 'Internal automated robotic divert mechanism to automatically separate plastics, metals, and paper into distinct bins.'
    },
    {
      num: '06',
      title: 'CONNECTED BEACH NETWORK',
      desc: 'Link multiple AVARTAN units across coastal shorelines to create a unified smart beach sustainability monitoring grid.'
    }
  ];

  return (
    <section className="py-24 bg-ocean-950 text-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-mono tracking-widest text-cyan-400 uppercase bg-cyan-500/10 px-4 py-1.5 rounded-full border border-cyan-500/30">
            FUTURE ROADMAP
          </span>
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold tracking-tight">
            WHERE AVARTAN CAN GO NEXT
          </h2>
          <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
            Exploring future technological expansions beyond the prototype phase.
          </p>
        </div>

        {/* 6 ROADMAP CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {roadmap.map((item) => (
            <div 
              key={item.num}
              className="p-6 rounded-2xl bg-ocean-900/60 border border-slate-800 hover:border-cyan-500/40 transition-all duration-300 relative"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xl font-mono font-extrabold text-cyan-400">
                  {item.num}
                </span>
                <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                  FUTURE CONCEPT
                </span>
              </div>

              <h3 className="text-lg font-bold font-display text-white mb-2">
                {item.title}
              </h3>

              <p className="text-xs text-slate-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
