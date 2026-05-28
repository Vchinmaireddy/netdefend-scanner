import { useState } from 'react';
import { 
  ShieldAlert, 
  Terminal as TerminalIcon, 
  Search, 
  HelpCircle, 
  BookOpen, 
  Code, 
  Layers, 
  FolderLock, 
  Award,
  Zap
} from 'lucide-react';
import { SimulatedTarget, Vulnerability } from './types';
import { NetworkSelector } from './components/NetworkSelector';
import { ScanProgress } from './components/ScanProgress';
import { ScanReport } from './components/ScanReport';
import { HardeningChallengeView } from './components/HardeningChallengeView';
import { MOCK_SCAN_LOGS_TEMPLATES } from './simulatedData';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'setup' | 'scanning' | 'report' | 'challenge'>('setup');
  const [activeTarget, setActiveTarget] = useState<SimulatedTarget | null>(null);
  const [activeVuln, setActiveVuln] = useState<Vulnerability | null>(null);

  // Scan progress parameters
  const [scanProgress, setScanProgress] = useState<number>(0);
  const [scanLogs, setScanLogs] = useState<string[]>([]);
  const [currentOperation, setCurrentOperation] = useState<string>('');

  const executeSimulationLogs = (target: SimulatedTarget) => {
    setScanProgress(0);
    setCurrentOperation('Initializing active probes...');
    setScanLogs([]);

    const fullLogSet: { text: string; delay: number; op: string }[] = [];

    // [Step 1] Network OSINT & ping parameters
    MOCK_SCAN_LOGS_TEMPLATES.dns.forEach((log) => {
      fullLogSet.push({ text: log, delay: 200, op: 'Domain Name Analysis' });
    });
    MOCK_SCAN_LOGS_TEMPLATES.ping.forEach((log) => {
      fullLogSet.push({ text: log, delay: 180, op: 'Host Ping Proves' });
    });

    // [Step 2] Port Sweep scans
    fullLogSet.push({ 
      text: MOCK_SCAN_LOGS_TEMPLATES.ports_start[0], 
      delay: 200, 
      op: 'TCP Synchronous Sweep' 
    });

    target.ports.forEach((port) => {
      fullLogSet.push({
        text: MOCK_SCAN_LOGS_TEMPLATES.ports_found[0]
          .replace('{port}', port.port.toString())
          .replace('{service}', port.service),
        delay: 250,
        op: `Scanning socket ${port.port}`
      });
      fullLogSet.push({
        text: MOCK_SCAN_LOGS_TEMPLATES.ports_found[1]
          .replace('{port}', port.port.toString())
          .replace('{proto}', port.protocol)
          .replace('{service}', port.service),
        delay: 150,
        op: `Probing parameters on Port ${port.port}`
      });
    });

    // [Step 3] Active banner grab
    MOCK_SCAN_LOGS_TEMPLATES.banners.forEach((template) => {
      target.ports.forEach((p) => {
        if (p.banner) {
          fullLogSet.push({
            text: template.replace('{service}', p.service).replace('{banner}', p.banner),
            delay: 200,
            op: 'Metadata Banner Fetch'
          });
        }
      });
    });

    // [Step 4] Vulnerability correlations triggers
    fullLogSet.push({ text: MOCK_SCAN_LOGS_TEMPLATES.vulnerabilities[0], delay: 300, op: 'CVE Vulnerability Querying' });
    target.vulnerabilities.forEach((vuln) => {
      const relatedPort = target.ports.find((p) => vuln.title.toLowerCase().includes(p.service.toLowerCase()));
      fullLogSet.push({
        text: MOCK_SCAN_LOGS_TEMPLATES.vulnerabilities[1]
          .replace('{service}', relatedPort?.service || 'daemon')
          .replace('{version}', relatedPort?.version || 'v1.0'),
        delay: 250,
        op: 'Indexing vulnerability hashes'
      });
      fullLogSet.push({
        text: `CRITICAL DETECTED: [${vuln.cve}] - ${vuln.title} presents risk vector on host.`,
        delay: 150,
        op: 'Refining threat index cards'
      });
    });

    // [Step 5] Finished state summaries compiled
    MOCK_SCAN_LOGS_TEMPLATES.finished.forEach((log) => {
      fullLogSet.push({ text: log, delay: 200, op: 'Wrapping up diagnostics' });
    });

    let currentLogIndex = 0;
    const processNextScheduledLog = () => {
      if (currentLogIndex < fullLogSet.length) {
        const currentItem = fullLogSet[currentLogIndex];
        setScanLogs((prev) => [...prev, currentItem.text]);
        setCurrentOperation(currentItem.op);
        
        // Progress incremental update relative to log length
        const ratio = (currentLogIndex + 1) / fullLogSet.length;
        setScanProgress(ratio * 100);

        currentLogIndex++;
        setTimeout(processNextScheduledLog, currentItem.delay);
      } else {
        // Handover to Summary Assessment Report Screen
        setScanProgress(100);
        setCurrentScreen('report');
      }
    };

    // Initiate recursive chain
    setTimeout(processNextScheduledLog, 150);
  };

  const handleStartScan = (target: SimulatedTarget) => {
    setActiveTarget(target);
    setCurrentScreen('scanning');
    executeSimulationLogs(target);
  };

  const handleNavigateToChallenge = (vuln: Vulnerability) => {
    setActiveVuln(vuln);
    setCurrentScreen('challenge');
  };

  const handleBackToReport = () => {
    setCurrentScreen('report');
  };

  const handleResetSimulator = () => {
    setActiveTarget(null);
    setActiveVuln(null);
    setScanProgress(0);
    setScanLogs([]);
    setCurrentScreen('setup');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans" id="vulnerability-scanner-lab-root">
      {/* Decorative ambient lighting elements */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Main Header Rails */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40" id="main-navigation-bar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20 text-emerald-400" id="brand-logo">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400 font-mono">Defense Sandbox Lab</span>
              <h1 className="font-bold text-sm sm:text-base tracking-tight text-slate-200">Security Assessment Portal v1.4</h1>
            </div>
          </div>

          <div className="flex items-center gap-2" id="action-status-indicator">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono text-slate-400">Environment Ready</span>
          </div>
        </div>
      </header>

      {/* Primary Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="primary-view-container">
        {/* Setup Screen (Network Selector & Instructions Grid) */}
        {currentScreen === 'setup' && (
          <div className="space-y-8" id="setup-view-layout">
            {/* Visual Intro Hero card */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 sm:p-8 relative overflow-hidden shadow-xl" id="sandbox-intro-panel">
              <div className="absolute top-0 right-0 w-64 h-full bg-linear-to-l from-indigo-500/5 to-transparent pointer-events-none" />
              <div className="max-w-3xl space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full text-xs font-semibold">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Interactive Cyber Security Sandbox</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight leading-tight">
                  Demystify Penetration Testing & Vulnerability Assessment
                </h2>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Welcome to the Security Assessment Lab. This interactive utility simulates essential features of networks security scanners. Select from pre-loaded environment profiles, deploy non-invasive metadata scanners, map active open ports, gather diagnostic services headers, and patch live software code configurations in our interactive hardening laboratories.
                </p>
              </div>

              {/* Informative Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 mt-6 border-t border-slate-800/80" id="intro-features-bar">
                <div className="flex gap-3">
                  <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400 self-start">
                    <Search className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Port Probing (OSINT)</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">Trace open ports and grabbing transport versions without operational impact.</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400 self-start">
                    <Code className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">CVE Correlation Analysis</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">Match legacy header signatures against official known vulnerabilities indices.</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400 self-start">
                    <FolderLock className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Static Config Hardening</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">Solve interactive hands-on configuration labs to shut down network exploits.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Target selector */}
            <NetworkSelector onStartScan={handleStartScan} isScanning={false} />
          </div>
        )}

        {/* Probing Progress screen */}
        {currentScreen === 'scanning' && (
          <div className="space-y-6" id="scanning-view-layout">
            <ScanProgress logs={scanLogs} progress={scanProgress} currentOperation={currentOperation} />
          </div>
        )}

        {/* Detailed Assessment outcomes scorecard report */}
        {currentScreen === 'report' && activeTarget && (
          <div className="space-y-6" id="report-view-layout">
            <ScanReport
              target={activeTarget}
              onNavigateToChallenge={handleNavigateToChallenge}
              onRetest={handleResetSimulator}
            />
          </div>
        )}

        {/* Interactive coding challenge configurations editor */}
        {currentScreen === 'challenge' && activeVuln && (
          <div className="space-y-6" id="challenge-view-layout">
            <HardeningChallengeView
              vulnerability={activeVuln}
              onBackToReport={handleBackToReport}
            />
          </div>
        )}
      </main>

      {/* Simple styled footer panel */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8 mt-16 text-xs text-slate-500" id="sandbox-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-emerald-500" />
            <span>Educational sandbox utilities. Strictly no production target sweeps.</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Core Engines: Simulated Port Prober V1.2</span>
            <span>CVSS Mapping Scale: v3.1</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
