import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  X, 
  FileCheck, 
  Sparkles,
  ShieldAlert,
  ArrowRight,
  Bot
} from 'lucide-react';
import { submitApplication } from '../services/api';

const OBSERVATION_STYLES = {
  'Natural Variation Observed': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  'Moderate Pattern Overlap': 'bg-amber-400/10 text-amber-300 border-amber-400/30',
  'Elevated Repetition': 'bg-rose-500/10 text-rose-300 border-rose-500/30',
  'Insufficient Text for Analysis': 'bg-slate-800 text-slate-300 border-slate-700',
  'Typical Human Interaction': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  'Unusual Timing or Interaction Signals': 'bg-amber-400/10 text-amber-300 border-amber-400/30',
  'Automated Submission Indicators Detected': 'bg-rose-500/10 text-rose-300 border-rose-500/30',
  'Limited Telemetry Available': 'bg-slate-800 text-slate-300 border-slate-700',
};

export default function ApplicationForm({ onSubmitted }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    coverLetter: '',
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successResult, setSuccessResult] = useState(null);
  const [activeAnalysisTab, setActiveAnalysisTab] = useState('resume');
  const [honeypot, setHoneypot] = useState('');

  const telemetryRef = useRef({
    mountTime: 0,
    firstInteractionTime: null,
    focusCount: 0,
    keystrokeCount: 0,
    pasteCount: 0,
    pointerOrKeyboardActivity: false,
  });

  useEffect(() => {
    telemetryRef.current.mountTime = Date.now();
  }, []);

  const markActivity = () => {
    const t = telemetryRef.current;
    if (t.firstInteractionTime === null) {
      t.firstInteractionTime = Date.now();
    }
    t.pointerOrKeyboardActivity = true;
  };

  const handleFormFocus = () => {
    telemetryRef.current.focusCount += 1;
    markActivity();
  };

  const handleFormKeyDown = () => {
    // Numeric count only; never inspect or log key values
    telemetryRef.current.keystrokeCount += 1;
    markActivity();
  };

  const handleFormPaste = () => {
    telemetryRef.current.pasteCount += 1;
    markActivity();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setErrorMsg('');
    if (!file) return;

    const allowedExtensions = ['.pdf', '.docx'];
    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

    if (!allowedExtensions.includes(ext)) {
      setErrorMsg(`Unsupported format (${ext}). Please select a PDF (.pdf) or Word document (.docx).`);
      setResumeFile(null);
      return;
    }

    const maxSizeBytes = 5 * 1024 * 1024; // 5 MB
    if (file.size > maxSizeBytes) {
      setErrorMsg(`File size (${(file.size / (1024 * 1024)).toFixed(2)} MB) exceeds the 5 MB limit.`);
      setResumeFile(null);
      return;
    }

    setResumeFile(file);
  };

  const removeFile = () => {
    setResumeFile(null);
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    // Client-side defensive validation
    if (!formData.fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    if (!formData.email.trim()) {
      setErrorMsg('Please enter your email address.');
      return;
    }

    if (!resumeFile) {
      setErrorMsg('Please upload a resume file in PDF or DOCX format.');
      return;
    }

    setIsSubmitting(true);

    try {
      const t = telemetryRef.current;
      const start = t.firstInteractionTime ?? t.mountTime;
      const elapsedMs = start > 0 ? Math.max(0, Date.now() - start) : 0;

      const result = await submitApplication({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        coverLetter: formData.coverLetter.trim(),
        resumeFile,
        website: honeypot,
        telemetry: {
          elapsed_ms: elapsedMs,
          focus_count: t.focusCount,
          keystroke_count: t.keystrokeCount,
          paste_count: t.pasteCount,
          pointer_or_keyboard_activity: t.pointerOrKeyboardActivity,
        },
      });
      setSuccessResult(result);
      setActiveAnalysisTab('resume');
      if (typeof onSubmitted === 'function') {
        onSubmitted(result);
      }
    } catch (err) {
      setErrorMsg(err.message || 'An error occurred while submitting your application.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({ fullName: '', email: '', coverLetter: '' });
    setResumeFile(null);
    setSuccessResult(null);
    setErrorMsg('');
    setActiveAnalysisTab('resume');
    setHoneypot('');
    telemetryRef.current = {
      mountTime: Date.now(),
      firstInteractionTime: null,
      focusCount: 0,
      keystrokeCount: 0,
      pasteCount: 0,
      pointerOrKeyboardActivity: false,
    };

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => {
      document.getElementById('apply')?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  };

  return (
    <section id="apply" className="py-20 bg-navy-950 relative border-t border-slate-800/80 scroll-mt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-electric-500/10 border border-electric-500/20 text-electric-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>RESUME PARSING & APPLICATION INTAKE</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Candidate Application & Integrity Check
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Submit a resume and optional cover letter for instant in-memory document parsing and explainable linguistic pattern analysis.
          </p>
        </div>

        {/* Success Card */}
        {successResult ? (
          <div className="glass-panel-glow p-6 sm:p-8 rounded-2xl border border-emerald-500/30 animate-in fade-in duration-300">
            <div className="flex items-center space-x-3 pb-4 border-b border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Application Received & Parsed</h3>
                <p className="text-xs text-emerald-400 font-mono">
                  Text extracted successfully via {successResult.resume.format.toUpperCase()} parser
                </p>
              </div>
            </div>

            {/* Candidate & File Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6 text-xs font-mono">
              <div className="p-3.5 rounded-xl bg-navy-900/60 border border-slate-800">
                <span className="text-slate-400 block mb-1">Applicant:</span>
                <span className="text-slate-100 font-semibold">{successResult.full_name}</span>
                <span className="text-slate-400 block mt-0.5">
                  {(() => {
                    const [local, domain] = (successResult.email || '').split('@');
                    if (!domain) return '***@***';
                    return local.slice(0, 2) + '***@' + domain;
                  })()}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-navy-900/60 border border-slate-800">
                <span className="text-slate-400 block mb-1">Extracted Resume Metrics:</span>
                <div className="flex justify-between text-slate-300">
                  <span>File:</span>
                  <span className="text-electric-400 truncate max-w-[150px]">{successResult.resume.filename}</span>
                </div>
                <div className="flex justify-between text-slate-300 mt-1">
                  <span>Words / Chars:</span>
                  <span className="text-slate-100">{successResult.resume.word_count} words ({successResult.resume.char_count} chars)</span>
                </div>
                <div className="flex justify-between text-slate-300 mt-1">
                  <span>File Size:</span>
                  <span className="text-slate-100">{(successResult.resume.file_size_bytes / 1024).toFixed(1)} KB</span>
                </div>
              </div>
            </div>

            {/* Extracted Text Snippet */}
            <div className="mb-6">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-2">
                In-Memory Extracted Text Snippet:
              </span>
              <div className="p-4 rounded-xl bg-navy-950/80 border border-slate-800 text-xs font-mono text-slate-300 leading-relaxed max-h-40 overflow-y-auto">
                {successResult.extracted_text_preview}
              </div>
            </div>

            {/* Explainable Writing Pattern Analysis */}
            {successResult.writing_analysis && (() => {
              const analysis = successResult.writing_analysis;
              const hasCoverLetter = Boolean(analysis.cover_letter);
              const currentDoc =
                activeAnalysisTab === 'cover_letter' && analysis.cover_letter
                  ? analysis.cover_letter
                  : analysis.resume;
              const badgeClass =
                OBSERVATION_STYLES[currentDoc.overall_observation] ||
                OBSERVATION_STYLES['Insufficient Text for Analysis'];

              return (
                <div className="mb-6 p-5 rounded-xl bg-navy-900/60 border border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div className="flex items-center space-x-2">
                      <Sparkles className="w-4 h-4 text-electric-400" />
                      <h4 className="text-sm font-bold text-white">
                        Explainable Writing Pattern Analysis
                      </h4>
                    </div>

                    {hasCoverLetter && (
                      <div className="inline-flex rounded-lg bg-navy-950 p-1 border border-slate-800 text-xs">
                        <button
                          type="button"
                          onClick={() => setActiveAnalysisTab('resume')}
                          className={`px-3 py-1 rounded-md font-medium transition-colors ${
                            activeAnalysisTab === 'resume'
                              ? 'bg-electric-600 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          Resume
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveAnalysisTab('cover_letter')}
                          className={`px-3 py-1 rounded-md font-medium transition-colors ${
                            activeAnalysisTab === 'cover_letter'
                              ? 'bg-electric-600 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          Cover Letter
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Overall Observation Summary */}
                  <div className="p-4 rounded-xl bg-navy-950/80 border border-slate-800 mb-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className={`text-xs font-mono font-semibold px-2.5 py-1 rounded-full border ${badgeClass}`}>
                        {currentDoc.overall_observation}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {currentDoc.word_count} words · {currentDoc.sentence_count} sentences
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {currentDoc.summary}
                    </p>
                  </div>

                  {/* Individual Indicator Cards */}
                  {currentDoc.indicators?.length > 0 && (
                    <div className="space-y-3 mb-4">
                      {currentDoc.indicators.map((ind) => (
                        <div
                          key={ind.indicator_name}
                          className="p-4 rounded-xl bg-navy-950/60 border border-slate-800/80"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <span className="text-xs font-bold text-white">
                              {ind.indicator_name}
                            </span>
                            <span
                              className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                                OBSERVATION_STYLES[ind.observation_level] ||
                                OBSERVATION_STYLES['Insufficient Text for Analysis']
                              }`}
                            >
                              {ind.observation_level}
                            </span>
                          </div>
                          <p className="text-[11px] font-mono text-electric-400 mb-1.5">
                            {ind.measured_value}
                          </p>
                          <p className="text-xs text-slate-200 mb-1">
                            {ind.finding}
                          </p>
                          <p className="text-[11px] text-slate-400 leading-relaxed mb-2">
                            {ind.explanation}
                          </p>
                          {ind.evidence?.length > 0 && (
                            <ul className="space-y-1 mb-2 pl-3 border-l border-slate-700 text-[11px] font-mono text-slate-300">
                              {ind.evidence.map((ev, i) => (
                                <li key={i}>{ev}</li>
                              ))}
                            </ul>
                          )}
                          <p className="text-[11px] text-slate-500 italic">
                            Limitation: {ind.limitation_note}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Mandatory Disclaimer */}
                  <div className="p-3 rounded-xl bg-amber-400/5 border border-amber-400/20 text-[11px] text-amber-200/90 flex items-start space-x-2">
                    <AlertCircle className="w-4 h-4 text-amber-300 flex-shrink-0 mt-0.5" />
                    <span className="leading-relaxed">
                      {currentDoc.disclaimer || analysis.disclaimer}
                    </span>
                  </div>
                </div>
              );
            })()}

            {/* Behavioral Submission Checks */}
            {successResult.behavioral_analysis && (() => {
              const behavioral = successResult.behavioral_analysis;
              const badgeClass =
                OBSERVATION_STYLES[behavioral.overall_observation] ||
                OBSERVATION_STYLES['Limited Telemetry Available'];

              return (
                <div className="mb-6 p-5 rounded-xl bg-navy-900/60 border border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div className="flex items-center space-x-2">
                      <Bot className="w-4 h-4 text-electric-cyan" />
                      <h4 className="text-sm font-bold text-white">
                        Behavioral Submission Checks
                      </h4>
                    </div>
                    <span className={`text-xs font-mono font-semibold px-2.5 py-1 rounded-full border ${badgeClass}`}>
                      {behavioral.overall_observation}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed mb-4">
                    {behavioral.summary}
                  </p>

                  {behavioral.indicators?.length > 0 && (
                    <div className="space-y-3 mb-4">
                      {behavioral.indicators.map((ind) => (
                        <div
                          key={ind.indicator_name}
                          className="p-4 rounded-xl bg-navy-950/60 border border-slate-800/80"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <span className="text-xs font-bold text-white">
                              {ind.indicator_name}
                            </span>
                            <span
                              className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                                OBSERVATION_STYLES[ind.observation_level] ||
                                OBSERVATION_STYLES['Limited Telemetry Available']
                              }`}
                            >
                              {ind.observation_level}
                            </span>
                          </div>
                          <p className="text-[11px] font-mono text-electric-cyan mb-1.5">
                            {ind.measured_value}
                          </p>
                          <p className="text-xs text-slate-200 mb-1">
                            {ind.finding}
                          </p>
                          <p className="text-[11px] text-slate-400 leading-relaxed mb-2">
                            {ind.explanation}
                          </p>
                          {ind.evidence?.length > 0 && (
                            <ul className="space-y-1 mb-2 pl-3 border-l border-slate-700 text-[11px] font-mono text-slate-300">
                              {ind.evidence.map((ev, i) => (
                                <li key={i}>{ev}</li>
                              ))}
                            </ul>
                          )}
                          <p className="text-[11px] text-slate-500 italic">
                            Limitation: {ind.limitation_note}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="p-3 rounded-xl bg-amber-400/5 border border-amber-400/20 text-[11px] text-amber-200/90 flex items-start space-x-2">
                    <AlertCircle className="w-4 h-4 text-amber-300 flex-shrink-0 mt-0.5" />
                    <span className="leading-relaxed">
                      {behavioral.disclaimer}
                    </span>
                  </div>
                </div>
              );
            })()}

            {/* In-Memory Privacy Notice */}
            <div className="p-3.5 rounded-xl bg-electric-500/5 border border-electric-500/20 text-xs text-electric-300 mb-6 flex items-start space-x-2.5">
              <ShieldAlert className="w-4 h-4 text-electric-400 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Transient In-Memory Verification:</strong> The resume file was parsed in RAM via <code className="text-electric-400 font-mono">pdfplumber</code> or <code className="text-electric-400 font-mono">python-docx</code>. No documents or personal records have been written to disk or database.
              </span>
            </div>

            <button
              type="button"
              onClick={resetForm}
              className="w-full h-11 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-white font-semibold text-xs tracking-wide transition-all border border-slate-700/80 hover:border-slate-600 flex items-center justify-center space-x-2 focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              <span>Submit Another Application</span>
            </button>
          </div>
        ) : (
          /* Intake Form */
          <form
            onSubmit={handleSubmit}
            onFocus={handleFormFocus}
            onKeyDown={handleFormKeyDown}
            onPaste={handleFormPaste}
            onPointerDown={markActivity}
            className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-xl relative"
            noValidate
          >
            {/* Concealed Honeypot Field (excluded from tab order & screen readers) */}
            <div
              className="absolute -left-[9999px] w-px h-px overflow-hidden opacity-0 pointer-events-none"
              aria-hidden="true"
            >
              <label htmlFor="applicant-website">Website</label>
              <input
                id="applicant-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>
            {/* Error Banner */}
            {errorMsg && (
              <div
                role="alert"
                aria-live="assertive"
                className="mb-6 p-4 rounded-xl bg-rose-950/60 border border-rose-500/50 flex items-start space-x-3 text-xs text-rose-200 animate-in fade-in"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="font-semibold block mb-0.5 text-rose-300">Submission Error</span>
                  <span className="leading-relaxed">{errorMsg}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setErrorMsg('')}
                  className="text-rose-400 hover:text-rose-200 p-0.5 focus:outline-none focus:ring-1 focus:ring-rose-400 rounded"
                  aria-label="Dismiss error"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="applicant-name"
                  className="block text-xs font-semibold text-slate-200 mb-2"
                >
                  Full Name <span className="text-rose-400">*</span>
                </label>
                <input
                  id="applicant-name"
                  type="text"
                  required
                  placeholder="e.g. Aakash Gupta"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  disabled={isSubmitting}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-slate-100 text-sm focus:outline-none placeholder-slate-500 disabled:opacity-50"
                />
              </div>

              {/* Email Address */}
              <div>
                <label
                  htmlFor="applicant-email"
                  className="block text-xs font-semibold text-slate-200 mb-2"
                >
                  Email Address <span className="text-rose-400">*</span>
                </label>
                <input
                  id="applicant-email"
                  type="email"
                  required
                  placeholder="e.g. aakash@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={isSubmitting}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-slate-100 text-sm focus:outline-none placeholder-slate-500 disabled:opacity-50"
                />
              </div>
            </div>

            {/* Resume Upload Area */}
            <div className="mb-6">
              <label
                htmlFor="applicant-resume"
                className="block text-xs font-semibold text-slate-200 mb-2"
              >
                Resume Document (PDF or DOCX only, max 5 MB) <span className="text-rose-400">*</span>
              </label>

              {resumeFile ? (
                <div className="p-4 rounded-xl bg-navy-900/80 border border-electric-500/30 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-electric-500/10 border border-electric-500/30 flex items-center justify-center">
                      <FileCheck className="w-5 h-5 text-electric-400" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-200 truncate max-w-xs sm:max-w-md">
                        {resumeFile.name}
                      </p>
                      <p className="text-[11px] font-mono text-slate-400">
                        {(resumeFile.size / 1024).toFixed(1)} KB · Ready for text extraction
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeFile}
                    disabled={isSubmitting}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors disabled:opacity-50"
                    title="Remove file"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="relative border-2 border-dashed border-slate-700 hover:border-electric-500/50 rounded-2xl p-6 text-center transition-all group bg-navy-900/30">
                  <input
                    id="applicant-resume"
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileChange}
                    disabled={isSubmitting}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                  <div className="flex flex-col items-center justify-center pointer-events-none">
                    <div className="w-12 h-12 rounded-xl bg-electric-500/10 border border-electric-500/20 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                      <Upload className="w-5 h-5 text-electric-400" />
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-slate-200 mb-1">
                      Click or drag and drop your resume here
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono">
                      Supported formats: PDF (.pdf) or Word (.docx) · Up to 5 MB
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Optional Cover Letter */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="applicant-cover-letter"
                  className="text-xs font-semibold text-slate-200"
                >
                  Cover Letter Text <span className="text-slate-500 font-normal">(Optional)</span>
                </label>
                <span className="text-[10px] text-slate-400 font-mono">
                  {formData.coverLetter.length} characters
                </span>
              </div>
              <textarea
                id="applicant-cover-letter"
                rows={4}
                placeholder="Paste or write your cover letter here..."
                value={formData.coverLetter}
                onChange={(e) => setFormData({ ...formData, coverLetter: e.target.value })}
                disabled={isSubmitting}
                className="w-full px-4 py-2.5 rounded-xl glass-input text-slate-100 text-xs sm:text-sm focus:outline-none placeholder-slate-500 leading-relaxed disabled:opacity-50"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-electric-600 to-electric-blue text-white font-semibold text-sm shadow-glow-sm hover:shadow-glow-md hover:scale-[1.005] active:scale-[0.995] transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:shadow-none focus:outline-none focus:ring-2 focus:ring-electric-400 focus:ring-offset-2 focus:ring-offset-navy-950"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Extracting Resume Content...</span>
                </>
              ) : (
                <>
                  <span>Submit Application</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Privacy Footnote */}
            <p className="mt-4 text-center text-[11px] text-slate-500 font-mono">
              Zero Disk Retention · In-Memory Processing · Validation via pdfplumber & python-docx
            </p>
          </form>
        )}

      </div>
    </section>
  );
}
