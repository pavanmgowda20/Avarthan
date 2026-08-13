import React from 'react';

export function VisionSection() {
  return (
    <section id="vision" className="py-24 bg-gradient-to-b from-slate-950 via-ocean-900 to-ocean-950 text-white relative overflow-hidden">
      
      {/* Background coastal ambient visual */}
      <div className="absolute inset-0 bg-dots-pattern opacity-30 pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-8">
        
        <span className="text-xs font-mono tracking-widest text-cyan-400 uppercase bg-cyan-500/10 px-4 py-1.5 rounded-full border border-cyan-500/30">
          LONG-TERM PURPOSE
        </span>

        <h2 className="text-3xl sm:text-5xl font-display font-extrabold tracking-tight">
          OUR VISION
        </h2>

        <div className="max-w-4xl mx-auto p-8 sm:p-14 rounded-3xl bg-ocean-900/60 border border-cyan-500/30 backdrop-blur-xl shadow-2xl relative">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-12 h-1 bg-gradient-to-r from-eco-400 to-cyan-400 rounded-full" />
          
          <p className="text-xl sm:text-3xl font-medium text-slate-100 leading-relaxed font-sans italic">
            "To create cleaner beaches and healthier marine ecosystems by making responsible waste disposal intelligent, engaging, and rewarding."
          </p>

          <div className="mt-8 flex justify-center items-center gap-6 text-xs font-mono text-slate-400 uppercase tracking-widest">
            <span>Intelligent Disposal</span>
            <span>•</span>
            <span>Engaging Experience</span>
            <span>•</span>
            <span>Cleaner Coasts</span>
          </div>
        </div>

      </div>
    </section>
  );
}
