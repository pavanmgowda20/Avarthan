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

  const getStageProgress = () => {
    const stages = [
      SimulationState.IDLE,
      SimulationState.DRAGGING,
      SimulationState.INLET_DETECTED,
      SimulationState.INSERTING,
      SimulationState.SCANNING,
      SimulationState.IDENTIFIED,
      SimulationState.REWARD,
      SimulationState.DISPOSED,
      SimulationState.COMPLETE
    ];
    const idx = stages.indexOf(state);
    return Math.max(0, idx);
  };

  return (
    <section id="simulation" className="py-24 bg-gradient-to-b from-white via-sky-50/50 to-white text-slate-900 relative overflow-hidden">
      
      {/* Background effects */}
      <div className="absolute top-0 left-0 w-full h-full bg-grid-pattern opacity-10 pointer-events-none" />
      <div className="absolute top-1/3 left-1/4 w-[500px] h-[500px] bg-blue-400/8 rounded-full blur-[180px] pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/4 w-[500px] h-[500px] bg-cyan-400/8 rounded-full blur-[180px] pointer-events-none" />
      <div className="absolute top-20 right-10 w-32 h-32 bg-emerald-400/5 rounded-full blur-[80px] pointer-events-none animate-pulse" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-5">
          <span className="inline-flex items-center gap-2 text-xs font-mono tracking-widest text-blue-700 uppercase bg-blue-100/80 px-5 py-2 rounded-full border border-blue-200 font-semibold shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
            INTERACTIVE 3D SIMULATION
          </span>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-display font-extrabold tracking-tight text-blue-950 leading-tight">
            EXPERIENCE <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-700 via-cyan-600 to-teal-600">AVARTHAN</span>
          </h2>
          <p className="text-base sm:text-xl text-slate-700 font-medium italic max-w-xl mx-auto">
            "Don't just learn how it works — try it yourself."
          </p>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed font-medium">
            Grab a 3D waste item from the left and drag it into the Avarthan inlet.
            Watch the AI camera scan, identify, and reward you in real time.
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
              height="600px"
            />
          </div>

          {/* RIGHT: Control Panel — 4 columns */}
          <div className="lg:col-span-4 space-y-4">

            {/* Status Card */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-sm text-blue-950 uppercase tracking-wide">
                  Simulation Status
                </h3>
                <span className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase border transition-all duration-300 ${
                  state === SimulationState.IDLE ? 'text-slate-600 border-slate-300 bg-slate-100' :
                  state === SimulationState.SCANNING ? 'text-blue-700 border-blue-400 bg-blue-50 animate-pulse shadow-sm' :
                  state === SimulationState.IDENTIFIED ? 'text-emerald-700 border-emerald-400 bg-emerald-50 shadow-sm' :
                  state === SimulationState.REWARD ? 'text-emerald-700 border-emerald-400 bg-emerald-100 font-black shadow-md' :
                  'text-blue-700 border-blue-300 bg-blue-50'
                }`}>
                  {state}
                </span>
              </div>

              {/* Progress stages */}
              <div className="flex gap-0.5">
                {[...Array(9)].map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                      i <= getStageProgress()
                        ? 'bg-gradient-to-r from-blue-600 to-emerald-500'
                        : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>

              {/* Info rows */}
              <div className="space-y-2.5 text-xs font-mono">
                <div className="flex justify-between items-center text-slate-600">
                  <span className="uppercase tracking-wider">Current Item</span>
                  <span className="text-slate-900 font-bold">{selectedWaste ? selectedWaste.name : '—'}</span>
                </div>
                <div className="flex justify-between items-center text-slate-600">
                  <span className="uppercase tracking-wider">Material</span>
                  <span className="text-blue-700 font-bold">{selectedWaste ? selectedWaste.material : '—'}</span>
                </div>
                <div className="flex justify-between items-center text-slate-600">
                  <span className="uppercase tracking-wider">Classification</span>
                  <span className={`font-bold ${recognitionResult ? (selectedWaste?.recyclable ? 'text-emerald-600' : 'text-rose-600') : 'text-slate-400'}`}>
                    {recognitionResult ? (selectedWaste?.recyclable ? '♻ RECYCLABLE' : '✕ NON-RECYCLABLE') : '—'}
                  </span>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md space-y-3">
              <h4 className="text-[11px] font-mono font-semibold text-slate-700 uppercase tracking-widest flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                How to Interact
              </h4>
              <div className="space-y-2.5 text-xs text-slate-600 font-medium">
                {[
                  'Grab a 3D waste item from the left side',
                  'Drag it toward the circular inlet on the bin',
                  'Release to drop — watch the AI camera scan it',
                  'See results on the bin touchscreen display'
                ].map((step, i) => (
                  <p key={i} className="flex gap-2 items-start group">
                    <span className="text-blue-600 font-bold mt-0.5 font-mono w-4 text-right flex-shrink-0">{i + 1}.</span>
                    <span className="group-hover:text-blue-900 transition-colors">{step}</span>
                  </p>
                ))}
              </div>
            </div>

            {/* Quick Insert Buttons */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md space-y-3">
              <h4 className="text-[11px] font-mono font-semibold text-slate-700 uppercase tracking-widest flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                Quick Insert <span className="text-slate-400 font-normal">(tap to simulate)</span>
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
                    className={`w-full px-4 py-2.5 rounded-xl text-left text-xs font-semibold border transition-all duration-200 flex items-center justify-between group ${
                      isBusy
                        ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-blue-500 hover:bg-blue-50 hover:shadow-sm cursor-pointer active:scale-[0.98]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.colorHex }} />
                      {item.name}
                    </span>
                    <span className="text-emerald-600 font-mono font-bold group-hover:text-emerald-700">+{item.rewardPoints}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Score & Reset */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-md space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold mb-1">
                    Total Reward Points
                  </span>
                  <span className="text-3xl font-extrabold font-mono text-emerald-600 tracking-tight">
                    {totalPoints}
                    <span className="text-sm text-slate-500 font-normal ml-1.5">PTS</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={resetSimulation}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-mono text-slate-700 border border-slate-300 font-semibold transition-all cursor-pointer active:scale-95 shadow-sm"
                >
                  ↻ RESET
                </button>
              </div>

              {/* Disposal history */}
              {history.length > 0 && (
                <div className="pt-3 border-t border-slate-200 space-y-1.5">
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold">Recent Activity:</span>
                  {history.slice(0, 5).map(h => (
                    <div key={h.id} className="flex justify-between text-[11px] font-mono text-slate-600 font-medium">
                      <span className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {h.item.name}
                      </span>
                      <span className="text-emerald-600 font-bold">+{h.points}</span>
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
