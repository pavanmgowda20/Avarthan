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
      desc: 'Link multiple AVARTHAN units across coastal shorelines to create a unified smart beach sustainability monitoring grid.'
    }
  ];

  return (
    <section className="py-24 bg-white text-slate-900 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-mono tracking-widest text-blue-700 uppercase bg-blue-100/80 px-4 py-1.5 rounded-full border border-blue-200 font-semibold shadow-sm">
            FUTURE ROADMAP
          </span>
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-blue-950 tracking-tight">
            WHERE AVARTHAN CAN GO NEXT
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
            Exploring future technological expansions beyond the prototype phase.
          </p>
        </div>

        {/* 6 ROADMAP CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {roadmap.map((item) => (
            <div 
              key={item.num}
              className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-500/50 shadow-sm hover:shadow-md transition-all duration-300 relative"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xl font-mono font-extrabold text-blue-600">
                  {item.num}
                </span>
                <span className="text-[10px] font-mono text-emerald-700 font-bold uppercase tracking-widest bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-300">
                  FUTURE CONCEPT
                </span>
              </div>

              <h3 className="text-lg font-bold font-display text-blue-950 mb-2">
                {item.title}
              </h3>

              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
