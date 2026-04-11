
import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import HeroSection from '@/components/HeroSection';
import NavigationBar from '@/components/NavigationBar';

// ── How It Works ──────────────────────────────────────────────
const HOW_STEPS = [
  {
    emoji: '📱',
    title: 'Download',
    description: 'Get FitAccess on iOS or Android',
  },
  {
    emoji: '🏷️',
    title: 'Subscribe',
    description: 'Pick a plan. Flex, Active, or Unlimited.',
  },
  {
    emoji: '📲',
    title: 'Check In',
    description: 'Walk in, show your QR, train. That\'s it.',
  },
];

// ── Disciplines ───────────────────────────────────────────────
const DISCIPLINES = [
  { emoji: '🧗', name: 'Climbing', desc: 'Bouldering gyms & roped walls' },
  { emoji: '🥊', name: 'MMA', desc: 'BJJ, Muay Thai, boxing gyms' },
  { emoji: '🏊', name: 'Swimming', desc: 'Olympic pools & lap lanes' },
  { emoji: '🧘', name: 'Yoga', desc: 'Vinyasa, hot yoga, pilates' },
  { emoji: '🚴', name: 'Spin', desc: 'High-energy cycling studios' },
  { emoji: '💪', name: 'HIIT', desc: "Barry's-style interval training" },
  { emoji: '🤸', name: 'Pilates', desc: 'Reformer & mat studios' },
  { emoji: '🏋️', name: 'Gym', desc: 'Full-service fitness centres' },
];

// ── Pricing ───────────────────────────────────────────────────
const PLANS = [
  {
    name: 'Flex',
    price: '$12.99',
    period: '/mo',
    tagline: '4 check-ins — $3.25 per visit',
    popular: false,
    benefits: [
      '4 visits to any partner venue',
      'Gyms, yoga, climbing & more',
      'Cancel anytime, no contracts',
    ],
  },
  {
    name: 'Active',
    price: '$24.99',
    period: '/mo',
    tagline: '10 check-ins — $2.50 per visit',
    popular: true,
    benefits: [
      '10 visits to any partner venue',
      'All disciplines, no restrictions',
      'Cancel anytime, no contracts',
    ],
  },
  {
    name: 'Unlimited',
    price: '$44.99',
    period: '/mo',
    tagline: 'Go every day — less than one gym',
    popular: false,
    benefits: [
      'Unlimited visits, every venue',
      'All disciplines, no restrictions',
      'Cancel anytime, no contracts',
    ],
  },
];

// ── Component ─────────────────────────────────────────────────
const Index = () => {
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a0f1e' }}>
      <NavigationBar />

      {/* Section 1 — Hero */}
      <HeroSection />

      {/* Social proof ticker */}
      <div
        className="border-y border-white/5 overflow-hidden"
        style={{ backgroundColor: '#0d1424' }}
      >
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
          {[
            { emoji: '🧗', text: 'Bouldering' },
            { emoji: '🥊', text: 'Boxing / BJJ' },
            { emoji: '🏊', text: 'Swimming' },
            { emoji: '🧘', text: 'Yoga & Pilates' },
            { emoji: '🚴', text: 'Spin' },
            { emoji: '💪', text: 'HIIT & CrossFit' },
            { emoji: '🏋️', text: 'Weight Training' },
            { emoji: '🤸', text: 'Gymnastics' },
          ].map(({ emoji, text }) => (
            <span
              key={text}
              className="flex items-center gap-2 text-sm font-medium text-slate-400"
            >
              <span>{emoji}</span>
              {text}
            </span>
          ))}
        </div>
      </div>

      {/* Section 2 — How It Works */}
      <section id="features" style={{ backgroundColor: '#0f172a' }}>
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">
              How it works
            </span>
            <h2 className="mt-3 text-4xl font-bold text-white">
              Up and training in three steps
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {HOW_STEPS.map((step, i) => (
              <div
                key={step.title}
                className="relative p-8 rounded-2xl border border-white/5 hover:border-indigo-500/20 transition-colors"
                style={{ backgroundColor: '#1e293b' }}
              >
                <div className="text-4xl mb-4">{step.emoji}</div>
                <div className="text-xs font-semibold text-indigo-400 uppercase tracking-widest mb-2">
                  Step {i + 1}
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{step.title}</h3>
                <p className="text-slate-400 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3 — Disciplines */}
      <section id="disciplines" style={{ backgroundColor: '#0a0f1e' }}>
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">
              Disciplines
            </span>
            <h2 className="mt-3 text-4xl font-bold text-white">
              Train everything. Master nothing. Or master it all.
            </h2>
            <p className="mt-4 text-slate-400 max-w-xl mx-auto">
              One membership unlocks 8+ disciplines across our partner network.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {DISCIPLINES.map(({ emoji, name, desc }) => (
              <div
                key={name}
                className="group flex flex-col gap-3 p-6 rounded-2xl border border-white/5 hover:border-indigo-500/30 transition-all"
                style={{ backgroundColor: '#0f172a' }}
              >
                <span className="text-3xl group-hover:scale-110 transition-transform inline-block">
                  {emoji}
                </span>
                <div>
                  <div className="text-base font-bold text-white">{name}</div>
                  <div className="text-sm text-slate-400 mt-0.5">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4 — Pricing */}
      <section id="pricing" style={{ backgroundColor: '#0f172a' }}>
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">
              Pricing
            </span>
            <h2 className="mt-3 text-4xl font-bold text-white">
              Simple pricing. Serious access.
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`relative flex flex-col p-8 rounded-2xl border transition-all ${
                  plan.popular
                    ? 'border-indigo-500/50'
                    : 'border-white/5 hover:border-white/10'
                }`}
                style={{ backgroundColor: '#1e293b' }}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-3 py-1 text-xs font-bold text-white bg-indigo-600 rounded-full whitespace-nowrap">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="mb-6">
                  <div className="text-sm font-semibold text-slate-400 mb-1">{plan.name}</div>
                  <div className="flex items-end gap-1">
                    <span className="text-4xl font-extrabold text-white">{plan.price}</span>
                    <span className="text-slate-400 mb-1">{plan.period}</span>
                  </div>
                  <p className="text-sm text-slate-400 mt-2">{plan.tagline}</p>
                </div>

                <ul className="flex flex-col gap-3 mb-8 flex-1">
                  {plan.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-3 text-sm text-slate-300">
                      <Check className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                      {b}
                    </li>
                  ))}
                </ul>

                <a
                  href="/plans"
                  className={`block text-center px-6 py-3 rounded-xl text-sm font-semibold transition-colors ${
                    plan.popular
                      ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                      : 'border border-white/10 text-slate-300 hover:border-white/20 hover:text-white'
                  }`}
                >
                  Get Started
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5 — Partner CTA */}
      <section id="partners" style={{ backgroundColor: '#0a0f1e' }}>
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div
            className="relative rounded-2xl p-12 overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
              border: '1px solid rgba(99,102,241,0.3)',
            }}
          >
            {/* Background glow */}
            <div
              className="pointer-events-none absolute -top-20 -right-20 w-80 h-80 rounded-full opacity-20"
              style={{
                background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)',
              }}
            />

            <div className="relative z-10 max-w-2xl">
              <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">
                For gym owners
              </span>
              <h2 className="mt-3 text-3xl md:text-4xl font-bold text-white mb-4">
                Are you a gym owner? Join the FitAccess partner network.
              </h2>
              <p className="text-slate-400 mb-8 leading-relaxed">
                Tap into a growing network of traveling athletes. Earn predictable monthly revenue per credit redeemed, get discovered across cities, and onboard with zero integration cost.
              </p>
              <Link
                to="/partners"
                className="inline-block px-6 py-3 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 transition-colors"
              >
                Learn More & Apply →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="border-t border-white/5"
        style={{ backgroundColor: '#0f172a' }}
      >
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="flex flex-col md:flex-row justify-between gap-8">
            {/* Brand */}
            <div className="max-w-xs">
              <div className="flex items-center mb-3">
                <span className="text-xl font-extrabold text-white">Fit</span>
                <span className="text-xl font-extrabold text-indigo-400">Access</span>
              </div>
              <p className="text-sm text-slate-400">Your fitness passport, worldwide.</p>
            </div>

            {/* Links */}
            <div className="flex flex-wrap gap-x-8 gap-y-3">
              <Link
                to="/privacy"
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                to="/terms"
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                Terms of Service
              </Link>
              <Link
                to="/partners"
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                For Partners
              </Link>
              <Link
                to="/partner-login"
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                Partner Login
              </Link>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-white/5">
            <p className="text-sm text-slate-500">
              © 2026 FitAccess Inc. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
