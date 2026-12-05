import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart3,
  RefreshCw,
  FileText,
  Sparkles,
  Bot,
  AlertCircle,
  X,
  CheckCircle2,
  Clock,
  Eye,
  Filter,
  Loader2,
  ArrowRight,
  UserCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import {
  listApplications,
  getApplicationDetail,
  updateApplicationReview,
} from '../services/api';

const OBSERVATION_BADGE = {
  'Natural Variation Observed': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  'Moderate Pattern Overlap': 'bg-amber-400/10 text-amber-300 border-amber-400/30',
  'Elevated Repetition': 'bg-rose-500/10 text-rose-300 border-rose-500/30',
  'Insufficient Text for Analysis': 'bg-slate-800 text-slate-300 border-slate-700',
  'Typical Human Interaction': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  'Unusual Timing or Interaction Signals': 'bg-amber-400/10 text-amber-300 border-amber-400/30',
  'Automated Submission Indicators Detected': 'bg-rose-500/10 text-rose-300 border-rose-500/30',
  'Limited Telemetry Available': 'bg-slate-800 text-slate-300 border-slate-700',
};

const REVIEW_BADGE = {
  pending_review: 'bg-amber-400/10 text-amber-300 border-amber-400/30',
  reviewed: 'bg-electric-500/10 text-electric-300 border-electric-500/30',
  shortlisted: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  archived: 'bg-slate-800 text-slate-400 border-slate-700',
};

const REVIEW_LABELS = {
  pending_review: 'Pending Review',
  reviewed: 'Reviewed',
  shortlisted: 'Shortlisted',
  archived: 'Archived',
};

const WRITING_CHART_BUCKETS = [
  { key: 'Natural Variation Observed', label: 'Natural', color: '#10b981' },
  { key: 'Moderate Pattern Overlap', label: 'Moderate', color: '#f59e0b' },
  { key: 'Elevated Repetition', label: 'Elevated', color: '#f43f5e' },
  { key: 'Insufficient Text for Analysis', label: 'Insufficient', color: '#64748b' },
];

const BEHAVIORAL_CHART_BUCKETS = [
  { key: 'Typical Human Interaction', label: 'Typical', color: '#10b981' },
  { key: 'Unusual Timing or Interaction Signals', label: 'Unusual', color: '#f59e0b' },
  { key: 'Automated Submission Indicators Detected', label: 'Automated', color: '#f43f5e' },
  { key: 'Limited Telemetry Available', label: 'Limited', color: '#64748b' },
];

function maskEmail(email) {
  const [local, domain] = (email || '').split('@');
  if (!domain) return '***@***';
  return `${local.slice(0, 2)}***@${domain}`;
}

function formatTimestamp(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function RecruiterDashboard({ refreshKey, onBackToIntake }) {
  const [allRecords, setAllRecords] = useState([]);
  const [totalAll, setTotalAll] = useState(0);
  const [filteredItems, setFilteredItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [filters, setFilters] = useState({
    review_status: '',
    writing_observation: '',
    behavioral_observation: '',
  });

  // Detail modal state
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [activeDocTab, setActiveDocTab] = useState('resume');
  const [reviewForm, setReviewForm] = useState({
    review_status: 'pending_review',
    recruiter_notes: '',
  });
  const [savingReview, setSavingReview] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  const loadDashboardData = useCallback(async (activeFilters) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const hasActiveFilters = Boolean(
        activeFilters.review_status ||
          activeFilters.writing_observation ||
          activeFilters.behavioral_observation
      );

      const allRes = await listApplications({ limit: 100, offset: 0 });
      setAllRecords(allRes.items || []);
      setTotalAll(allRes.total || 0);

      if (hasActiveFilters) {
        const filteredRes = await listApplications({ ...activeFilters, limit: 100, offset: 0 });
        setFilteredItems(filteredRes.items || []);
      } else {
        setFilteredItems(allRes.items || []);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Unable to load recruiter dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const hasActiveFilters = Boolean(
          filters.review_status ||
            filters.writing_observation ||
            filters.behavioral_observation
        );
        const allRes = await listApplications({ limit: 100, offset: 0 });
        if (!active) return;
        setAllRecords(allRes.items || []);
        setTotalAll(allRes.total || 0);

        if (hasActiveFilters) {
          const filteredRes = await listApplications({ ...filters, limit: 100, offset: 0 });
          if (!active) return;
          setFilteredItems(filteredRes.items || []);
        } else {
          setFilteredItems(allRes.items || []);
        }
        setErrorMsg('');
      } catch (err) {
        if (!active) return;
        setErrorMsg(err.message || 'Unable to load recruiter dashboard data.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [filters, refreshKey]);

  const openReviewModal = async (applicationId) => {
    setDetailLoading(true);
    setDetailError('');
    setSaveSuccessMsg('');
    setActiveDocTab('resume');
    try {
      const detail = await getApplicationDetail(applicationId);
      setSelectedDetail(detail);
      setReviewForm({
        review_status: detail.review_status || 'pending_review',
        recruiter_notes: detail.recruiter_notes || '',
      });
    } catch (err) {
      setDetailError(err.message || 'Unable to load candidate detail.');
    } finally {
      setDetailLoading(false);
    }
  };

  const closeModal = () => {
    setSelectedDetail(null);
    setDetailError('');
    setSaveSuccessMsg('');
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();
    if (!selectedDetail) return;
    setSavingReview(true);
    setDetailError('');
    setSaveSuccessMsg('');
    try {
      const updated = await updateApplicationReview(selectedDetail.id, {
        review_status: reviewForm.review_status,
        recruiter_notes: reviewForm.recruiter_notes,
      });
      setSelectedDetail(updated);
      setSaveSuccessMsg('Recruiter review saved.');
      await loadDashboardData(filters);
    } catch (err) {
      setDetailError(err.message || 'Failed to save review.');
    } finally {
      setSavingReview(false);
    }
  };

  const pendingCount = allRecords.filter((r) => r.review_status === 'pending_review').length;
  const reviewedOrShortlistedCount = allRecords.filter(
    (r) => r.review_status === 'reviewed' || r.review_status === 'shortlisted'
  ).length;
  const elevatedSignalsCount = allRecords.filter(
    (r) =>
      r.writing_overall_observation === 'Elevated Repetition' ||
      r.behavioral_overall_observation === 'Automated Submission Indicators Detected'
  ).length;

  const writingChartData = WRITING_CHART_BUCKETS.map((b) => ({
    name: b.label,
    fullName: b.key,
    count: allRecords.filter((r) => r.writing_overall_observation === b.key).length,
    color: b.color,
  }));

  const behavioralChartData = BEHAVIORAL_CHART_BUCKETS.map((b) => ({
    name: b.label,
    fullName: b.key,
    count: allRecords.filter((r) => r.behavioral_overall_observation === b.key).length,
    color: b.color,
  }));

  const hasActiveFilters = Boolean(
    filters.review_status || filters.writing_observation || filters.behavioral_observation
  );

  const clearFilters = () => {
    setFilters({ review_status: '', writing_observation: '', behavioral_observation: '' });
  };

  return (
    <section className="py-12 bg-navy-950 min-h-[calc(100svh-4rem)] relative bg-grid-pattern">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-electric-500/10 border border-electric-500/20 text-electric-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Phase 2E · Human-in-the-Loop</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Recruiter Review Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Review persisted candidate metadata, explainable linguistic indicators, and behavioral submission checks.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => loadDashboardData(filters)}
              disabled={loading}
              className="h-10 px-4 rounded-xl bg-navy-900/80 hover:bg-navy-850 text-slate-200 border border-slate-700/80 text-xs font-semibold flex items-center space-x-2 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={onBackToIntake}
              className="h-10 px-4 rounded-xl bg-gradient-to-r from-electric-600 to-electric-blue text-white text-xs font-semibold flex items-center space-x-2 shadow-glow-sm hover:shadow-glow-md transition-all"
            >
              <span>New Submission</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Error Banner */}
        {errorMsg && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-xl bg-rose-950/60 border border-rose-500/40 flex items-center justify-between text-xs text-rose-200"
          >
            <div className="flex items-center space-x-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg('')}
              className="text-rose-400 hover:text-rose-200"
              aria-label="Dismiss error"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && allRecords.length === 0 ? (
          <div className="glass-panel p-12 rounded-2xl border border-slate-800 flex flex-col items-center justify-center text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-electric-400 mb-3" />
            <p className="text-sm font-medium">Loading application records...</p>
          </div>
        ) : totalAll === 0 ? (
          /* Empty State: 0 total applications */
          <div className="glass-panel p-12 rounded-2xl border border-slate-800 text-center max-w-2xl mx-auto">
            <div className="w-12 h-12 rounded-xl bg-electric-500/10 border border-electric-500/20 flex items-center justify-center mx-auto mb-4">
              <FileText className="w-6 h-6 text-electric-400" />
            </div>
            <h2 className="text-lg font-bold text-white mb-2">No Applications Submitted Yet</h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-6">
              The database currently has zero persisted applications. Submit a sample resume via the Candidate Intake form to see live linguistic analysis, behavioral checks, and charts here.
            </p>
            <button
              type="button"
              onClick={onBackToIntake}
              className="h-11 px-6 rounded-xl bg-gradient-to-r from-electric-600 to-electric-blue text-white font-semibold text-xs shadow-glow-md inline-flex items-center space-x-2"
            >
              <span>Submit Sample Application</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <>
            {/* KPI Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="glass-panel p-5 rounded-2xl border border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span>Total Applications</span>
                  <FileText className="w-4 h-4 text-electric-400" />
                </div>
                <p className="text-2xl font-extrabold text-white">{totalAll}</p>
                <p className="text-[11px] text-slate-500 mt-1">Persisted metadata records</p>
              </div>

              <div className="glass-panel p-5 rounded-2xl border border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span>Pending Review</span>
                  <Clock className="w-4 h-4 text-amber-400" />
                </div>
                <p className="text-2xl font-extrabold text-amber-300">{pendingCount}</p>
                <p className="text-[11px] text-slate-500 mt-1">Awaiting recruiter review</p>
              </div>

              <div className="glass-panel p-5 rounded-2xl border border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span>Reviewed / Shortlisted</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <p className="text-2xl font-extrabold text-emerald-400">{reviewedOrShortlistedCount}</p>
                <p className="text-[11px] text-slate-500 mt-1">Human decisions recorded</p>
              </div>

              <div className="glass-panel p-5 rounded-2xl border border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span>Elevated / Automated Signals</span>
                  <AlertCircle className="w-4 h-4 text-rose-400" />
                </div>
                <p className="text-2xl font-extrabold text-rose-300">{elevatedSignalsCount}</p>
                <p className="text-[11px] text-slate-500 mt-1">Flagged for closer context</p>
              </div>
            </div>

            {/* Recharts Visualizations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="glass-panel p-5 rounded-2xl border border-slate-800">
                <div className="flex items-center space-x-2 mb-4">
                  <Sparkles className="w-4 h-4 text-electric-400" />
                  <h2 className="text-sm font-bold text-white">Writing Pattern Observations</h2>
                </div>
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={writingChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} tickLine={false} axisLine={false} />
                      <Tooltip
                        cursor={{ fill: 'rgba(14, 165, 233, 0.08)' }}
                        contentStyle={{
                          backgroundColor: '#0c1322',
                          borderColor: '#1e293b',
                          borderRadius: '0.75rem',
                          fontSize: '12px',
                          color: '#f1f5f9',
                        }}
                        formatter={(value, _name, props) => [value, props.payload.fullName]}
                      />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                        {writingChartData.map((entry) => (
                          <Cell key={entry.key} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-panel p-5 rounded-2xl border border-slate-800">
                <div className="flex items-center space-x-2 mb-4">
                  <Bot className="w-4 h-4 text-electric-cyan" />
                  <h2 className="text-sm font-bold text-white">Behavioral Signal Observations</h2>
                </div>
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={behavioralChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} tickLine={false} axisLine={false} />
                      <Tooltip
                        cursor={{ fill: 'rgba(14, 165, 233, 0.08)' }}
                        contentStyle={{
                          backgroundColor: '#0c1322',
                          borderColor: '#1e293b',
                          borderRadius: '0.75rem',
                          fontSize: '12px',
                          color: '#f1f5f9',
                        }}
                        formatter={(value, _name, props) => [value, props.payload.fullName]}
                      />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                        {behavioralChartData.map((entry) => (
                          <Cell key={entry.key} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="glass-panel p-4 rounded-2xl border border-slate-800 mb-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center space-x-2 text-xs font-semibold text-slate-300 mr-2">
                <Filter className="w-3.5 h-3.5 text-electric-400" />
                <span>Filters:</span>
              </div>

              <select
                aria-label="Filter by review status"
                value={filters.review_status}
                onChange={(e) => setFilters({ ...filters, review_status: e.target.value })}
                className="px-3 py-2 rounded-xl glass-input text-xs text-slate-200 focus:outline-none"
              >
                <option value="">All Review Statuses</option>
                <option value="pending_review">Pending Review</option>
                <option value="reviewed">Reviewed</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="archived">Archived</option>
              </select>

              <select
                aria-label="Filter by writing observation"
                value={filters.writing_observation}
                onChange={(e) => setFilters({ ...filters, writing_observation: e.target.value })}
                className="px-3 py-2 rounded-xl glass-input text-xs text-slate-200 focus:outline-none"
              >
                <option value="">All Writing Observations</option>
                {WRITING_CHART_BUCKETS.map((b) => (
                  <option key={b.key} value={b.key}>
                    {b.key}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by behavioral observation"
                value={filters.behavioral_observation}
                onChange={(e) => setFilters({ ...filters, behavioral_observation: e.target.value })}
                className="px-3 py-2 rounded-xl glass-input text-xs text-slate-200 focus:outline-none"
              >
                <option value="">All Behavioral Signals</option>
                {BEHAVIORAL_CHART_BUCKETS.map((b) => (
                  <option key={b.key} value={b.key}>
                    {b.key}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>

            {/* Applications Table */}
            {filteredItems.length === 0 ? (
              <div className="glass-panel p-10 rounded-2xl border border-slate-800 text-center">
                <p className="text-sm font-semibold text-white mb-1">No Matching Applications</p>
                <p className="text-xs text-slate-400 mb-4">
                  No persisted records match the selected filters.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-4 py-2 rounded-xl bg-electric-500/20 hover:bg-electric-500/30 text-electric-300 border border-electric-500/30 text-xs font-semibold"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 bg-navy-900/70 text-[11px] font-mono uppercase text-slate-400">
                        <th className="py-3.5 px-4">Candidate</th>
                        <th className="py-3.5 px-4">Resume</th>
                        <th className="py-3.5 px-4">Writing Pattern</th>
                        <th className="py-3.5 px-4">Behavioral Signal</th>
                        <th className="py-3.5 px-4">Review Status</th>
                        <th className="py-3.5 px-4">Submitted</th>
                        <th className="py-3.5 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 text-xs">
                      {filteredItems.map((item) => (
                        <tr key={item.id} className="hover:bg-navy-900/40 transition-colors">
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-white">{item.full_name}</p>
                            <p className="text-[11px] font-mono text-slate-400">{maskEmail(item.email)}</p>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[11px]">
                            <p className="text-slate-200 truncate max-w-[160px]" title={item.resume_filename}>
                              {item.resume_filename}
                            </p>
                            <p className="text-slate-400">
                              {item.resume_file_type.toUpperCase()} · {item.resume_word_count} words
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-block text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                                OBSERVATION_BADGE[item.writing_overall_observation] ||
                                OBSERVATION_BADGE['Insufficient Text for Analysis']
                              }`}
                            >
                              {item.writing_overall_observation}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-block text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                                OBSERVATION_BADGE[item.behavioral_overall_observation] ||
                                OBSERVATION_BADGE['Limited Telemetry Available']
                              }`}
                            >
                              {item.behavioral_overall_observation}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-block text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                                REVIEW_BADGE[item.review_status] || REVIEW_BADGE.pending_review
                              }`}
                            >
                              {REVIEW_LABELS[item.review_status] || item.review_status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-[11px] font-mono text-slate-400 whitespace-nowrap">
                            {formatTimestamp(item.created_at)}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => openReviewModal(item.id)}
                              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-electric-500/15 hover:bg-electric-500/25 text-electric-300 border border-electric-500/30 text-xs font-semibold transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Review</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Candidate Detail Inspection & Human Review Modal */}
      {(selectedDetail || detailLoading || detailError) && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Candidate Review Details"
        >
          <div className="glass-panel-glow w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700 p-6 sm:p-8 shadow-2xl">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800 mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">
                  {selectedDetail ? selectedDetail.full_name : 'Loading Candidate Review...'}
                </h3>
                {selectedDetail && (
                  <p className="text-xs font-mono text-slate-400 mt-0.5">
                    {selectedDetail.email} · {selectedDetail.resume_filename} ({selectedDetail.resume_word_count} words)
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {detailLoading ? (
              <div className="py-12 flex flex-col items-center text-slate-400">
                <Loader2 className="w-7 h-7 animate-spin text-electric-400 mb-2" />
                <span className="text-xs">Loading stored analysis...</span>
              </div>
            ) : detailError && !selectedDetail ? (
              <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200">
                {detailError}
              </div>
            ) : selectedDetail && (
              <div className="space-y-6">
                {/* Writing Analysis Section */}
                {(() => {
                  const writing = selectedDetail.writing_analysis;
                  const hasCover = Boolean(writing?.cover_letter);
                  const currentDoc =
                    activeDocTab === 'cover_letter' && writing?.cover_letter
                      ? writing.cover_letter
                      : writing?.resume;
                  if (!currentDoc) return null;

                  return (
                    <div className="p-5 rounded-xl bg-navy-900/60 border border-slate-800">
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                        <div className="flex items-center space-x-2">
                          <Sparkles className="w-4 h-4 text-electric-400" />
                          <h4 className="text-sm font-bold text-white">Explainable Writing Pattern Analysis</h4>
                        </div>
                        {hasCover && (
                          <div className="inline-flex rounded-lg bg-navy-950 p-1 border border-slate-800 text-xs">
                            <button
                              type="button"
                              onClick={() => setActiveDocTab('resume')}
                              className={`px-3 py-1 rounded-md font-medium ${
                                activeDocTab === 'resume' ? 'bg-electric-600 text-white' : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              Resume
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveDocTab('cover_letter')}
                              className={`px-3 py-1 rounded-md font-medium ${
                                activeDocTab === 'cover_letter' ? 'bg-electric-600 text-white' : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              Cover Letter
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span
                          className={`text-xs font-mono font-semibold px-2.5 py-1 rounded-full border ${
                            OBSERVATION_BADGE[currentDoc.overall_observation] ||
                            OBSERVATION_BADGE['Insufficient Text for Analysis']
                          }`}
                        >
                          {currentDoc.overall_observation}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          {currentDoc.word_count} words · {currentDoc.sentence_count} sentences
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mb-4">{currentDoc.summary}</p>

                      {currentDoc.indicators?.length > 0 && (
                        <div className="space-y-2.5 mb-4">
                          {currentDoc.indicators.map((ind) => (
                            <div key={ind.indicator_name} className="p-3.5 rounded-xl bg-navy-950/60 border border-slate-800/80">
                              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                                <span className="text-xs font-bold text-white">{ind.indicator_name}</span>
                                <span
                                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                                    OBSERVATION_BADGE[ind.observation_level] ||
                                    OBSERVATION_BADGE['Insufficient Text for Analysis']
                                  }`}
                                >
                                  {ind.observation_level}
                                </span>
                              </div>
                              <p className="text-[11px] font-mono text-electric-400 mb-1">{ind.measured_value}</p>
                              <p className="text-xs text-slate-200 mb-1">{ind.finding}</p>
                              {ind.evidence?.length > 0 && (
                                <ul className="space-y-0.5 my-1.5 pl-3 border-l border-slate-700 text-[11px] font-mono text-slate-300">
                                  {ind.evidence.map((ev, i) => (
                                    <li key={i}>{ev}</li>
                                  ))}
                                </ul>
                              )}
                              <p className="text-[11px] text-slate-500 italic">Limitation: {ind.limitation_note}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="p-3 rounded-xl bg-amber-400/5 border border-amber-400/20 text-[11px] text-amber-200/90 flex items-start space-x-2">
                        <AlertCircle className="w-4 h-4 text-amber-300 flex-shrink-0 mt-0.5" />
                        <span>{currentDoc.disclaimer}</span>
                      </div>
                    </div>
                  );
                })()}

                {/* Behavioral Analysis Section */}
                {selectedDetail.behavioral_analysis && (
                  <div className="p-5 rounded-xl bg-navy-900/60 border border-slate-800">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center space-x-2">
                        <Bot className="w-4 h-4 text-electric-cyan" />
                        <h4 className="text-sm font-bold text-white">Behavioral Submission Checks</h4>
                      </div>
                      <span
                        className={`text-xs font-mono font-semibold px-2.5 py-1 rounded-full border ${
                          OBSERVATION_BADGE[selectedDetail.behavioral_analysis.overall_observation] ||
                          OBSERVATION_BADGE['Limited Telemetry Available']
                        }`}
                      >
                        {selectedDetail.behavioral_analysis.overall_observation}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mb-4">{selectedDetail.behavioral_analysis.summary}</p>

                    <div className="space-y-2.5 mb-4">
                      {selectedDetail.behavioral_analysis.indicators?.map((ind) => (
                        <div key={ind.indicator_name} className="p-3.5 rounded-xl bg-navy-950/60 border border-slate-800/80">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                            <span className="text-xs font-bold text-white">{ind.indicator_name}</span>
                            <span
                              className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                                OBSERVATION_BADGE[ind.observation_level] ||
                                OBSERVATION_BADGE['Limited Telemetry Available']
                              }`}
                            >
                              {ind.observation_level}
                            </span>
                          </div>
                          <p className="text-[11px] font-mono text-electric-cyan mb-1">{ind.measured_value}</p>
                          <p className="text-xs text-slate-200 mb-1">{ind.finding}</p>
                          <p className="text-[11px] text-slate-500 italic">Limitation: {ind.limitation_note}</p>
                        </div>
                      ))}
                    </div>

                    <div className="p-3 rounded-xl bg-amber-400/5 border border-amber-400/20 text-[11px] text-amber-200/90 flex items-start space-x-2">
                      <AlertCircle className="w-4 h-4 text-amber-300 flex-shrink-0 mt-0.5" />
                      <span>{selectedDetail.behavioral_analysis.disclaimer}</span>
                    </div>
                  </div>
                )}

                {/* Human Recruiter Decision & Notes Form */}
                <form onSubmit={handleSaveReview} className="p-5 rounded-xl bg-navy-900/80 border border-electric-500/20">
                  <div className="flex items-center space-x-2 mb-4">
                    <UserCheck className="w-4 h-4 text-electric-400" />
                    <h4 className="text-sm font-bold text-white">Recruiter Decision & Notes</h4>
                  </div>

                  {detailError && (
                    <div className="mb-3 p-3 rounded-lg bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200">
                      {detailError}
                    </div>
                  )}
                  {saveSuccessMsg && (
                    <div className="mb-3 p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200">
                      {saveSuccessMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                    <div>
                      <label htmlFor="review-status-select" className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Review Status
                      </label>
                      <select
                        id="review-status-select"
                        value={reviewForm.review_status}
                        onChange={(e) => setReviewForm({ ...reviewForm, review_status: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl glass-input text-xs text-slate-100 focus:outline-none"
                      >
                        <option value="pending_review">Pending Review</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="recruiter-notes-input" className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Recruiter Notes (Optional)
                      </label>
                      <textarea
                        id="recruiter-notes-input"
                        rows={2}
                        maxLength={2000}
                        placeholder="Add context from portfolio review, phone screen, or technical follow-up..."
                        value={reviewForm.recruiter_notes}
                        onChange={(e) => setReviewForm({ ...reviewForm, recruiter_notes: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl glass-input text-xs text-slate-100 placeholder-slate-500 focus:outline-none resize-y"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end space-x-3">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      disabled={savingReview}
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-electric-600 to-electric-blue text-white text-xs font-semibold shadow-glow-sm hover:shadow-glow-md disabled:opacity-50 inline-flex items-center space-x-2"
                    >
                      {savingReview && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>Save Review</span>
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
