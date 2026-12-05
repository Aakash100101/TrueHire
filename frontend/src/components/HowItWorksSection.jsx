import React from 'react';
import { FileCheck, Sparkles, UserCheck, ArrowRight, AlertCircle } from 'lucide-react';

const steps = [
  {
    step: '01',
    icon: FileCheck,
    title: 'Resume Review',
    badge: 'Available Now',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    description:
      'Extract and organize information from a PDF or DOCX resume safely in memory without storing candidate files permanently on disk.',
    detail: 'Live In-Memory PDF & DOCX Parser',
  },
  {
    step: '02',
    icon: Sparkles,
    title: 'Writing Pattern Checks',
    badge: 'Planned Feature',
    badgeClass: 'bg-amber-400/10 text-amber-300 border-amber-400/30',
    description:
      'The system examines text structure to look for possible AI-like writing patterns, such as overly uniform sentence rhythm and repetitive formulaic phrasing.',
    detail: 'Linguistic Pattern Analysis Models',
  },
  {
    step: '03',
    icon: UserCheck,
    title: 'Clear Results',
    badge: 'Planned Feature',
    badgeClass: 'bg-amber-400/10 text-amber-300 border-amber-400/30',
    description:
      'Show detected patterns, explain their underlying reasons, and highlight what may need human recruiter review. Automated rejections are never allowed.',
    detail: 'Transparent Recruiter Decision Support',
  },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 bg-navy-950 relative border-t border-slate-800/80 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-electric-500/10 border border-electric-500/20 text-electric-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Workflow & Methodology</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            How TruHire Works
          </h2>
          <p className="mt-4 text-base text-slate-400 leading-relaxed">
            A transparent three-step workflow engineered to extract resume details, examine writing patterns, and provide clear results for human recruiters.
          </p>
        </div>

        {/* 3-Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="glass-panel p-6 rounded-2xl flex flex-col justify-between border border-slate-800 hover:border-electric-500/30 transition-all duration-300 relative group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-mono font-extrabold text-electric-400/80 group-hover:text-electric-300 transition-colors">
                      {item.step}
                    </span>
                    <div className="flex items-center space-x-2">
                      <span className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full border ${item.badgeClass}`}>
                        {item.badge}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-electric-500/10 border border-electric-500/20 flex items-center justify-center">
                        <Icon className="w-5 h-5 text-electric-400" />
                      </div>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-white mb-2 group-hover:text-electric-300 transition-colors">
                    {item.title}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800/80 text-[11px] font-mono text-slate-400 flex items-center justify-between">
                  <span>{item.detail}</span>
                  {index < steps.length - 1 && (
                    <ArrowRight className="hidden md:block w-3.5 h-3.5 text-slate-600 group-hover:text-electric-400 group-hover:translate-x-1 transition-all" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Responsible Principle Footer Callout */}
        <div className="mt-12 p-4 rounded-xl bg-navy-900/60 border border-slate-800 max-w-3xl mx-auto flex items-start space-x-3 text-xs text-slate-400">
          <AlertCircle className="w-4 h-4 text-electric-400 flex-shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Human Decision Authority:</strong> AI-writing pattern indicators are consultative guides, not definitive proof of AI use, and must never be used alone to reject an applicant. Final hiring decisions always remain with human recruiters.
          </p>
        </div>

      </div>
    </section>
  );
}
