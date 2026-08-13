import React from 'react';

export function Footer() {
  const handleScrollTo = (e, href) => {
    e.preventDefault();
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinks = [
    { label: 'Home', href: '#hero' },
    { label: 'Problem', href: '#problem' },
    { label: 'Vision', href: '#vision' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Features', href: '#features' },
    { label: 'Simulation', href: '#simulation' },
    { label: 'Impact', href: '#impact' },
  ];

  return (
    <footer className="bg-ocean-950 border-t border-slate-800/80 text-slate-400 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          {/* Logo & Tagline */}
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-eco-500 to-cyan-500 p-0.5">
                <div className="w-full h-full bg-ocean-900 rounded-[6px] flex items-center justify-center">
                  <span className="font-mono text-cyan-400 font-bold text-sm">A</span>
                </div>
              </div>
              <span className="font-display font-extrabold text-2xl text-white tracking-wider">
                AVARTAN
              </span>
            </div>
            <p className="text-xs font-mono text-cyan-400 uppercase tracking-widest">
              AI-POWERED SMART WASTE BIN
            </p>
            <p className="text-xs text-slate-400 max-w-sm pt-1">
              Designed for sustainable beach cleanliness.
            </p>
          </div>

          {/* Quick Links */}
          <nav className="flex flex-wrap gap-4 text-xs font-medium text-slate-300">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleScrollTo(e, link.href)}
                className="hover:text-cyan-400 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300">
              Concept Prototype
            </span>
            <span>•</span>
            <span>Designed for sustainable beach cleanliness</span>
          </div>

          <p>© {new Date().getFullYear()} AVARTAN Project. All rights reserved.</p>
        </div>

      </div>
    </footer>
  );
}
