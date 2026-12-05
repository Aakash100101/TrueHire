import React from 'react';
import { Layers, Database, Check, Server, Code2 } from 'lucide-react';

export default function ArchitectureSection() {
  return (
    <section id="architecture" className="py-20 bg-navy-950 relative border-t border-slate-800 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-electric-500/10 border border-electric-500/20 text-electric-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Layers className="w-3.5 h-3.5" />
            <span>Technical Foundation & Roadmap</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            System Architecture
          </h2>
          <p className="mt-4 text-base text-slate-400 leading-relaxed">
            Engineered with a clean separation of concerns across client presentation, asynchronous API routing, document processing, and persistent storage.
          </p>
        </div>

        {/* 3-Tier Pipeline Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Frontend Layer */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-electric-500/10 border border-electric-500/20 flex items-center justify-center">
                <Code2 className="w-5 h-5 text-electric-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Client Presentation Tier</h3>
                <span className="text-xs text-slate-400 font-mono">React 19 + Vite + Tailwind CSS</span>
              </div>
            </div>
            <ul className="space-y-3 text-xs text-slate-300">
              <li className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>Available Now:</strong> Responsive landing page with dark navy theme and glassmorphism</span>
              </li>
              <li className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>Available Now:</strong> Real-time backend health probe measuring roundtrip API latency</span>
              </li>
              <li className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>Available Now (Step 1):</strong> Candidate application intake form with in-memory PDF/DOCX file upload</span>
              </li>
              <li className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>Available Now (Phase 2C):</strong> Concealed honeypot trap & lightweight numeric interaction telemetry</span>
              </li>
            </ul>
          </div>

          {/* Backend & Security Layer */}
          <div className="glass-panel-glow p-6 rounded-2xl border border-electric-500/30">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-electric-cyan/10 border border-electric-cyan/30 flex items-center justify-center">
                <Server className="w-5 h-5 text-electric-cyan" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">API & Analysis Tier</h3>
                <span className="text-xs text-slate-400 font-mono">FastAPI + Python 3.13 + Uvicorn</span>
              </div>
            </div>
            <ul className="space-y-3 text-xs text-slate-300">
              <li className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>Available Now:</strong> Asynchronous REST endpoints (<code className="text-electric-400 font-mono">/health</code>, <code className="text-electric-400 font-mono">/api/v1/applications/submit</code>)</span>
              </li>
              <li className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>Available Now (Step 1):</strong> Safe in-memory document parsing pipeline (<code className="text-electric-400 font-mono">pdfplumber</code>, <code className="text-electric-400 font-mono">python-docx</code>)</span>
              </li>
              <li className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>Available Now:</strong> Automated unit test suite with Pytest and Starlette TestClient (45 tests)</span>
              </li>
              <li className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>Available Now (Phase 2B):</strong> Explainable linguistic writing pattern analyzer</span>
              </li>
              <li className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>Available Now (Phase 2C):</strong> Explainable behavioral bot detection engine</span>
              </li>
            </ul>
          </div>

          {/* Persistence & Evaluation Layer */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-electric-blue/10 border border-electric-blue/20 flex items-center justify-center">
                <Database className="w-5 h-5 text-electric-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Persistence & Security Tier</h3>
                <span className="text-xs text-slate-400 font-mono">SQLite (Local Dev) / PostgreSQL (Prod)</span>
              </div>
            </div>
            <ul className="space-y-3 text-xs text-slate-300">
              <li className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>Active:</strong> Centralized configuration with Pydantic BaseSettings and <code className="text-electric-400 font-mono">DATABASE_URL</code></span>
              </li>
              <li className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>Available Now (Phase 2D):</strong> SQLite ORM schema & repository persistence for candidate metadata</span>
              </li>
              <li className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <span><strong>In Development (Phase 2):</strong> Sliding-window rate limiting cache to block automated script spam</span>
              </li>
              <li className="flex items-start space-x-2">
                <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong>Available Now (Phase 2E):</strong> Recruiter Review Dashboard with human review status & notes tracking</span>
              </li>
            </ul>
          </div>

        </div>

      </div>
    </section>
  );
}
