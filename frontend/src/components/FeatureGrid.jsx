import React from 'react';
import { 
  FileCheck, 
  Cpu, 
  Binary, 
  ShieldAlert, 
  BarChart3, 
  Lock, 
  Sparkles 
} from 'lucide-react';

const features = [
  {
    icon: FileCheck,
    title: 'Multi-Format Resume Ingestion',
    description:
      'Extracts clean textual and structural content from PDF and DOCX applications via pdfplumber and python-docx, rejecting malicious payloads and corrupted files.',
    badge: 'Parser Pipeline',
    status: 'Available (Live In-Memory)',
  },
  {
    icon: Cpu,
    title: 'Explainable Writing Pattern Indicators',
    description:
      'Transparent pattern breakdown evaluating candidate text characteristics rather than forcing an opaque black-box verdict.',
    badge: 'Decision Support',
    status: 'Available (Live Analysis)',
  },
  {
    icon: Binary,
    title: 'Writing Pattern Analysis',
    description:
      'Evaluates sentence rhythm variation, vocabulary diversity, and repetitive phrasing characteristic of automated writing tools.',
    badge: 'Language Analysis',
    status: 'Available (Live Analysis)',
  },
  {
    icon: ShieldAlert,
    title: 'Form Bot & Spam Prevention',
    description:
      'Evaluates concealed honeypot traps, completion timing, and lightweight numeric interaction telemetry without blocking legitimate applicants.',
    badge: 'Antispam & Security',
    status: 'Available (Live Analysis)',
  },
  {
    icon: BarChart3,
    title: 'Recruiter Review Dashboard',
    description:
      'Provides talent teams with a unified view of candidate reviews, pattern breakdowns, and human decision tracking.',
    badge: 'Recruiter UI',
    status: 'Available (Live Dashboard)',
  },
  {
    icon: Lock,
    title: 'Secure Processing & Privacy',
    description:
      'Defensive upload validation, transient in-memory extraction, strict payload limits, and candidate privacy with zero retention for AI model training.',
    badge: 'Privacy & Safety',
    status: 'Design Specification',
  },
];

export default function FeatureGrid() {
  return (
    <section id="features" className="py-20 bg-navy-900/50 border-t border-slate-800/80 relative scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-electric-500/10 border border-electric-500/20 text-electric-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Platform Capabilities</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Engineered for Recruitment Integrity
          </h2>
          <p className="mt-4 text-base text-slate-400 leading-relaxed">
            TruHire bridges the gap between hiring volume and trust, combining safe resume parsing with transparent writing pattern indicators.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="glass-panel p-6 rounded-2xl hover:border-electric-500/40 hover:shadow-glow-sm transition-all duration-300 group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-electric-500/10 border border-electric-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Icon className="w-6 h-6 text-electric-400" />
                    </div>
                    <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-slate-800/90 text-slate-300 border border-slate-700">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-electric-300 transition-colors">
                    {item.title}
                  </h3>

                  <p className="text-sm text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-mono">Status:</span>
                  <span className="text-electric-400 font-mono font-medium text-[11px]">
                    {item.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
