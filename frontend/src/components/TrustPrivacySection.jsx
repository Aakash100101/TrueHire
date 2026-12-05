import React from 'react';
import { ShieldCheck, Lock, Users, AlertTriangle, EyeOff, Scale } from 'lucide-react';

const pillars = [
  {
    icon: Scale,
    title: 'No Algorithmic Disqualification',
    description:
      'TruHire strictly prohibits automatic rejections. Writing pattern indicators are consultative guides intended to assist recruiter review, never to replace professional human decision-making.',
  },
  {
    icon: AlertTriangle,
    title: 'Inherent Detection Limitations',
    description:
      'No statistical or machine learning model can determine authorship with 100% certainty. Clean writing styles, standard template usage, and non-native English fluency can all influence pattern indicators.',
  },
  {
    icon: EyeOff,
    title: 'Privacy-First Architecture',
    description:
      'Candidate submissions are processed transiently in memory for feature extraction. We enforce strict size caps, strip dangerous macros, and never use applicant documents to train public AI models.',
  },
  {
    icon: Users,
    title: 'Ethical & Accessible Review',
    description:
      'We advocate for structured human follow-ups (such as technical conversations or work-sample assessments) rather than discarding applicants based on statistical anomalies.',
  },
];

export default function TrustPrivacySection() {
  return (
    <section id="trust-privacy" className="py-20 bg-navy-900/60 relative border-t border-slate-800/80 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-electric-500/10 border border-electric-500/20 text-electric-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Ethical AI & Compliance</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Trust, Privacy, and Human Oversight
          </h2>
          <p className="mt-4 text-base text-slate-400 leading-relaxed">
            Responsible recruitment integrity requires algorithmic transparency, candidate data protection, and an unwavering commitment to human-in-the-loop decisions.
          </p>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-electric-500/30 transition-all duration-300"
              >
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-electric-500/10 border border-electric-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                    <Icon className="w-6 h-6 text-electric-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Responsible Detection Banner */}
        <div className="mt-10 p-6 rounded-2xl bg-electric-500/5 border border-electric-500/20 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <Lock className="w-6 h-6 text-electric-400 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-white">Our Responsible Detection Commitment</h4>
              <p className="text-xs text-slate-400 mt-0.5">
                TruHire is designed to foster fair hiring practices and combat spam bots—not to penalize candidates who use writing assistance or grammar tools.
              </p>
            </div>
          </div>
          <a
            href="#apply"
            className="px-4 py-2 rounded-lg bg-electric-500/20 hover:bg-electric-500/30 text-electric-300 border border-electric-500/30 text-xs font-semibold whitespace-nowrap transition-all"
          >
            Try Live Resume Check
          </a>
        </div>

      </div>
    </section>
  );
}
