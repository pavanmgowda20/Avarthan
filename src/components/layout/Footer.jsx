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
    <footer className="bg-slate-100 border-t border-slate-200 text-slate-600 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          {/* Logo & Tagline */}
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 p-0.5">
                <div className="w-full h-full bg-white rounded-[6px] flex items-center justify-center">
                  <span className="font-mono text-blue-600 font-bold text-sm">A</span>
                </div>
              </div>
              <span className="font-display font-extrabold text-2xl text-blue-950 tracking-wider">
                AVARTHAN
              </span>
            </div>
            <p className="text-xs font-mono text-blue-600 uppercase tracking-widest font-semibold">
              AI-POWERED SMART WASTE BIN
            </p>
            <p className="text-xs text-slate-500 max-w-sm pt-1 font-medium">
              Designed for sustainable beach cleanliness.
            </p>
          </div>

          {/* Quick Links */}
          <nav className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleScrollTo(e, link.href)}
                className="hover:text-blue-600 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4 font-medium">
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span className="px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-700 font-semibold shadow-sm">
              Concept Prototype
            </span>
            <span>•</span>
            <span>Designed for sustainable beach cleanliness</span>
          </div>

          <p>© {new Date().getFullYear()} AVARTHAN Project. All rights reserved.</p>
        </div>

      </div>
    </footer>
  );
}
