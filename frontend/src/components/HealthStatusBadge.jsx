import React from 'react';
import { CheckCircle2, AlertTriangle, RefreshCw, Server, Zap, Cpu, Clock } from 'lucide-react';

export default function HealthStatusBadge({ healthState, onRefresh }) {
  const { loading, data, error, latencyMs } = healthState;

  if (loading && !data) {
    return (
      <div className="glass-panel p-6 rounded-2xl border border-electric-500/20 shadow-glow-sm">
        <div className="flex items-center space-x-3 text-slate-300">
          <RefreshCw className="w-5 h-5 animate-spin text-electric-400" />
          <span className="text-sm font-medium">Connecting to TruHire FastAPI backend...</span>
        </div>
        <div className="mt-3 h-2 w-full bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-electric-500 to-electric-cyan animate-pulse w-3/4 rounded-full" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-panel p-6 rounded-2xl border border-rose-500/30 bg-rose-950/20 shadow-lg">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-6 h-6 text-rose-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-base font-semibold text-rose-200">
                Backend Connection Error
              </h4>
              <p className="text-sm text-rose-300/80 mt-1">
                {error}
              </p>
              <div className="mt-3 p-2.5 rounded-lg bg-navy-950/80 border border-rose-900/40 font-mono text-xs text-rose-300">
                <span>Start backend: </span>
                <code className="text-electric-400">uvicorn app.main:app --reload --port 8000</code>
              </div>
            </div>
          </div>
          <button
            onClick={onRefresh}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-semibold border border-rose-500/30 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel-glow p-6 rounded-2xl relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute -top-12 -right-12 w-36 h-36 bg-electric-500/10 rounded-full blur-2xl pointer-events-none" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h4 className="text-base font-bold text-slate-100">
                FastAPI Health Check
              </h4>
              <span className="text-[10px] font-mono uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-md font-semibold">
                Operational
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Service: <span className="text-slate-200 font-medium">{data?.service || 'TruHire'}</span> · v{data?.version || '0.1.0'}
            </p>
          </div>
        </div>

        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-electric-500/10 hover:bg-electric-500/20 text-electric-400 text-xs font-medium border border-electric-500/20 transition-all cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Probe</span>
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
        <div className="p-3 rounded-xl bg-navy-900/60 border border-slate-800/80 flex flex-col justify-between min-w-0">
          <div className="flex items-center space-x-1.5 text-slate-400 mb-1.5 min-w-0">
            <Zap className="w-3.5 h-3.5 text-electric-400 flex-shrink-0" />
            <span className="text-xs font-medium text-slate-400 truncate">API Latency</span>
          </div>
          <p className="text-sm font-semibold font-mono text-slate-100">
            {latencyMs !== undefined ? `${latencyMs} ms` : '—'}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-navy-900/60 border border-slate-800/80 flex flex-col justify-between min-w-0">
          <div className="flex items-center space-x-1.5 text-slate-400 mb-1.5 min-w-0">
            <Clock className="w-3.5 h-3.5 text-electric-400 flex-shrink-0" />
            <span className="text-xs font-medium text-slate-400 truncate">Uptime</span>
          </div>
          <p className="text-sm font-semibold font-mono text-slate-100">
            {data?.uptime_seconds !== undefined ? `${data.uptime_seconds}s` : 'Active'}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-navy-900/60 border border-slate-800/80 flex flex-col justify-between min-w-0">
          <div className="flex items-center space-x-1.5 text-slate-400 mb-1.5 min-w-0">
            <Server className="w-3.5 h-3.5 text-electric-400 flex-shrink-0" />
            <span className="text-xs font-medium text-slate-400 truncate">Environment</span>
          </div>
          <p className="text-sm font-semibold capitalize font-mono text-slate-100 break-words" title={data?.environment || 'development'}>
            {data?.environment || 'development'}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-navy-900/60 border border-slate-800/80 flex flex-col justify-between min-w-0">
          <div className="flex items-center space-x-1.5 text-slate-400 mb-1.5 min-w-0">
            <Cpu className="w-3.5 h-3.5 text-electric-400 flex-shrink-0" />
            <span className="text-xs font-medium text-slate-400 truncate">Target Router</span>
          </div>
          <p className="text-sm font-semibold font-mono text-electric-400">
            /api/v1
          </p>
        </div>
      </div>
    </div>
  );
}
