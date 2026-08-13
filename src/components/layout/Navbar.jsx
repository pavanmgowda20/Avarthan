import React, { useState, useEffect } from 'react';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrolled(window.scrollY > 20);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', href: '#hero' },
    { label: 'Problem', href: '#problem' },
    { label: 'Vision', href: '#vision' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Features', href: '#features' },
    { label: 'Simulation', href: '#simulation' },
    { label: 'Impact', href: '#impact' },
  ];

  const handleScrollTo = (e, href) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 transform-gpu ${
      scrolled 
        ? 'py-3 bg-ocean-950/85 backdrop-blur-lg border-b border-slate-800/80 shadow-lg shadow-ocean-950/50' 
        : 'py-5 bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        
        {/* LOGO */}
        <a href="#hero" onClick={(e) => handleScrollTo(e, '#hero')} className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-eco-500 to-cyan-500 p-0.5 shadow-md shadow-eco-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-ocean-900 rounded-[10px] flex items-center justify-center">
              <span className="font-mono text-cyan-400 font-bold text-xl">A</span>
            </div>
          </div>
          <div>
            <span className="font-display font-extrabold text-2xl tracking-wider text-white group-hover:text-cyan-400 transition-colors">
              AVARTAN
            </span>
            <span className="block text-[10px] font-mono tracking-widest text-slate-400 uppercase -mt-1">
              AI SMART BIN
            </span>
          </div>
        </a>

        {/* DESKTOP NAV LINKS */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2 bg-ocean-900/60 p-1.5 rounded-full border border-slate-800 backdrop-blur-md">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => handleScrollTo(e, link.href)}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 rounded-full transition-all"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* RIGHT CTA BUTTON */}
        <div className="hidden sm:flex items-center gap-3">
          <a
            href="#simulation"
            onClick={(e) => handleScrollTo(e, '#simulation')}
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-eco-500 to-cyan-500 hover:from-eco-400 hover:to-cyan-400 text-slate-950 font-bold text-xs tracking-wider uppercase shadow-md shadow-eco-500/20 hover:shadow-cyan-500/30 transition-all transform hover:-translate-y-0.5"
          >
            TRY AVARTAN
          </a>
        </div>

        {/* MOBILE MENU TOGGLE BUTTON */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 focus:outline-none"
          aria-label="Toggle Navigation Menu"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            {mobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* MOBILE DRAWER MENU */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-ocean-950/95 border-b border-slate-800 backdrop-blur-xl px-4 pt-3 pb-6 space-y-3">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => handleScrollTo(e, link.href)}
              className="block px-4 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-800 hover:text-cyan-400"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#simulation"
            onClick={(e) => handleScrollTo(e, '#simulation')}
            className="block w-full text-center mt-2 px-5 py-3 rounded-xl bg-gradient-to-r from-eco-500 to-cyan-500 text-slate-950 font-bold text-xs uppercase tracking-wider"
          >
            TRY AVARTAN
          </a>
        </div>
      )}
    </header>
  );
}
