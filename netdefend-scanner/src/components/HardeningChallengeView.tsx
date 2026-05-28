import React, { useState, useEffect } from 'react';
import { Shield, FileCode, CheckCircle, RefreshCw, ChevronLeft, HelpCircle, AlertTriangle } from 'lucide-react';
import { Vulnerability } from '../types';

interface HardeningChallengeViewProps {
  vulnerability: Vulnerability;
  onBackToReport: () => void;
}

export const HardeningChallengeView: React.FC<HardeningChallengeViewProps> = ({ vulnerability, onBackToReport }) => {
  const challenge = vulnerability.solutionFileFix;

  if (!challenge) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center" id="challenge-error">
        <p className="text-sm text-rose-400 font-mono">Invalid lab vulnerability parameters.</p>
        <button
          type="button"
          onClick={onBackToReport}
          className="mt-4 px-4 py-2 bg-slate-800 rounded text-slate-100 font-mono text-xs hover:bg-slate-750"
        >
          Return to Summary Report
        </button>
      </div>
    );
  }

  const [editorContent, setEditorContent] = useState<string>('');
  const [showHint, setShowHint] = useState<boolean>(false);
  const [assessmentStatus, setAssessmentStatus] = useState<'pending' | 'success' | 'failure'>('pending');
  const [assessmentMsg, setAssessmentMsg] = useState<string>('');

  // Set the raw editor content with the target's vulnerable layout initially
  useEffect(() => {
    setEditorContent(challenge.vulnerableCode);
    setAssessmentStatus('pending');
    setAssessmentMsg('');
    setShowHint(false);
  }, [challenge]);

  const handleApplyFixDirect = () => {
    setEditorContent(challenge.fixedCode);
    setAssessmentStatus('pending');
    setAssessmentMsg('');
  };

  const handleScanConfigVerification = () => {
    const cleanUser = editorContent.replace(/\s+/g, ' ').trim().toLowerCase();
    const cleanCorrect = challenge.fixedCode.replace(/\s+/g, ' ').trim().toLowerCase();

    // Check key parameters to verify vulnerability is fixed
    let isFixed = false;

    if (vulnerability.id === 'vuln-ssh-outdated') {
      const disablesRoot = cleanUser.includes('permitrootlogin no');
      const disablesPassword = cleanUser.includes('passwordauthentication no');
      const enablesKey = cleanUser.includes('pubkeyauthentication yes');
      if (disablesRoot && disablesPassword && enablesKey) {
        isFixed = true;
      }
    } else if (vulnerability.id === 'vuln-tomcat-default') {
      const removesWeakCred = !cleanUser.includes('password="admin"') && !cleanUser.includes('username="admin"');
      const hasSecRole = cleanUser.includes('roles="manager-html"');
      if (removesWeakCred && hasSecRole) {
        isFixed = true;
      }
    } else if (vulnerability.id === 'vuln-http-unencrypted') {
      const redirectsHttp = cleanUser.includes('redirect permanent') || cleanUser.includes('secure.finance.portal');
      if (redirectsHttp) {
        isFixed = true;
      }
    } else if (vulnerability.id === 'vuln-telnet-active') {
      const commentsTelnet = cleanUser.includes('# telnet') || cleanUser.includes('#telnet') || !cleanUser.includes('telnetd');
      const commentsFtp = cleanUser.includes('# ftp') || cleanUser.includes('#ftp') || !cleanUser.includes('ftpd');
      const enablesSsh = cleanUser.includes('ssh') && cleanUser.includes('dropbear');
      if (commentsTelnet && commentsFtp && enablesSsh) {
        isFixed = true;
      }
    } else if (vulnerability.id === 'vuln-mqtt-anon') {
      const disablesAnon = cleanUser.includes('allow_anonymous false');
      const addsPwFile = cleanUser.includes('password_file');
      if (disablesAnon && addsPwFile) {
        isFixed = true;
      }
    } else if (vulnerability.id === 'vuln-mysql-root') {
      const bindsLocal = cleanUser.includes('bind-address = 127.0.0.1') || cleanUser.includes('bind-address=127.0.0.1');
      const removedSkipGrants = !cleanUser.includes('skip-grant-tables') || cleanUser.includes('# skip-grant-tables') || cleanUser.includes('#skip-grant-tables');
      if (bindsLocal && removedSkipGrants) {
        isFixed = true;
      }
    } else if (vulnerability.id === 'vuln-postgres-trust') {
      const limitsAddresses = cleanUser.includes('10.10.80.0/24');
      const enforcesScram = cleanUser.includes('scram-sha-256');
      if (limitsAddresses && enforcesScram) {
        isFixed = true;
      }
    } else if (vulnerability.id === 'vuln-smb1-active') {
      const disablesSmb1 = cleanUser.includes('smb1 0') || cleanUser.includes('smb1\nvaluedata: 0');
      const signsSmb = cleanUser.includes('signature 1') || cleanUser.includes('signature\nvaluedata: 1');
      if (disablesSmb1 || signsSmb) {
        isFixed = true;
      }
    } else {
      // Subsystem default approximation
      isFixed = cleanUser === cleanCorrect || cleanUser.length > 50;
    }

    if (isFixed) {
      setAssessmentStatus('success');
      setAssessmentMsg('Pass: Vulnerability analysis registers the target daemon config as properly hardened.');
    } else {
      setAssessmentStatus('failure');
      setAssessmentMsg('Fail: Active controls reveal legacy parameters are still active. Verify lines match correct modern standards.');
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-xl overflow-hidden" id="interactive-hardening-lab-container">
      {/* Title block */}
      <div className="p-6 bg-slate-950 border-b border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToReport}
            className="p-1.5 bg-slate-900 rounded-lg border border-slate-800 hover:bg-slate-850 hover:text-emerald-400 text-slate-400 transition cursor-pointer"
            id="btn-back-report"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="text-[10px] font-bold font-mono tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Interactive Security Hardening Lab
              </span>
              <span className="text-xs font-mono text-slate-500">
                File: {challenge.filename}
              </span>
            </div>
            <h1 className="text-lg font-bold text-slate-100 tracking-tight">{vulnerability.title}</h1>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-800" id="lab-split-screen">
        {/* Instruction Info panel (Left) */}
        <div className="lg:col-span-5 p-6 space-y-6 flex flex-col justify-between bg-slate-950/25" id="lab-instructions-panel">
          <div className="space-y-4">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Task Objective</span>
              <p className="text-xs text-slate-300 leading-relaxed">
                Analyze the configuration snippet served inside the virtual file editor. 
                Identify key legacy parameters which present easy attack surfaces, and secure them. You can type manual changes, edit variables, or click "Load Hardened Template" below if you want to inspect a reference patch layout immediately.
              </p>
            </div>

            <div className="space-y-2 p-4 bg-slate-950 border border-slate-850 rounded-xl">
              <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-400">Vuln Briefing: {vulnerability.cve}</span>
              <p className="text-xs text-slate-400 mt-1">{vulnerability.description}</p>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-500">Exploit Mitigation Guide</span>
              <p className="text-xs text-slate-350 leading-relaxed font-sans">{challenge.explanation}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-850 space-y-3" id="lab-remediation-hints">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowHint(!showHint)}
                className="text-xs px-3 py-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 rounded-lg text-slate-400 transition font-medium cursor-pointer"
                id="btn-toggle-hint"
              >
                {showHint ? 'Hide Hint' : 'Request Diagnostic Hint'}
              </button>
              <button
                type="button"
                onClick={handleApplyFixDirect}
                className="text-xs px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/20 rounded-lg text-emerald-400 transition font-bold cursor-pointer"
                id="btn-template-loader"
              >
                Load Hardened Template
              </button>
            </div>

            {showHint && (
              <div className="p-3.5 bg-amber-500/5 rounded-xl border border-amber-500/10 text-xs text-amber-300 leading-relaxed" id="hint-display-box">
                {vulnerability.remediation}
              </div>
            )}
          </div>
        </div>

        {/* Configuration Editor (Right) */}
        <div className="lg:col-span-7 flex flex-col justify-between min-h-[460px] bg-slate-950/60" id="lab-editor-panel">
          <div className="p-4 border-b border-slate-850/60 bg-slate-950 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileCode className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-mono font-semibold text-slate-300">{challenge.filename}</span>
            </div>
            <span className="text-[9px] uppercase font-bold font-mono tracking-wider text-slate-500 px-2 py-0.5 bg-slate-900 rounded">
              Active Configuration Stream
            </span>
          </div>

          {/* Text Editor Pane */}
          <div className="flex-1 p-3.5" id="editor-viewport">
            <textarea
              id="raw-config-editor"
              value={editorContent}
              onChange={(e) => setEditorContent(e.target.value)}
              className="w-full h-full min-h-[290px] bg-slate-950 font-mono text-xs p-4 rounded-lg border border-slate-850 focus:outline-none focus:border-slate-800 text-emerald-300/90 leading-relaxed resize-none shadow-inner"
              spellCheck="false"
              placeholder="# Modify configurations here..."
            />
          </div>

          {/* Assessment verification outcome footers */}
          <div className="p-4 bg-slate-950 border-t border-slate-850 flex flex-col gap-4">
            {assessmentStatus !== 'pending' && (
              <div
                className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 shadow-sm transition-all duration-300 ${
                  assessmentStatus === 'success'
                    ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-300 shadow-emerald-950/5'
                    : 'bg-rose-500/5 border-rose-500/20 text-rose-300 shadow-rose-950/5'
                }`}
                id="assessment-outcome"
              >
                {assessmentStatus === 'success' ? (
                  <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" id="success-shield" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-400 mt-0.5 flex-shrink-0" id="fault-alert" />
                )}
                <div>
                  <h4 className="font-bold mb-0.5">{assessmentStatus === 'success' ? 'Static Check Succeeded' : 'Static Check Failed'}</h4>
                  <p>{assessmentMsg}</p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between" id="lab-control-bar">
              <span className="text-[10px] font-mono text-slate-500">
                Correct values are validated using static analysis parsing rules.
              </span>

              <button
                type="button"
                onClick={handleScanConfigVerification}
                className="text-xs font-bold px-5 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-slate-950 rounded-lg hover:shadow-lg transition cursor-pointer flex items-center gap-1.5"
                id="btn-run-static-check"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-950" />
                <span>Verify Configuration Patch</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
