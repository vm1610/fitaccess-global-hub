
import React from 'react';
import { Link } from 'react-router-dom';
import NavigationBar from '@/components/NavigationBar';

const SECTIONS = [
  {
    title: 'Acceptance',
    content:
      'By accessing or using FitAccess (the "Service"), you agree to be bound by these Terms of Service. If you do not agree to all of the terms, you may not use the Service. These terms apply to all visitors, users, and others who access the Service.',
  },
  {
    title: 'Description of Service',
    content:
      'FitAccess is a fitness passport platform that provides members with access to a network of partner gyms, studios, and fitness venues via a monthly subscription. Access is granted through a unique QR code generated per member. FitAccess does not own or operate any partner venues.',
  },
  {
    title: 'Subscriptions & Billing',
    content:
      'FitAccess offers monthly subscription plans (Starter, Explorer, Unlimited). Subscriptions renew automatically at the end of each billing period. Charges are processed via Stripe. No refunds are issued after a billing period has commenced. You may cancel your subscription at any time; cancellation takes effect at the end of the current billing cycle. We reserve the right to change pricing with 30 days\' notice.',
  },
  {
    title: 'Acceptable Use',
    content:
      'You agree not to: (a) share your QR code with others; (b) attempt to circumvent credit limits or check-in restrictions; (c) use the Service for any unlawful purpose; (d) interfere with or disrupt the integrity or performance of the Service. Violation of these terms may result in immediate account termination without refund.',
  },
  {
    title: 'Partner Venues',
    content:
      'FitAccess is a booking and access platform. We are not responsible for the quality, safety, cleanliness, or availability of any partner venue. Partner venues are independently owned and operated. Any disputes with a venue must be resolved directly with that venue. FitAccess does not guarantee the continuous availability of any specific venue.',
  },
  {
    title: 'Termination',
    content:
      'We may suspend or terminate your account at our sole discretion if we believe you have violated these Terms. You may terminate your account at any time through the app settings. Upon termination, your right to use the Service ceases immediately. Provisions of these Terms that by their nature should survive termination shall do so.',
  },
  {
    title: 'Limitation of Liability',
    content:
      'To the fullest extent permitted by law, FitAccess and its affiliates, directors, employees, and agents shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or goodwill, arising from your use of the Service. Our total liability to you for any claim arising from the Service shall not exceed the amount you paid to FitAccess in the three months preceding the event giving rise to liability.',
  },
  {
    title: 'Contact',
    content:
      'For legal enquiries or questions about these Terms, contact us at legal@fitaccess.io. We aim to respond within 5 business days.',
  },
];

const Terms = () => {
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a0f1e' }}>
      <NavigationBar />

      <div className="max-w-3xl mx-auto px-6 py-24">
        {/* Header */}
        <div className="mb-16">
          <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">
            Legal
          </span>
          <h1 className="mt-3 text-4xl font-extrabold text-white">Terms of Service</h1>
          <p className="mt-4 text-slate-400">
            Effective date: <span className="text-slate-300 font-medium">April 2026</span>
          </p>
          <p className="mt-4 text-slate-400 leading-relaxed">
            Please read these Terms of Service carefully before using FitAccess. By using the Service you agree to these terms.
          </p>
        </div>

        {/* Sections */}
        <div className="space-y-6">
          {SECTIONS.map(({ title, content }, i) => (
            <div
              key={title}
              className="p-8 rounded-2xl border border-white/5"
              style={{ backgroundColor: '#0f172a' }}
            >
              <div className="flex items-start gap-4">
                <span className="text-2xl font-extrabold text-indigo-600/30 leading-none shrink-0 mt-0.5">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h2 className="text-lg font-bold text-white mb-3">{title}</h2>
                  <p className="text-sm text-slate-400 leading-relaxed">{content}</p>
                </div>
              </div>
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

export default Terms;
