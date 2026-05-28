import React, { useEffect, useRef } from 'react';
import { Terminal as TerminalIcon, Play, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';

interface ScanProgressProps {
  logs: string[];
  progress: number;
  currentOperation: string;
}

export const ScanProgress: React.FC<ScanProgressProps> = ({ logs, progress, currentOperation }) => {
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Keep internal terminal scrolled down automatically on log additions
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl" id="scan-progress-panel">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400" id="progress-indicator-icon">
            <RefreshCw className="w-5 h-5 animate-spin" />
          </div>
          <div>
            <h2 className="font-semibold text-lg text-slate-100 tracking-tight">Active Scan Simulation</h2>
            <p className="text-xs text-indigo-400 font-mono mt-0.5">{currentOperation || 'Probing initial headers...'}</p>
          </div>
        </div>
        <div className="bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 flex items-center gap-2" id="percentage-badge">
          <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Scan Progress</span>
          <span className="text-sm font-bold font-mono text-indigo-400" id="scan-percent">{Math.min(100, Math.round(progress))}%</span>
        </div>
      </div>

      {/* Progress Track */}
      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden mb-6 border border-slate-800" id="progress-bar-container">
        <div
          className="h-full bg-linear-to-r from-indigo-500 via-purple-500 to-emerald-500 transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
          id="progress-bar-fill"
        />
      </div>

      {/* Virtual Terminal Output */}
      <div className="relative" id="virtual-terminal-viewport">
        <div className="absolute top-2.5 right-3 flex items-center gap-1.5 px-2 py-1 bg-slate-950 border border-slate-850 rounded text-[9px] font-mono text-indigo-400 font-semibold uppercase tracking-wider z-10">
          <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping" />
          <span>SIM_SEC_OSINT V3.2</span>
        </div>
        <div className="bg-slate-950 border border-slate-850 rounded-lg p-4 font-mono text-xs overflow-y-auto max-h-[220px] space-y-2 leading-relaxed min-h-[160px]" id="terminal-screen">
          {logs.length === 0 ? (
            <div className="text-slate-600 flex items-center gap-2 justify-center h-[120px]" id="empty-state-logs">
              <TerminalIcon className="w-4 h-4 animate-pulse" />
              <span>Diagnostic pipelines standing by...</span>
            </div>
          ) : (
            <>
              {logs.map((log, index) => {
                const isWarning = log.includes('WARNING') || log.includes('Alert') || log.includes('unresolved');
                const isSuccess = log.includes('ONLINE') || log.includes('finalized') || log.includes('compiled');
                return (
                  <div
                    key={index}
                    className={`flex items-start gap-2.5 transition-all duration-150 ${
                      isWarning ? 'text-amber-400' : isSuccess ? 'text-emerald-400' : 'text-slate-300'
                    }`}
                  >
                    <span className="text-slate-600 select-none text-[10px] pt-0.5">[{index + 1}]</span>
                    {isWarning && <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 text-amber-500 mt-0.5" />}
                    {isSuccess && <CheckCircle className="w-3.5 h-3.5 flex-shrink-0 text-emerald-500 mt-0.5" />}
                    {!isWarning && !isSuccess && <TerminalIcon className="w-3.5 h-3.5 flex-shrink-0 text-indigo-500/70 mt-0.5" />}
                    <span className="flex-1 whitespace-pre-wrap">{log}</span>
                  </div>
                );
              })}
              <div ref={terminalEndRef} />
            </>
          )}
        </div>
      </div>
    </div>
  );
};
