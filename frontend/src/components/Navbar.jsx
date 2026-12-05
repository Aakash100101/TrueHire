import React, { useState } from 'react';
import { ShieldCheck, Menu, X } from 'lucide-react';

export default function Navbar({ healthState, activeView = 'landing', onNavigateView }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleAnchorClick = (e, hash) => {
    closeMenu();
    if (activeView !== 'landing' && typeof onNavigateView === 'function') {
      e.preventDefault();
      onNavigateView('landing', hash);
    }
  };

  const isLoading = healthState?.loading;
  const isHealthy = !isLoading && healthState?.status === 'healthy';
  const isError = !isLoading && healthState?.status !== 'healthy';

  let statusText = 'Checking Status';
  let containerClasses = 'bg-slate-900/80 border-slate-800 text-slate-300';
  let dotClasses = 'bg-amber-400 animate-pulse';
  let tooltip = 'Checking backend health status...';

  if (isHealthy) {
    statusText = 'All Systems Operational';
    containerClasses = 'bg-emerald-950/40 border-emerald-500/20 text-emerald-300';
    dotClasses = 'bg-emerald-400 animate-pulse';
    tooltip = `All Systems Operational (${healthState?.latencyMs ?? 0}ms latency)`;
  } else if (isError) {
    statusText = 'Service Unavailable';
    containerClasses = 'bg-rose-950/40 border-rose-500/20 text-rose-300';
    dotClasses = 'bg-rose-400';
    tooltip = healthState?.error || 'Backend service unreachable';
  }

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800/80 bg-navy-950/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo & Tagline */}
        <a
          href="#"
          onClick={(e) => handleAnchorClick(e, '#')}
          className="flex items-center space-x-3 group"
        >
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-electric-500 to-electric-blue shadow-glow-sm group-hover:scale-105 transition-transform">
            <ShieldCheck className="w-6 h-6 text-white" />
            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-electric-cyan rounded-full animate-ping opacity-75" />
          </div>
          <div>
            <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-electric-400 bg-clip-text text-transparent">
              TruHire
            </span>
            <p className="text-[11px] text-slate-400 font-medium tracking-wide">
              Trust Beyond the Application.
            </p>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium text-slate-300">
          <a
            href="#features"
            onClick={(e) => handleAnchorClick(e, '#features')}
            className="hover:text-electric-400 transition-colors focus:outline-none focus:text-electric-400"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            onClick={(e) => handleAnchorClick(e, '#how-it-works')}
            className="hover:text-electric-400 transition-colors focus:outline-none focus:text-electric-400"
          >
            How It Works
          </a>
          <a
            href="#trust-privacy"
            onClick={(e) => handleAnchorClick(e, '#trust-privacy')}
            className="hover:text-electric-400 transition-colors focus:outline-none focus:text-electric-400"
          >
            Trust & Privacy
          </a>
          <a
            href="#apply"
            onClick={(e) => handleAnchorClick(e, '#apply')}
            className="px-3 py-1.5 rounded-lg bg-electric-500/15 hover:bg-electric-500/25 text-electric-300 border border-electric-500/30 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-electric-400"
          >
            Analyze Resume
          </a>
          <button
            type="button"
            onClick={() => {
              closeMenu();
              if (typeof onNavigateView === 'function') {
                onNavigateView(activeView === 'dashboard' ? 'landing' : 'dashboard');
              }
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors focus:outline-none focus:ring-2 focus:ring-electric-400 ${
              activeView === 'dashboard'
                ? 'bg-electric-600 text-white border-electric-400 shadow-glow-sm'
                : 'bg-navy-900/80 hover:bg-navy-850 text-slate-200 border-slate-700/80'
            }`}
          >
            Recruiter Dashboard
          </button>
        </nav>

        {/* Right side: System health status indicator */}
        <div className="hidden md:flex items-center">
          <div
            className={`flex items-center space-x-2 text-[11px] font-mono px-3 py-1.5 rounded-full border transition-colors duration-200 ${containerClasses}`}
            title={tooltip}
          >
            <span className={`w-2 h-2 rounded-full ${dotClasses}`} />
            <span className="font-medium">
              {statusText}
            </span>
          </div>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center space-x-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors focus:outline-none focus:ring-2 focus:ring-electric-400"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-800 bg-navy-950/95 backdrop-blur-xl px-4 pt-3 pb-6 space-y-3">
          <a
            href="#features"
            onClick={(e) => handleAnchorClick(e, '#features')}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/50"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            onClick={(e) => handleAnchorClick(e, '#how-it-works')}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/50"
          >
            How It Works
          </a>
          <a
            href="#trust-privacy"
            onClick={(e) => handleAnchorClick(e, '#trust-privacy')}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/50"
          >
            Trust & Privacy
          </a>
          <a
            href="#apply"
            onClick={(e) => handleAnchorClick(e, '#apply')}
            className="block px-3 py-2 rounded-lg text-sm font-semibold text-electric-300 bg-electric-500/10 border border-electric-500/20 hover:bg-electric-500/20"
          >
            Analyze Resume
          </a>
          <button
            type="button"
            onClick={() => {
              closeMenu();
              if (typeof onNavigateView === 'function') {
                onNavigateView(activeView === 'dashboard' ? 'landing' : 'dashboard');
              }
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold border transition-colors ${
              activeView === 'dashboard'
                ? 'bg-electric-600 text-white border-electric-400'
                : 'text-slate-200 bg-navy-900/80 border-slate-700/80 hover:text-white'
            }`}
          >
            Recruiter Dashboard
          </button>
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400 font-mono">
              System Status
            </span>
            <div className={`flex items-center space-x-1.5 text-xs font-mono px-2.5 py-1 rounded-full border transition-colors duration-200 ${containerClasses}`}>
              <span className={`w-2 h-2 rounded-full ${dotClasses}`} />
              <span className="font-medium">
                {statusText}
              </span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
