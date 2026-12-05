import React from 'react';
import { ShieldCheck } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-navy-950 py-12 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800/80">
          
          {/* Brand & Purpose */}
          <div className="md:col-span-5">
            <div className="flex items-center space-x-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-electric-500 to-electric-blue flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <span className="font-extrabold text-lg text-white">TruHire</span>
            </div>
            <p className="text-sm font-medium text-electric-400 mb-2">
              Trust Beyond the Application.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              An AI-powered recruitment integrity platform providing transparent, explainable writing pattern indicators to help human recruiters make informed hiring decisions.
            </p>
          </div>

          {/* Quick Page Links */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-semibold uppercase text-slate-300 tracking-wider mb-3">
              Navigation
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#features" className="hover:text-electric-400 transition-colors">
                  Platform Features
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-electric-400 transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#trust-privacy" className="hover:text-electric-400 transition-colors">
                  Trust & Privacy
                </a>
              </li>
              <li>
                <a href="#architecture" className="hover:text-electric-400 transition-colors">
                  System Architecture
                </a>
              </li>
            </ul>
          </div>

          {/* Ethical AI Notice */}
          <div className="md:col-span-4 p-4 rounded-xl bg-navy-900/40 border border-slate-800">
            <h4 className="text-xs font-semibold uppercase text-slate-300 tracking-wider mb-2">
              Responsible Detection Principle
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              AI-writing pattern indicators are helpful signals, not definitive proof of AI use. They must never be used alone to reject an applicant. TruHire equips human recruiters with transparent context and strictly prohibits automated candidate disqualification.
            </p>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {CURRENT_YEAR} TruHire. Built for Recruitment Integrity.</p>
          <p className="text-[11px] text-slate-500">
            Empowering human recruiters with transparent, explainable decision support.
          </p>
        </div>

      </div>
    </footer>
  );
}
