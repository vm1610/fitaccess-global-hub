
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const NavigationBar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav
      className="sticky top-0 z-50 border-b border-white/5 backdrop-blur-md"
      style={{ backgroundColor: 'rgba(10,15,30,0.85)' }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="text-2xl font-extrabold tracking-tight text-white">Fit</span>
            <span className="text-2xl font-extrabold tracking-tight text-indigo-400">Access</span>
            <span className="px-2 py-0.5 text-xs font-bold text-indigo-300 bg-indigo-500/15 border border-indigo-500/30 rounded-full">
              BETA
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center space-x-8">
            <a
              href="/#features"
              className="text-sm font-medium text-slate-400 hover:text-white transition-colors"
            >
              Features
            </a>
            <a
              href="/#disciplines"
              className="text-sm font-medium text-slate-400 hover:text-white transition-colors"
            >
              Disciplines
            </a>
            <a
              href="/#pricing"
              className="text-sm font-medium text-slate-400 hover:text-white transition-colors"
            >
              Pricing
            </a>
            <Link
              to="/partners"
              className="text-sm font-medium text-slate-400 hover:text-white transition-colors"
            >
              For Partners
            </Link>
          </div>

          {/* Desktop right buttons */}
          <div className="hidden md:flex items-center space-x-3">
            <Link
              to="/partner-login"
              className="px-4 py-2 text-sm font-semibold text-slate-300 border border-white/10 rounded-lg hover:border-white/20 hover:text-white transition-all"
            >
              Partner Login
            </Link>
            <a
              href="/#pricing"
              className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition-colors"
            >
              Get Started
            </a>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 text-slate-400 hover:text-white transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/5" style={{ backgroundColor: '#0a0f1e' }}>
          <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col space-y-4">
            <a
              href="/#features"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium text-slate-400 hover:text-white transition-colors"
            >
              Features
            </a>
            <a
              href="/#disciplines"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium text-slate-400 hover:text-white transition-colors"
            >
              Disciplines
            </a>
            <a
              href="/#pricing"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium text-slate-400 hover:text-white transition-colors"
            >
              Pricing
            </a>
            <Link
              to="/partners"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium text-slate-400 hover:text-white transition-colors"
            >
              For Partners
            </Link>
            <div className="pt-2 flex flex-col space-y-2 border-t border-white/5">
              <Link
                to="/partner-login"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2 text-sm font-semibold text-slate-300 border border-white/10 rounded-lg hover:text-white text-center transition-all"
              >
                Partner Login
              </Link>
              <a
                href="/#pricing"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition-colors text-center"
              >
                Get Started
              </a>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default NavigationBar;
