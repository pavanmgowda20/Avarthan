import React, { useState } from 'react';
import { Avartan3DViewer } from '../3d/Avartan3DViewer';
import { SimulationState } from '../../constants/simulation';

export function ProductIntro() {
  const [activeCallout, setActiveCallout] = useState(0);

  const callouts = [
    {
      id: 'camera',
      title: '01 — AI VISION CAMERA',
      subtitle: 'INSIDE WASTE INLET',
      description: 'The camera is positioned strictly INSIDE the waste inlet to scan incoming waste as it enters. Two IR LED lights flank the lens for low-light recognition.',
      badgeColor: 'border-cyan-500 text-cyan-400',
    },
    {
      id: 'display',
      title: '02 — SMART DISPLAY',
      subtitle: 'REAL-TIME FEEDBACK',
      description: 'A physical LCD screen on the bin front shows scanning status, waste classification, recyclability, and reward points dynamically.',
      badgeColor: 'border-emerald-500 text-emerald-400',
    },
    {
      id: 'inlet',
      title: '03 — SMART WASTE INLET',
      subtitle: 'GREEN-LIT APERTURE',
      description: 'Designed with green LED trim to guide users. The inlet aligns waste directly with the internal AI camera for accurate recognition.',
      badgeColor: 'border-teal-500 text-teal-300',
    },
    {
      id: 'reward',
      title: '04 — REWARD SYSTEM',
      subtitle: 'POINT ACCUMULATION',
      description: 'Encourages responsible disposal by awarding point incentives displayed on the physical bin screen for every verified recyclable item.',
      badgeColor: 'border-amber-500 text-amber-400',
    }
  ];

  return (
    <section id="what-is-avarthan" className="py-24 bg-slate-50 text-slate-900 relative overflow-hidden">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-mono tracking-widest text-blue-700 uppercase bg-blue-100/80 px-4 py-1.5 rounded-full border border-blue-200 font-semibold shadow-sm">
            PRODUCT OVERVIEW
          </span>
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-blue-950 tracking-tight">
            WHAT IS AVARTHAN?
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            AVARTHAN is a smart waste bin concept that uses computer vision to identify the type of waste a user inserts. It provides immediate feedback through an interactive display and rewards responsible disposal with points.
          </p>
        </div>

        {/* 3D MODEL & CALLOUTS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* LEFT: 3D MODEL */}
          <div className="lg:col-span-7 relative">
            <Avartan3DViewer
              simulationState={SimulationState.IDLE}
              totalPoints={0}
              wasteItems={[]}
              height="480px"
            />
          </div>

          {/* RIGHT: CALLOUT CARDS */}
          <div className="lg:col-span-5 space-y-4">
            {callouts.map((callout, index) => (
              <div
                key={callout.id}
                onClick={() => setActiveCallout(index)}
                className={`p-5 rounded-2xl border transition-all duration-300 cursor-pointer ${
                  activeCallout === index
                    ? 'bg-white border-blue-500 shadow-xl shadow-blue-900/10 scale-[1.02]'
                    : 'bg-white/80 border-slate-200 hover:border-slate-300 shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs font-mono font-bold tracking-wider px-2.5 py-0.5 rounded-md border ${callout.badgeColor}`}>
                    {callout.title}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 font-semibold">
                    {callout.subtitle}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed font-medium">
                  {callout.description}
                </p>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
