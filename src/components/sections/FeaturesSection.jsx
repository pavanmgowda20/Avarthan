import React from 'react';

export function FeaturesSection() {
  const features = [
    {
      title: 'AI Waste Recognition',
      description: 'Computer-vision-based identification of waste materials using an internal camera lens.',
      badge: 'VISION AI',
      color: 'from-cyan-500 to-blue-500'
    },
    {
      title: 'Smart Display',
      description: 'Real-time feedback during the disposal process with step-by-step guidance.',
      badge: 'DISPLAY UI',
      color: 'from-teal-400 to-emerald-500'
    },
    {
      title: 'Reward-Based Disposal',
      description: 'Encourages responsible behavior through point incentives awarded instantly.',
      badge: 'INCENTIVES',
      color: 'from-emerald-500 to-green-600'
    },
    {
      title: 'Waste Classification',
      description: 'Identifies waste categories such as plastic, metal, and paper with high accuracy.',
      badge: 'MATERIAL SORT',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      title: 'User Engagement',
      description: 'Turns a simple disposal action into an interactive and rewarding beach experience.',
      badge: 'BEHAVIOR CHANGE',
      color: 'from-purple-500 to-indigo-500'
    },
    {
      title: 'Sustainability',
      description: 'Designed to encourage better waste disposal behavior and support cleaner coastal environments.',
      badge: 'COASTAL IMPACT',
      color: 'from-eco-500 to-teal-400'
    }
  ];

  return (
    <section id="features" className="py-24 bg-slate-50 text-slate-900 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-mono tracking-widest text-blue-700 uppercase bg-blue-100/80 px-4 py-1.5 rounded-full border border-blue-200 font-semibold shadow-sm">
            KEY CAPABILITIES
          </span>
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-blue-950 tracking-tight">
            CORE PRODUCT FEATURES
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Engineering hardware and software features designed for high-footfall coastal locations.
          </p>
        </div>

        {/* 6-CARD GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div 
              key={feature.title}
              className="p-8 rounded-3xl bg-white border border-slate-200 hover:border-blue-500/50 shadow-sm hover:shadow-md transition-all duration-300 relative group overflow-hidden"
            >
              <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] font-mono tracking-wider px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-bold border border-blue-200">
                  {feature.badge}
                </span>
              </div>

              <h3 className="text-xl font-bold font-display text-blue-950 mb-3 group-hover:text-blue-600 transition-colors">
                {feature.title}
              </h3>

              <p className="text-sm text-slate-600 leading-relaxed font-normal">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
