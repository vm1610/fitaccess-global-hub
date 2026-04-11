
import React from 'react';
import { Link } from 'react-router-dom';
import NavigationBar from '@/components/NavigationBar';

const SECTIONS = [
  {
    title: 'What we collect',
    content: [
      'Email address and name — provided during account registration.',
      'Location data — used to surface nearby partner venues when you permit it.',
      'Device ID — used for QR code generation and session management.',
      'Usage data — check-in history and discipline preferences to personalise your experience.',
    ],
  },
  {
    title: 'How we use it',
    content: [
      'Authentication — to create and maintain your FitAccess account.',
      'Venue matching — to show relevant partner gyms based on your location and plan.',
      'Billing — processed securely via Stripe. We never store card details directly.',
      'Product improvement — aggregate, anonymised data helps us improve the platform.',
    ],
  },
  {
    title: 'Data storage',
    content: [
      'All data is stored on Supabase infrastructure located in the United States.',
      'Data at rest is encrypted using AES-256. Data in transit uses TLS 1.2+.',
      'Backups are retained for 30 days and are also encrypted.',
    ],
  },
  {
    title: 'Third parties',
    content: [
      'Stripe — payment processing. Subject to Stripe\'s own privacy policy.',
      'Supabase — database and authentication infrastructure.',
      'We do not sell your personal data to third parties under any circumstances.',
    ],
  },
  {
    title: 'Your rights',
    content: [
      'Delete your account — you may request full deletion of your account and associated data at any time from the app settings.',
      'Data export — you may request a copy of your personal data by emailing us.',
      'Correction — you may update your name or email from the profile screen.',
      'Opt out — you may opt out of non-essential communications at any time.',
    ],
  },
  {
    title: 'Contact',
    content: [
      'For privacy-related enquiries, email us at privacy@fitaccess.io.',
      'We aim to respond to all requests within 5 business days.',
    ],
  },
];

const Privacy = () => {
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a0f1e' }}>
      <NavigationBar />

      <div className="max-w-3xl mx-auto px-6 py-24">
        {/* Header */}
        <div className="mb-16">
          <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">
            Legal
          </span>
          <h1 className="mt-3 text-4xl font-extrabold text-white">Privacy Policy</h1>
          <p className="mt-4 text-slate-400">
            Effective date: <span className="text-slate-300 font-medium">April 2026</span>
          </p>
          <p className="mt-4 text-slate-400 leading-relaxed">
            FitAccess ("we", "us", "our") is committed to protecting your personal information. This Privacy Policy explains what we collect, how we use it, and the choices you have.
          </p>
        </div>

        {/* Sections */}
        <div className="space-y-10">
          {SECTIONS.map(({ title, content }) => (
            <div
              key={title}
              className="p-8 rounded-2xl border border-white/5"
              style={{ backgroundColor: '#0f172a' }}
            >
              <h2 className="text-lg font-bold text-white mb-4">{title}</h2>
              <ul className="space-y-3">
                {content.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-400 leading-relaxed">
                    <span className="mt-1.5 w-1 h-1 rounded-full bg-indigo-500 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Back link */}
        <div className="mt-12">
          <Link to="/" className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors">
            ← Back to home
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/5" style={{ backgroundColor: '#0f172a' }}>
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row justify-between gap-4">
          <div className="flex items-center gap-1">
            <span className="text-base font-extrabold text-white">Fit</span>
            <span className="text-base font-extrabold text-indigo-400">Access</span>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link to="/privacy" className="text-sm text-slate-400 hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="text-sm text-slate-400 hover:text-white transition-colors">Terms of Service</Link>
            <Link to="/partners" className="text-sm text-slate-400 hover:text-white transition-colors">For Partners</Link>
          </div>
        </div>
        <div className="border-t border-white/5 max-w-7xl mx-auto px-6 py-3">
          <p className="text-xs text-slate-600">© 2026 FitAccess Inc. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Privacy;
