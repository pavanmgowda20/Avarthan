import React from 'react';

export function FinalCTA() {
  const handleScrollTo = (e, href) => {
    e.preventDefault();
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="py-24 bg-gradient-to-b from-ocean-950 via-slate-950 to-ocean-950 text-white relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-8">
        
        <div className="p-10 sm:p-16 rounded-3xl bg-gradient-to-br from-ocean-900/90 to-ocean-950 border border-cyan-500/30 shadow-2xl space-y-6 relative overflow-hidden">
          
          <div className="absolute top-0 right-0 w-80 h-80 bg-eco-500/10 rounded-full blur-3xl pointer-events-none" />

          <h2 className="text-3xl sm:text-5xl font-display font-extrabold tracking-tight leading-tight">
            WHAT IF THROWING WASTE AWAY<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-emerald-400 to-teal-300">
              COULD HELP CLEAN THE BEACH?
            </span>
          </h2>

          <p className="text-base sm:text-xl text-slate-300 max-w-2xl mx-auto font-normal">
            AVARTAN turns a simple disposal action into a smarter, more responsible interaction.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <a
              href="#simulation"
              onClick={(e) => handleScrollTo(e, '#simulation')}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-eco-500 via-teal-500 to-cyan-500 hover:from-eco-400 hover:to-cyan-400 text-slate-950 font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-eco-500/25 hover:shadow-cyan-500/40 transition-all transform hover:-translate-y-1 text-center"
            >
              TRY AVARTAN
            </a>

            <a
              href="#vision"
              onClick={(e) => handleScrollTo(e, '#vision')}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-sm uppercase tracking-wider transition-all text-center"
            >
              EXPLORE THE VISION
            </a>
          </div>

        </div>

      </div>
    </section>
  );
}
