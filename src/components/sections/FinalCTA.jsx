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
    <section className="py-24 bg-gradient-to-b from-slate-50 via-sky-50 to-white text-slate-900 relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-8">
        
        <div className="p-10 sm:p-16 rounded-3xl bg-white border border-blue-200/80 shadow-2xl space-y-6 relative overflow-hidden">
          
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />

          <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-blue-950 tracking-tight leading-tight">
            WHAT IF THROWING WASTE AWAY<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-cyan-600 to-teal-600">
              COULD HELP CLEAN THE BEACH?
            </span>
          </h2>

          <p className="text-base sm:text-xl text-slate-600 max-w-2xl mx-auto font-medium">
            AVARTHAN turns a simple disposal action into a smarter, more responsible interaction.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <a
              href="#simulation"
              onClick={(e) => handleScrollTo(e, '#simulation')}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 hover:from-blue-700 hover:to-cyan-600 text-white font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all transform hover:-translate-y-1 text-center"
            >
              TRY AVARTHAN
            </a>

            <a
              href="#vision"
              onClick={(e) => handleScrollTo(e, '#vision')}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-blue-950 font-bold text-sm uppercase tracking-wider transition-all text-center shadow-sm"
            >
              EXPLORE THE VISION
            </a>
          </div>

        </div>

      </div>
    </section>
  );
}
