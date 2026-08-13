import React from 'react';
import { Avartan3DViewer } from '../3d/Avartan3DViewer';
import { useAvartanSimulation } from '../../hooks/useAvartanSimulation';
import { WASTE_ITEMS } from '../../data/wasteTypes';
import { SimulationState } from '../../constants/simulation';

export function SimulationSection() {
  const {
    state,
    selectedWaste,
    recognitionResult,
    totalPoints,
    history,
    startDrag,
    detectInlet,
    leaveInlet,
    cancelDrag,
    dropIntoInlet,
    resetSimulation
  } = useAvartanSimulation();

  const isBusy = ![SimulationState.IDLE, SimulationState.DRAGGING, SimulationState.INLET_DETECTED].includes(state);

  return (
    <section id="simulation" className="py-24 bg-gradient-to-b from-ocean-950 via-slate-950 to-ocean-950 text-white relative">
      
      {/* Background neon glows */}
      <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-eco-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-mono tracking-widest text-emerald-400 uppercase bg-emerald-500/10 px-4 py-1.5 rounded-full border border-emerald-500/30">
            INTERACTIVE SIMULATION
          </span>
          <h2 className="text-3xl sm:text-6xl font-display font-extrabold tracking-tight text-white">
            EXPERIENCE <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">AVARTAN</span>
          </h2>
          <p className="text-base sm:text-xl text-slate-300 font-medium italic">
            "Don't just learn how it works. Try it."
          </p>
          <p className="text-sm text-slate-400 max-w-2xl mx-auto">
            Grab a 3D waste item from the left side and drag it directly into the AVARTAN inlet.
            Watch the internal AI camera scan it and the physical display update in real time.
          </p>
        </div>

        {/* SIMULATION CONTAINER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT: 3D Interactive Viewport — 8 columns */}
          <div className="lg:col-span-8">
            <Avartan3DViewer
              simulationState={state}
              selectedWaste={selectedWaste}
              recognitionResult={recognitionResult}
              totalPoints={totalPoints}
              onStartDrag={startDrag}
              onDetectInlet={detectInlet}
              onLeaveInlet={leaveInlet}
              onCancelDrag={cancelDrag}
              onDropIntoInlet={dropIntoInlet}
              wasteItems={WASTE_ITEMS}
              height="560px"
            />
          </div>

          {/* RIGHT: Minimal Control Panel — 4 columns */}
          <div className="lg:col-span-4 space-y-5">

            {/* Status Card */}
            <div className="p-5 rounded-2xl bg-ocean-900/80 border border-slate-800 backdrop-blur-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-white">
                  SIMULATION STATUS
                </h3>
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold uppercase border ${
                  state === SimulationState.IDLE ? 'text-slate-400 border-slate-700 bg-slate-900' :
                  state === SimulationState.SCANNING ? 'text-cyan-400 border-cyan-500 bg-cyan-500/10 animate-pulse' :
                  state === SimulationState.IDENTIFIED ? 'text-emerald-400 border-emerald-500 bg-emerald-500/10' :
                  state === SimulationState.REWARD ? 'text-emerald-400 border-emerald-500 bg-emerald-500/20 font-black' :
                  'text-cyan-300 border-cyan-500/50 bg-cyan-500/10'
                }`}>
                  {state}
                </span>
              </div>

              {/* Info rows */}
              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between text-slate-400">
                  <span>CURRENT ITEM</span>
                  <span className="text-white font-semibold">{selectedWaste ? selectedWaste.name : '—'}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>MATERIAL</span>
                  <span className="text-cyan-400 font-semibold">{selectedWaste ? selectedWaste.material : '—'}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>CLASSIFICATION</span>
                  <span className={`font-semibold ${recognitionResult ? (selectedWaste?.recyclable ? 'text-emerald-400' : 'text-rose-400') : 'text-slate-500'}`}>
                    {recognitionResult ? (selectedWaste?.recyclable ? 'RECYCLABLE' : 'NON-RECYCLABLE') : '—'}
                  </span>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="p-5 rounded-2xl bg-ocean-900/60 border border-slate-800 space-y-3">
              <h4 className="text-xs font-mono font-semibold text-slate-300 uppercase tracking-widest">
                HOW TO INTERACT
              </h4>
              <div className="space-y-2 text-xs text-slate-400">
                <p className="flex gap-2 items-start">
                  <span className="text-cyan-400 font-bold mt-0.5">1.</span>
                  <span>Grab a 3D waste item from the left side of the scene</span>
                </p>
                <p className="flex gap-2 items-start">
                  <span className="text-cyan-400 font-bold mt-0.5">2.</span>
                  <span>Drag it toward the green-lit waste inlet on the bin</span>
                </p>
                <p className="flex gap-2 items-start">
                  <span className="text-cyan-400 font-bold mt-0.5">3.</span>
                  <span>Release to drop — watch the AI camera scan it</span>
                </p>
                <p className="flex gap-2 items-start">
                  <span className="text-cyan-400 font-bold mt-0.5">4.</span>
                  <span>Read results on the physical bin display</span>
                </p>
              </div>
            </div>

            {/* Quick Insert Buttons (Mobile fallback / accessibility) */}
            <div className="p-5 rounded-2xl bg-ocean-900/60 border border-slate-800 space-y-3">
              <h4 className="text-xs font-mono font-semibold text-slate-300 uppercase tracking-widest">
                QUICK INSERT <span className="text-slate-500 font-normal">(tap to simulate)</span>
              </h4>
              <div className="grid grid-cols-1 gap-2">
                {WASTE_ITEMS.filter(w => w.recyclable).map(item => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      startDrag(item);
                      setTimeout(() => {
                        detectInlet();
                        setTimeout(() => dropIntoInlet(), 100);
                      }, 100);
                    }}
                    className={`w-full px-4 py-2.5 rounded-xl text-left text-xs font-medium border transition-all flex items-center justify-between ${
                      isBusy
                        ? 'bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed'
                        : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:border-cyan-500/50 hover:bg-ocean-900 cursor-pointer'
                    }`}
                  >
                    <span>{item.name}</span>
                    <span className="text-emerald-400 font-mono font-bold">+{item.rewardPoints}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Score & Reset */}
            <div className="p-5 rounded-2xl bg-ocean-900/80 border border-cyan-500/20 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1">
                    TOTAL REWARD POINTS
                  </span>
                  <span className="text-3xl font-extrabold font-mono text-emerald-400">
                    {totalPoints}
                    <span className="text-sm text-slate-400 font-normal ml-1">PTS</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={resetSimulation}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-300 border border-slate-700 hover:text-white transition-all cursor-pointer"
                >
                  RESET
                </button>
              </div>

              {/* Disposal history */}
              {history.length > 0 && (
                <div className="pt-3 border-t border-slate-800 space-y-1.5">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Recent:</span>
                  {history.slice(0, 4).map(h => (
                    <div key={h.id} className="flex justify-between text-[11px] font-mono text-slate-400">
                      <span>{h.item.name}</span>
                      <span className="text-emerald-400">+{h.points}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
