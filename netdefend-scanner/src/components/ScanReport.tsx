import React, { useState } from 'react';
import { 
  ShieldAlert, 
  ChevronRight, 
  FileText, 
  Info, 
  ExternalLink, 
  AlertTriangle, 
  Check, 
  Terminal,
  ShieldAlert as AlertIcon,
  BookOpen,
  Cpu,
  BarChart2
} from 'lucide-react';
import { SimulatedTarget, Vulnerability } from '../types';

interface ScanReportProps {
  target: SimulatedTarget;
  onNavigateToChallenge: (vuln: Vulnerability) => void;
  onRetest: () => void;
}

export const ScanReport: React.FC<ScanReportProps> = ({ target, onNavigateToChallenge, onRetest }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'ports' | 'vulnerabilities'>('overview');
  const [selectedVuln, setSelectedVuln] = useState<Vulnerability | null>(target.vulnerabilities[0] || null);

  const criticalCount = target.vulnerabilities.filter(v => v.severity === 'Critical').length;
  const highCount = target.vulnerabilities.filter(v => v.severity === 'High').length;
  const mediumCount = target.vulnerabilities.filter(v => v.severity === 'Medium').length;
  const lowCount = target.vulnerabilities.filter(v => v.severity === 'Low').length;

  const totalThreatScore = parseFloat(
    (target.vulnerabilities.reduce((acc, v) => acc + v.cvss, 0) / (target.vulnerabilities.length || 1)).toFixed(1)
  );

  const getSeverityBadgeClass = (severity: string) => {
    switch (severity) {
      case 'Critical': return 'bg-rose-500/15 text-rose-400 border border-rose-500/30';
      case 'High': return 'bg-orange-500/15 text-orange-400 border border-orange-500/30';
      case 'Medium': return 'bg-amber-500/15 text-amber-400 border border-amber-500/30';
      default: return 'bg-sky-500/15 text-sky-400 border border-sky-500/30';
    }
  };

  const cvssIndicatorColor = (cvss: number) => {
    if (cvss >= 9.0) return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
    if (cvss >= 7.0) return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
    if (cvss >= 4.0) return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    return 'text-sky-400 bg-sky-500/10 border-sky-500/20';
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-xl overflow-hidden" id="scan-report-panel">
      {/* Target Status Header */}
      <div className="p-6 bg-slate-950 border-b border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="text-[10px] font-bold font-mono tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20">
              Lab Assessment Report
            </span>
            <span className="text-xs font-mono text-slate-500">
              IP Address: {target.ip}
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-100 tracking-tight">{target.name}</h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">{target.description}</p>
        </div>

        <button
          type="button"
          onClick={onRetest}
          className="text-xs font-semibold px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 transition cursor-pointer"
          id="btn-retest-target"
        >
          Initiate New Assessment
        </button>
      </div>

      {/* Internal Navigation Tabs */}
      <div className="px-6 bg-slate-950 border-b border-slate-850 flex gap-4" id="report-nav-tabs">
        {(['overview', 'ports', 'vulnerabilities'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`py-3.5 px-1.5 text-xs font-medium border-b-2 transition-all duration-200 capitalize ${
              activeTab === tab
                ? 'border-emerald-500 text-emerald-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-800'
            }`}
            id={`report-tab-${tab}`}
          >
            {tab === 'vulnerabilities' ? `Vulnerabilities (${target.vulnerabilities.length})` : tab}
          </button>
        ))}
      </div>

      <div className="p-6" id="report-active-content">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6" id="tab-overview-content">
            {/* KPI Executive metrics block */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-center" id="metric-threat">
                <span className="text-xs text-slate-400 font-medium">Avg CVSS Threat Rating</span>
                <p className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-rose-400 font-mono mt-1">
                  {totalThreatScore}
                </p>
                <div className="mt-1.5 inline-block text-[10px] uppercase font-mono px-2 py-0.5 bg-slate-900 border border-slate-800 rounded text-slate-500 font-semibold">
                  Scale [0 - 10]
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-center" id="metric-ports">
                <span className="text-xs text-slate-400 font-medium">Active Network Links</span>
                <p className="text-3xl font-extrabold text-slate-200 font-mono mt-1">
                  {target.ports.filter(p => p.status === 'Open').length}
                </p>
                <div className="mt-1.5 inline-block text-[10px] uppercase font-mono px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded text-emerald-400 font-semibold">
                  Open TCP Ports
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-center" id="metric-critical">
                <span className="text-xs text-slate-400 font-medium">Critical Issues</span>
                <p className="text-3xl font-extrabold text-rose-500 font-mono mt-1">
                  {criticalCount}
                </p>
                <div className="mt-1.5 inline-block text-[10px] uppercase font-mono px-2 py-0.5 bg-rose-500/10 border border-rose-500/20 rounded text-rose-400 font-bold">
                  High CVSS (9.0+)
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-center" id="metric-os">
                <span className="text-xs text-slate-400 font-medium">Operating System</span>
                <p className="text-sm font-bold text-slate-250 font-mono truncate mt-3.5 pr-2 pl-2">
                  {target.os}
                </p>
                <div className="mt-1.5 inline-block text-[10px] uppercase font-mono px-2 py-0.5 bg-slate-900 border border-slate-800 rounded text-slate-400 font-semibold">
                  Identified Host
                </div>
              </div>
            </div>

            {/* Visual Bar Breakdown & Overview summary */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
              <div className="lg:col-span-4 bg-slate-950/40 border border-slate-850 rounded-xl p-5" id="severity-breakdown-card">
                <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-400 font-mono mb-4 flex items-center gap-1.5">
                  <BarChart2 className="w-4 h-4 text-emerald-400" />
                  <span>Severity Distribution</span>
                </h3>
                <div className="space-y-3.5">
                  <div>
                    <div className="flex justify-between items-center text-xs font-mono text-slate-300 mb-1">
                      <span>Critical (9.0 - 10.0)</span>
                      <span className="font-bold text-rose-400">{criticalCount}</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-rose-500 h-full rounded-full" style={{ width: `${(criticalCount / (target.vulnerabilities.length || 1)) * 100}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-xs font-mono text-slate-300 mb-1">
                      <span>High (7.0 - 8.9)</span>
                      <span className="font-bold text-orange-400">{highCount}</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-orange-500 h-full rounded-full" style={{ width: `${(highCount / (target.vulnerabilities.length || 1)) * 100}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-xs font-mono text-slate-300 mb-1">
                      <span>Medium (4.0 - 6.9)</span>
                      <span className="font-bold text-amber-400">{mediumCount}</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full rounded-full" style={{ width: `${(mediumCount / (target.vulnerabilities.length || 1)) * 100}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-xs font-mono text-slate-300 mb-1">
                      <span>Low (0.1 - 3.9)</span>
                      <span className="font-bold text-sky-400">{lowCount}</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-sky-500 h-full rounded-full" style={{ width: `${(lowCount / (target.vulnerabilities.length || 1)) * 100}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8 bg-slate-950/40 border border-slate-850 rounded-xl p-5 flex flex-col justify-between" id="educational-summary-card">
                <div>
                  <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-400 font-mono mb-3 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-emerald-400" />
                    <span>Executive Threat Briefing & Remediation Labs</span>
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    This security assessment executed automated port handshakes and captured detailed banner headers on your simulated target host. 
                    The host exposes multiple system interfaces configures with known architectural bugs and outdated service versions. 
                    Rather than just viewing metrics, click on any identified vulnerability in the lists to launch a <strong>Hardening Lab Challenge</strong>. 
                    You can edit the raw configuration files directly inside this environment to correct security standards in real-time.
                  </p>
                </div>

                <div className="mt-5 p-4 bg-emerald-500/5 rounded-xl border border-emerald-500/10 flex items-start gap-3">
                  <div className="p-1 bg-emerald-500/10 rounded text-emerald-400 mt-0.5">
                    <Info className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-emerald-300">How to Fix Security Flaws:</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">
                      Security misconfiguration remains the top risk vector in high-capacity web networks. Enforcing encryption protocols (TLS/SSL) and replacing legacy cleartext endpoints like Telnet represents primary system defence actions.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PORTS TAB */}
        {activeTab === 'ports' && (
          <div className="space-y-4" id="tab-ports-content">
            <div className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950/40">
              <table className="w-full text-left border-collapse" id="ports-table">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 font-mono text-[10px] uppercase tracking-wider border-b border-slate-800">
                    <th className="py-3 px-4 font-semibold">Port/Proto</th>
                    <th className="py-3 px-4 font-semibold">Service Name</th>
                    <th className="py-3 px-4 font-semibold">Identified Software Version</th>
                    <th className="py-3 px-4 font-semibold">Connection Status</th>
                    <th className="py-3 px-4 font-semibold">Banner Header Handshake</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 font-mono text-xs text-slate-350">
                  {target.ports.map((portInfo) => (
                    <tr key={portInfo.port} className="hover:bg-slate-900/40 transition">
                      <td className="py-3.5 px-4 text-slate-200 font-semibold">{portInfo.port}/{portInfo.protocol}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 bg-slate-900 rounded border border-slate-800 text-slate-300 text-[11px]">
                          {portInfo.service}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">{portInfo.version || 'Unknown System Vendor'}</td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          portInfo.status === 'Open'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-550 border border-amber-500/20'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${portInfo.status === 'Open' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                          {portInfo.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[11px] text-slate-450 italic max-w-xs truncate">
                        {portInfo.banner || 'No responsive header grabbed'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VULNERABILITIES TAB */}
        {activeTab === 'vulnerabilities' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="tab-vulnerabilities-content">
            {/* Left list */}
            <div className="lg:col-span-5 space-y-2.5">
              <h3 className="font-semibold text-[10px] uppercase tracking-wider text-slate-400 font-mono mb-2">Detected Threat Catalogue</h3>
              {target.vulnerabilities.map((vuln) => {
                const isSelected = selectedVuln?.id === vuln.id;
                return (
                  <button
                    key={vuln.id}
                    type="button"
                    onClick={() => setSelectedVuln(vuln)}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex justify-between items-start gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-slate-950 border-emerald-500/50 shadow-md shadow-emerald-950/10'
                        : 'bg-slate-950/40 border-slate-850 hover:bg-slate-950 hover:border-slate-800'
                    }`}
                    id={`vuln-item-${vuln.id}`}
                  >
                    <div className="space-y-1.5 flex-1 min-w-0" id={`vuln-heading-${vuln.id}`}>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[9px] uppercase font-bold font-mono tracking-wider px-2 py-0.5 rounded ${getSeverityBadgeClass(vuln.severity)}`}>
                          {vuln.severity}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500 font-semibold">{vuln.cve}</span>
                      </div>
                      <h4 className="font-semibold text-slate-200 text-xs sm:text-sm truncate">{vuln.title}</h4>
                      <p className="text-[11px] text-slate-400 font-mono">{vuln.category}</p>
                    </div>
                    <ChevronRight className={`w-4 h-4 text-slate-500 self-center transition-transform ${isSelected ? 'translate-x-1 text-emerald-400' : ''}`} />
                  </button>
                );
              })}
            </div>

            {/* Right selected detail panel */}
            <div className="lg:col-span-7 bg-slate-950 rounded-xl border border-slate-850 p-6 flex flex-col justify-between" id="vulnerability-preview-container">
              {selectedVuln ? (
                <div className="space-y-5" id="vuln-preview-content">
                  <div className="flex items-center justify-between border-b border-slate-850 pb-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] uppercase font-bold font-mono tracking-wider px-2.5 py-0.5 rounded ${getSeverityBadgeClass(selectedVuln.severity)}`}>
                          {selectedVuln.severity} Severity
                        </span>
                        <span className={`text-[10px] font-bold font-mono border rounded px-2 py-0.5 ${cvssIndicatorColor(selectedVuln.cvss)}`}>
                          CVSS: {selectedVuln.cvss}
                        </span>
                      </div>
                      <h3 className="font-bold text-lg text-slate-100 tracking-tight mt-1">{selectedVuln.title}</h3>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-slate-300 font-mono">Category Assessment</h4>
                    <p className="text-xs py-1 px-2.5 bg-slate-900 rounded border border-slate-850 text-slate-400 font-mono inline-block">
                      {selectedVuln.category}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-slate-200 font-mono">Vulnerability Description</h4>
                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3.5 rounded-lg border border-slate-850/60">
                      {selectedVuln.description}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-slate-200 font-mono">Technical Core Remediation</h4>
                    <p className="text-xs text-slate-350 leading-relaxed">
                      {selectedVuln.remediation}
                    </p>
                  </div>

                  {selectedVuln.solutionFileFix && (
                    <div className="pt-4 border-t border-slate-850 flex items-center justify-between" id="lab-action-triggers">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Terminal className="w-4 h-4 text-emerald-400 animate-pulse" />
                        <span>Hardening Laboratory script file target is available for simulation.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigateToChallenge(selectedVuln)}
                        className="text-xs font-bold px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg hover:shadow-lg transition cursor-pointer flex items-center gap-1.5"
                        id="btn-link-challenge"
                      >
                        <span>Interactive Hardening Lab</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-950 stroke-[2.5]" />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-500 font-mono text-xs flex flex-col items-center justify-center gap-3">
                  <ShieldAlert className="w-8 h-8 text-slate-600" />
                  <span>Select an identified vulnerability from the catalogue list on the left to review metrics and fixes.</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
