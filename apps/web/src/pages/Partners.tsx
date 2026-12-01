
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import NavigationBar from '@/components/NavigationBar';

// ── Value Props ───────────────────────────────────────────────
const VALUE_PROPS = [
  {
    emoji: '💰',
    title: 'Earn More',
    description:
      'We pay you per check-in redeemed at your venue. Predictable, recurring revenue that scales with foot traffic.',
  },
  {
    emoji: '🌍',
    title: 'Get Discovered',
    description:
      'Appear on our map for athletes in your city and visiting from abroad. Zero marketing spend required.',
  },
  {
    emoji: '⚡',
    title: 'Zero Friction',
    description:
      'No integration. No hardware. One web dashboard, QR code scanning done. You\'re live within 48 hours.',
  },
];

// ── Partner Steps ─────────────────────────────────────────────
const PARTNER_STEPS = [
  {
    step: '01',
    title: 'Apply',
    description: 'Fill out the form below. We review within 48 hours.',
  },
  {
    step: '02',
    title: 'Get Listed',
    description: 'Your venue appears in the FitAccess app immediately.',
  },
  {
    step: '03',
    title: 'Get Paid',
    description: 'Check-ins at your venue = cash paid monthly. Simple.',
  },
];

const CATEGORIES = [
  { value: 'gym', label: 'Full-Service Gym' },
  { value: 'climbing', label: 'Climbing' },
  { value: 'yoga', label: 'Yoga / Pilates' },
  { value: 'mma', label: 'MMA / Martial Arts' },
  { value: 'swim', label: 'Swimming' },
  { value: 'spin', label: 'Spin / Cycling' },
  { value: 'pilates', label: 'Pilates' },
  { value: 'hiit', label: 'HIIT' },
];

const CAPACITIES = [
  { value: '<50', label: 'Less than 50 members' },
  { value: '50-200', label: '50 – 200 members' },
  { value: '200-500', label: '200 – 500 members' },
  { value: '500+', label: '500+ members' },
];

// ── Form state type ───────────────────────────────────────────
interface FormState {
  gym_name: string;
  city: string;
  country: string;
  category: string;
  contact_name: string;
  email: string;
  phone: string;
  monthly_capacity: string;
  notes: string;
}

const INITIAL: FormState = {
  gym_name: '',
  city: '',
  country: 'US',
  category: '',
  contact_name: '',
  email: '',
  phone: '',
  monthly_capacity: '',
  notes: '',
};

// ── Input helper ─────────────────────────────────────────────
const inputClass =
  'w-full px-4 py-3 rounded-xl text-sm text-white placeholder-slate-500 border border-white/5 focus:outline-none focus:border-indigo-500/50 transition-colors';
const inputStyle = { backgroundColor: '#0f172a' };

const Partners = () => {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const { error: insertError } = await supabase
      .from('partner_leads')
      .insert([
        {
          gym_name: form.gym_name,
          city: form.city,
          country: form.country,
          category: form.category,
          contact_name: form.contact_name,
          email: form.email,
          phone: form.phone || null,
          monthly_capacity: form.monthly_capacity ? Number(form.monthly_capacity) : null,
          notes: form.notes || null,
        },
      ]);

    setSubmitting(false);

    if (insertError) {
      setError('Something went wrong. Please try again or email us at partners@fitaccess.io');
    } else {
      setSuccess(true);
      setForm(INITIAL);
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a0f1e' }}>
      <NavigationBar />

      {/* ── Hero ── */}
      <section
        className="relative overflow-hidden"
        style={{ backgroundColor: '#0a0f1e' }}
      >
        <div
          className="pointer-events-none absolute -top-40 right-0 w-[600px] h-[600px] rounded-full opacity-15"
          style={{
            background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)',
          }}
        />
        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-24 pb-20 text-center">
          <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">
            Partner Programme
          </span>
          <h1 className="mt-4 text-5xl md:text-6xl font-extrabold text-white leading-tight">
            Grow your gym.
            <br />
            Join the FitAccess network.
          </h1>
          <p className="mt-6 text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Get discovered by thousands of traveling athletes. No marketing budget needed. You get paid for every visit.
          </p>
          <a
            href="#apply"
            className="inline-block mt-8 px-8 py-4 text-base font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 transition-colors"
          >
            Apply to Partner
          </a>
        </div>
      </section>

      {/* ── Value Props ── */}
      <section style={{ backgroundColor: '#0f172a' }}>
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="grid md:grid-cols-3 gap-6">
            {VALUE_PROPS.map(({ emoji, title, description }) => (
              <div
                key={title}
                className="p-8 rounded-2xl border border-white/5 hover:border-indigo-500/20 transition-colors"
                style={{ backgroundColor: '#1e293b' }}
              >
                <div className="text-4xl mb-4">{emoji}</div>
                <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
                <p className="text-slate-400 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works for partners ── */}
      <section style={{ backgroundColor: '#0a0f1e' }}>
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">
              How it works
            </span>
            <h2 className="mt-3 text-4xl font-bold text-white">
              Go live in 48 hours
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {PARTNER_STEPS.map(({ step, title, description }) => (
              <div
                key={step}
                className="p-8 rounded-2xl border border-white/5"
                style={{ backgroundColor: '#0f172a' }}
              >
                <div className="text-5xl font-extrabold text-indigo-600/30 mb-4 leading-none">
                  {step}
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
                <p className="text-slate-400">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Revenue estimate ── */}
      <section style={{ backgroundColor: '#0f172a' }}>
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div
            className="rounded-2xl p-10 border"
            style={{
              backgroundColor: '#1e293b',
              borderColor: 'rgba(99,102,241,0.2)',
            }}
          >
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">
              Revenue estimate
            </span>
            <h2 className="mt-3 text-3xl font-bold text-white mb-6">
              What could you earn?
            </h2>
            <p className="text-slate-300 text-lg mb-6">
              If <span className="text-white font-semibold">50 FitAccess athletes</span> visit your gym in a month — visits you'd never have gotten otherwise:
            </p>
            <div className="flex flex-wrap gap-4 items-center mb-6">
              <div
                className="flex items-center gap-3 px-6 py-4 rounded-xl border border-white/5"
                style={{ backgroundColor: '#0f172a' }}
              >
                <span className="text-2xl font-extrabold text-white">50</span>
                <span className="text-slate-400 text-sm">incremental visits</span>
              </div>
              <span className="text-slate-500 text-2xl font-light">×</span>
              <div
                className="flex items-center gap-3 px-6 py-4 rounded-xl border border-white/5"
                style={{ backgroundColor: '#0f172a' }}
              >
                <span className="text-2xl font-extrabold text-white">$2</span>
                <span className="text-slate-400 text-sm">per check-in</span>
              </div>
              <span className="text-slate-500 text-2xl font-light">=</span>
              <div
                className="flex items-center gap-3 px-6 py-4 rounded-xl"
                style={{
                  backgroundColor: 'rgba(99,102,241,0.15)',
                  border: '1px solid rgba(99,102,241,0.3)',
                }}
              >
                <span className="text-2xl font-extrabold text-indigo-300">$100</span>
                <span className="text-indigo-400 text-sm">additional revenue/month</span>
              </div>
            </div>
            <p className="text-sm text-slate-500">
              Exact rates vary by venue category. Discussed during onboarding — no surprises.
            </p>
          </div>
        </div>
      </section>

      {/* ── Partner Interest Form ── */}
      <section id="apply" style={{ backgroundColor: '#0a0f1e' }}>
        <div className="max-w-3xl mx-auto px-6 py-24">
          <div className="text-center mb-12">
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">
              Apply now
            </span>
            <h2 className="mt-3 text-4xl font-bold text-white">
              Partner Interest Form
            </h2>
            <p className="mt-4 text-slate-400">
              Fill this out and we'll review your application within 48 hours.
            </p>
          </div>

          {success ? (
            <div
              className="rounded-2xl p-10 border text-center"
              style={{
                backgroundColor: '#0f172a',
                borderColor: 'rgba(99,102,241,0.3)',
              }}
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-600/20 mb-4">
                <Check className="w-8 h-8 text-indigo-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Application received!</h3>
              <p className="text-slate-400">
                Thanks! We'll be in touch within 48 hours.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-white/5 p-8 space-y-5"
              style={{ backgroundColor: '#0f172a' }}
            >
              <div className="grid sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Gym Name <span className="text-indigo-400">*</span>
                  </label>
                  <input
                    name="gym_name"
                    required
                    value={form.gym_name}
                    onChange={handleChange}
                    placeholder="Peak Performance Club"
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    City <span className="text-indigo-400">*</span>
                  </label>
                  <input
                    name="city"
                    required
                    value={form.city}
                    onChange={handleChange}
                    placeholder="New York"
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Country
                  </label>
                  <input
                    name="country"
                    value={form.country}
                    onChange={handleChange}
                    placeholder="US"
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Category <span className="text-indigo-400">*</span>
                  </label>
                  <select
                    name="category"
                    required
                    value={form.category}
                    onChange={handleChange}
                    className={inputClass}
                    style={inputStyle}
                  >
                    <option value="" disabled>
                      Select a discipline
                    </option>
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Contact Name <span className="text-indigo-400">*</span>
                  </label>
                  <input
                    name="contact_name"
                    required
                    value={form.contact_name}
                    onChange={handleChange}
                    placeholder="Jane Smith"
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Email <span className="text-indigo-400">*</span>
                  </label>
                  <input
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="jane@mygym.com"
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Phone
                  </label>
                  <input
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+1 555 000 0000"
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Monthly Capacity
                  </label>
                  <select
                    name="monthly_capacity"
                    value={form.monthly_capacity}
                    onChange={handleChange}
                    className={inputClass}
                    style={inputStyle}
                  >
                    <option value="">Select range</option>
                    {CAPACITIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Any notes
                </label>
                <textarea
                  name="notes"
                  rows={4}
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Tell us about your gym, your typical client, anything relevant..."
                  className={inputClass}
                  style={inputStyle}
                />
              </div>

              {error && (
                <p className="text-sm text-red-400 bg-red-500/10 px-4 py-3 rounded-xl border border-red-500/20">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Submitting…' : 'Submit Application'}
              </button>
            </form>
          )}

          <p className="text-center text-sm text-slate-500 mt-8">
            Already a partner?{' '}
            <Link to="/partner-login" className="text-indigo-400 hover:text-indigo-300 transition-colors">
              Sign in to the partner dashboard →
            </Link>
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5" style={{ backgroundColor: '#0f172a' }}>
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row justify-between gap-6">
          <div>
            <span className="text-lg font-extrabold text-white">Fit</span>
            <span className="text-lg font-extrabold text-indigo-400">Access</span>
            <p className="text-sm text-slate-500 mt-1">Your fitness passport, worldwide.</p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 items-center">
            <Link to="/privacy" className="text-sm text-slate-400 hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="text-sm text-slate-400 hover:text-white transition-colors">Terms of Service</Link>
            <Link to="/" className="text-sm text-slate-400 hover:text-white transition-colors">Home</Link>
          </div>
        </div>
        <div className="border-t border-white/5 max-w-7xl mx-auto px-6 py-4">
          <p className="text-xs text-slate-600">© 2026 FitAccess Inc. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Partners;
