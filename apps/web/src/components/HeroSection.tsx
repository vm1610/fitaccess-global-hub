
import React from 'react';
import { Link } from 'react-router-dom';

const disciplines = [
  { emoji: '🧗', label: 'Climbing' },
  { emoji: '🥊', label: 'MMA' },
  { emoji: '🏊', label: 'Swimming' },
  { emoji: '🧘', label: 'Yoga' },
  { emoji: '🚴', label: 'Spin' },
  { emoji: '💪', label: 'HIIT' },
  { emoji: '🤸', label: 'Pilates' },
  { emoji: '🏋️', label: 'Gym' },
];

const HeroSection = () => {
  return (
    <section
      className="relative min-h-screen flex items-center overflow-hidden"
      style={{ backgroundColor: '#0a0f1e' }}
    >
      {/* Radial glow top-right */}
      <div
        className="pointer-events-none absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full opacity-20"
        style={{
          background:
            'radial-gradient(circle, #6366f1 0%, #8b5cf6 40%, transparent 70%)',
        }}
      />
      {/* Subtle bottom-left glow */}
      <div
        className="pointer-events-none absolute bottom-0 -left-48 w-[400px] h-[400px] rounded-full opacity-10"
        style={{
          background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 w-full">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left — copy */}
          <div>
            {/* Eyebrow badge */}
            <div className="inline-flex items-center px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mr-2" />
              <span className="text-xs font-semibold text-indigo-400 tracking-wider uppercase">
                Fitness Passport
              </span>
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-white leading-tight mb-6">
              One membership.
              <br />
              <span className="text-indigo-400">Every gym.</span>
              <br />
              Any city.
            </h1>

            <p className="text-lg text-slate-400 mb-10 max-w-xl leading-relaxed">
              FitAccess is the fitness passport for hybrid athletes. Climb, swim, box, flow — all on one monthly plan.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4 mb-10">
              <a
                href="/#pricing"
                className="px-6 py-3 text-base font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 transition-colors"
              >
                Get Started →
              </a>
              <Link
                to="/partners"
                className="px-6 py-3 text-base font-semibold text-slate-300 border border-white/10 rounded-xl hover:border-white/20 hover:text-white transition-all"
              >
                For Gym Owners
              </Link>
            </div>

            {/* Stat pills */}
            <div className="flex flex-wrap gap-3">
              {[
                'One QR Code',
                '8 Disciplines',
                'Cancel Anytime',
              ].map((stat) => (
                <span
                  key={stat}
                  className="px-4 py-1.5 rounded-full text-sm font-semibold text-slate-300 border border-white/10"
                  style={{ backgroundColor: '#0f172a' }}
                >
                  {stat}
                </span>
              ))}
            </div>
          </div>

          {/* Right — discipline emoji grid */}
          <div className="hidden lg:grid grid-cols-4 gap-3">
            {disciplines.map(({ emoji, label }) => (
              <div
                key={label}
                className="flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border border-white/5 hover:border-indigo-500/30 transition-all hover:bg-indigo-500/5 group"
                style={{ backgroundColor: '#0f172a' }}
              >
                <span className="text-3xl group-hover:scale-110 transition-transform duration-200">
                  {emoji}
                </span>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  {label}
                </span>
              </div>
            ))}
          </div>

          {/* Mobile discipline pills */}
          <div className="lg:hidden flex flex-wrap gap-2">
            {disciplines.map(({ emoji, label }) => (
              <span
                key={label}
                className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/5 text-sm font-medium text-slate-300"
                style={{ backgroundColor: '#0f172a' }}
              >
                <span>{emoji}</span>
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
