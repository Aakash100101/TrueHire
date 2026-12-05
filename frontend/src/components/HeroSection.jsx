import React from 'react';
import { 
  Shield, 
  Sparkles, 
  Bot, 
  FileText, 
  ArrowRight, 
  AlertCircle,
  HelpCircle,
  FileCheck,
  CheckCircle2
} from 'lucide-react';

export default function HeroSection() {
  return (
    <>
      {/* 1. Full-Screen Hero Viewport Section */}
      <section
        id="hero"
        className="relative min-h-[calc(100vh-4rem)] min-h-[calc(100svh-4rem)] flex flex-col justify-center items-center overflow-hidden bg-grid-pattern px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
      >
        {/* Decorative gradient glow orbs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-electric-500/10 blur-[130px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-[300px] h-[300px] bg-electric-blue/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto w-full relative z-10 flex flex-col items-center justify-center my-auto">
          
          {/* Header Badge */}
          <div className="flex justify-center mb-5 sm:mb-6">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full border border-electric-500/30 bg-electric-500/10 backdrop-blur-md shadow-glow-sm">
              <Shield className="w-4 h-4 text-electric-400" />
              <span className="text-xs font-semibold tracking-wide text-electric-300 uppercase">
                Recruitment Integrity & Decision Support
              </span>
            </div>
          </div>

          {/* Main Headline & Subtitle */}
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.1]">
              Trust Beyond the{' '}
              <span className="bg-gradient-to-r from-electric-400 via-sky-300 to-electric-cyan bg-clip-text text-transparent">
                Application.
              </span>
            </h1>

            <p className="mt-5 sm:mt-6 text-base sm:text-lg md:text-xl text-slate-300 font-normal leading-relaxed max-w-3xl mx-auto">
              Empowering talent teams with transparent, explainable application-integrity signals—evaluating potential AI-generated text and automated submissions while keeping human recruiters firmly in control.
            </p>

            {/* Quick Action CTAs */}
            <div className="mt-7 sm:mt-8 flex flex-wrap items-center justify-center gap-4">
              <a
                href="#apply"
                className="h-11 px-6 rounded-xl bg-gradient-to-r from-electric-600 to-electric-blue text-white font-semibold text-sm shadow-glow-md hover:shadow-glow-lg transition-all duration-200 flex items-center space-x-2 cursor-pointer hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-electric-400 focus:ring-offset-2 focus:ring-offset-navy-950"
              >
                <span>Analyze My Resume</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#demo"
                className="h-11 px-6 rounded-xl bg-navy-900/80 hover:bg-navy-850 text-slate-200 hover:text-white font-semibold text-sm border border-slate-700/80 hover:border-slate-600 transition-all duration-200 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 focus:ring-offset-navy-950"
              >
                See How TruHire Works
              </a>
            </div>
          </div>

          {/* Value Highlights Pill Row */}
          <div className="mt-10 sm:mt-12 max-w-3xl mx-auto w-full grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 text-center">
            <div className="p-3.5 rounded-xl bg-navy-900/40 border border-slate-800/80">
              <p className="text-xs font-semibold text-slate-200">Explainable Indicators</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Transparent metrics, not black-box verdicts</p>
            </div>
            <div className="p-3.5 rounded-xl bg-navy-900/40 border border-slate-800/80">
              <p className="text-xs font-semibold text-slate-200">Anti-Spam Defense</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Detects high-volume script submissions</p>
            </div>
            <div className="p-3.5 rounded-xl bg-navy-900/40 border border-slate-800/80">
              <p className="text-xs font-semibold text-slate-200">Human-in-the-Loop</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Recruiters make every final decision</p>
            </div>
          </div>

        </div>
      </section>

      {/* 2. Unified TruHire Demo & Workflow Section ("See How TruHire Works") */}
      <section id="demo" className="py-20 bg-navy-950 relative border-t border-slate-800/80 scroll-mt-20">
        <span id="how-it-works" className="block -mt-20 pt-20 pointer-events-none" aria-hidden="true" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl glass-panel p-6 sm:p-8 border border-slate-800 shadow-2xl relative overflow-hidden">
            
            {/* Section Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-electric-500/10 border border-electric-500/20 text-electric-400 text-xs font-semibold uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Workflow Overview & Illustrative Demo</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                See How TruHire Works
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
                TruHire organizes candidate review into three clear steps, combining live document extraction with transparent writing pattern indicators.
              </p>
            </div>

            {/* 3-Step Workflow Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              
              {/* Step 1: Resume Review */}
              <div className="p-4 rounded-xl bg-navy-900/60 border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-mono font-bold text-electric-400">Step 01</span>
                    <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      Available Now
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1.5 flex items-center space-x-1.5">
                    <FileCheck className="w-4 h-4 text-emerald-400" />
                    <span>Resume Review</span>
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Extract and organize information from a PDF or DOCX resume safely in memory without permanent file storage.
                  </p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-slate-800 text-[11px] text-emerald-400 font-mono">
                  Live parsing active in intake form
                </div>
              </div>

              {/* Step 2: Writing Pattern Checks */}
              <div className="p-4 rounded-xl bg-navy-900/60 border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-mono font-bold text-electric-400">Step 02</span>
                    <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      Available Now
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1.5 flex items-center space-x-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span>Writing Pattern Checks</span>
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Look for possible AI-like writing patterns, including uniform sentence rhythm, n-gram repetition, and formulaic phrasing.
                  </p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-slate-800 text-[11px] text-emerald-400 font-mono">
                  Live linguistic analysis active
                </div>
              </div>

              {/* Step 3: Clear Results */}
              <div className="p-4 rounded-xl bg-navy-900/60 border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-mono font-bold text-electric-400">Step 03</span>
                    <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      Available Now
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1.5 flex items-center space-x-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Clear Results</span>
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Show detected patterns, explain their underlying reasons, and highlight what may need human recruiter review.
                  </p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-slate-800 text-[11px] text-emerald-400 font-mono">
                  Live recruiter insights card
                </div>
              </div>

            </div>

            {/* Illustrative Demo Card for Step 3 Output */}
            <div className="rounded-xl p-5 sm:p-6 bg-navy-950/80 border border-slate-800 shadow-xl relative">
              
              {/* Header with Clear Illustrative Demo Tag */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800 mb-5">
                <div className="flex items-center space-x-3">
                  <div className="flex space-x-1.5">
                    <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="text-sm font-bold text-white tracking-tight">
                    Illustrative Demo — Sample Recruiter Review
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-[11px] font-mono uppercase font-bold tracking-wider px-3 py-1 rounded-full bg-amber-400/10 text-amber-300 border border-amber-400/30">
                    Illustrative Demo
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
                    Sample Candidate ID: #DEMO-8421
                  </span>
                </div>
              </div>

              {/* Explanatory callout for demo nature */}
              <div className="mb-5 p-3 rounded-xl bg-navy-900/70 border border-slate-800 flex items-start space-x-2.5 text-xs text-slate-300">
                <HelpCircle className="w-4 h-4 text-electric-400 flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  <strong>Illustrative Demo Notice:</strong> This preview shows static sample output—it does not analyze uploaded files. Use the form below to run live resume parsing and writing pattern analysis.
                </span>
              </div>

              {/* Writing Pattern Indicator Block */}
              <div className="p-4 rounded-xl bg-navy-900/60 border border-slate-800 mb-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-electric-400" />
                    <span className="text-sm font-semibold text-slate-200">
                      Writing Pattern Indicator
                    </span>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      Available Now
                    </span>
                  </div>
                  <span className="text-xs font-mono font-semibold text-amber-300 bg-amber-400/10 border border-amber-400/20 px-2.5 py-1 rounded-lg">
                    Moderate Pattern Match — Recruiter Review Recommended
                  </span>
                </div>

                <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                  Estimates how closely candidate writing matches common automated writing patterns compared to natural human writing variation. This is an informational indicator, not an automated pass/fail score.
                </p>

                {/* Visual spectrum bar */}
                <div className="w-full h-3 bg-navy-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
                  <div className="h-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500 rounded-full w-[38%]" />
                </div>

                <div className="flex justify-between text-[11px] text-slate-400 mt-2 font-mono">
                  <span>Natural Human Variation</span>
                  <span className="text-amber-300 font-semibold">Moderate Pattern Overlap</span>
                  <span>High Automated Pattern Match</span>
                </div>
              </div>

              {/* Two Column Pattern Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                
                {/* Column 1: Writing Pattern Checks */}
                <div className="p-4 rounded-xl bg-navy-900/60 border border-slate-800/80">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2 text-xs font-semibold text-slate-200">
                      <Sparkles className="w-4 h-4 text-electric-400" />
                      <span>Writing Pattern Checks</span>
                    </div>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      Available Now
                    </span>
                  </div>
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between font-mono">
                        <span className="text-slate-400">Sentence Rhythm:</span>
                        <span className="text-emerald-400 font-semibold">Varied & Natural</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Sentence lengths vary naturally (sometimes called burstiness), unlike the uniform sentence rhythm typical of AI generation.
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-800/60">
                      <div className="flex justify-between font-mono">
                        <span className="text-slate-400">Common Formulaic Phrases:</span>
                        <span className="text-amber-300 font-semibold">6 flagged phrases</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Detects frequent AI clichés and repetitive transition words often found in generated text.
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-800/60">
                      <div className="flex justify-between font-mono">
                        <span className="text-slate-400">Vocabulary Variety:</span>
                        <span className="text-emerald-400 font-semibold">High Word Variety</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Uses a healthy variety of distinct words rather than recycling the same repetitive phrases.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Column 2: Application Submission Checks */}
                <div className="p-4 rounded-xl bg-navy-900/60 border border-slate-800/80">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2 text-xs font-semibold text-slate-200">
                      <Bot className="w-4 h-4 text-electric-cyan" />
                      <span>Submission & Form Checks</span>
                    </div>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      Available Now
                    </span>
                  </div>
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between font-mono">
                        <span className="text-slate-400">Form Completion Pace:</span>
                        <span className="text-slate-200 font-semibold">42 seconds</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Normal human reading and typing speed; not an instantaneous script submission.
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-800/60">
                      <div className="flex justify-between font-mono">
                        <span className="text-slate-400">Spam Trap Verification:</span>
                        <span className="text-emerald-400 font-semibold">Passed (Untouched)</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Concealed form fields left blank, confirming submission was not made by an automated spam bot.
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-800/60">
                      <div className="flex justify-between font-mono">
                        <span className="text-slate-400">Browser Environment:</span>
                        <span className="text-slate-200 font-semibold">Standard User Session</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Standard web browser session with no signs of automated headless bot software.
                      </p>
                    </div>
                  </div>
                </div>

              </div>

              {/* Responsible Detection Principle Footnote */}
              <div className="flex items-start space-x-3 p-3.5 rounded-xl bg-electric-500/5 border border-electric-500/20 text-xs text-electric-300">
                <AlertCircle className="w-4 h-4 text-electric-400 flex-shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Important Note on AI Indicators:</strong> AI-writing pattern indicators are helpful guides, not proof of AI usage or candidate dishonesty. Plain writing styles, resume templates, and non-native English fluency can all trigger pattern alerts. Indicators must never be used alone to reject an applicant. Final hiring decisions should always be made by a human recruiter through personal conversations, portfolio reviews, or interviews.
                </p>
              </div>

            </div>

          </div>
        </div>
      </section>
    </>
  );
}
