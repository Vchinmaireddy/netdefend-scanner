import React, { useState } from 'react';
import { Network, Search, Globe, Shield, Activity, HelpCircle } from 'lucide-react';
import { SimulatedTarget } from '../types';
import { SIMULATED_TARGETS } from '../simulatedData';

interface NetworkSelectorProps {
  onStartScan: (target: SimulatedTarget) => void;
  isScanning: boolean;
}

export const NetworkSelector: React.FC<NetworkSelectorProps> = ({ onStartScan, isScanning }) => {
  const [selectedTargetId, setSelectedTargetId] = useState<string>(SIMULATED_TARGETS[0].id);
  const [customIP, setCustomIP] = useState<string>('192.168.1.120');
  const [customName, setCustomName] = useState<string>('Local Client Network Host');
  const [useCustom, setUseCustom] = useState<boolean>(false);

  // Parse or construct custom targets on the fly
  const handleInitiateScan = () => {
    if (useCustom) {
      // Validate IP or Address format superficially
      const ipRegex = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/;
      const isIP = ipRegex.test(customIP.trim());
      const cleanIP = isIP ? customIP.trim() : '192.168.1.120';
      const cleanName = customName.trim() || 'Custom Network Target';

      // Generate a realistic custom scan target dynamically
      const customTarget: SimulatedTarget = {
        id: 'custom-target',
        name: cleanName,
        ip: cleanIP,
        os: 'Linux Kernel 5.4 (Enterprise Host)',
        type: 'Web Portal',
        description: `Custom target system defined for immediate security evaluation at IP address: ${cleanIP}`,
        ports: [
          { port: 80, protocol: 'TCP', service: 'HTTP', version: 'Nginx 1.18.0', status: 'Open', banner: 'Server: nginx/1.18.0' },
          { port: 443, protocol: 'TCP', service: 'HTTPS', version: 'Nginx 1.18.0', status: 'Open', banner: 'Server: nginx/1.18.0' },
          { port: 22, protocol: 'TCP', service: 'SSH', version: 'OpenSSH 8.2p1', status: 'Open', banner: 'SSH-2.0-OpenSSH_8.2p1 Ubuntu-4ubuntu0.5' },
          { port: 3306, protocol: 'TCP', service: 'MySQL', version: 'MySQL 5.7.33', status: 'Filtered', banner: '' }
        ],
        vulnerabilities: [
          {
            id: 'custom-vuln-nginx',
            title: 'Nginx Legacy Reverse-Proxy Memory Exposure',
            description: 'The nginx daemon contains outdated pipeline response routing triggers susceptible to off-by-one buffer checks.',
            cve: 'CVE-2021-23017',
            severity: 'High',
            cvss: 8.1,
            category: 'Outdated Software',
            remediation: 'Upgrade Nginx to a version updated beyond 1.20.1 to override memory boundary errors.',
            solutionFileFix: {
              filename: '/etc/nginx/nginx.conf',
              vulnerableCode: `# Legacy configuration settings\nkeepalive_timeout 65;\n# worker_connections 768;`,
              fixedCode: `# Hardened workers configure\nkeepalive_timeout 30;\nlimit_conn_zone $binary_remote_addr zone=addr:10m;\nlimit_conn addr 100;\nworker_connections 1024;`,
              explanation: 'Hardening workers and implementing rate bounds prevents high-frequency pipeline overflows.'
            }
          },
          {
            id: 'custom-vuln-unencrypted',
            title: 'Unencrypted Web Transmission Standard Active',
            description: 'Port 80 HTTP transfers administrative control cookies in cleartext layout over public subnets.',
            cve: 'CVE-2015-1635',
            severity: 'Medium',
            cvss: 5.0,
            category: 'Unencrypted Protocol',
            remediation: 'Enforce strict Transport Security guidelines (HSTS) with standard server redirections.',
            solutionFileFix: {
              filename: '/etc/nginx/sites-available/default',
              vulnerableCode: `server {\n    listen 80 default_server;\n    location / {\n        try_files $uri $uri/ =404;\n    }\n}`,
              fixedCode: `server {\n    listen 80 default_server;\n    return 301 https://$host$request_uri;\n}`,
              explanation: 'Configuring direct redirection ensures HTTP agents are immediate upgraded with SSL protection.'
            }
          }
        ]
      };
      onStartScan(customTarget);
    } else {
      const selected = SIMULATED_TARGETS.find(t => t.id === selectedTargetId);
      if (selected) {
        onStartScan(selected);
      }
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl" id="network-selector-container">
      <div className="flex items-center gap-3 mb-5 border-b border-slate-800 pb-4">
        <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400" id="network-pulse-icon">
          <Network className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h2 className="font-semibold text-lg text-slate-100 tracking-tight">Security Assessment Targets</h2>
          <p className="text-xs text-slate-400">Select simulated node or supply target address space below</p>
        </div>
      </div>

      {/* Target Selector Tabs */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-lg mb-6" id="tabs-container">
        <button
          type="button"
          onClick={() => setUseCustom(false)}
          className={`py-2 px-3 text-sm font-medium rounded-md transition-all duration-200 ${
            !useCustom 
              ? 'bg-slate-800 text-slate-100 shadow-sm' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
          id="btn-tab-predefined"
        >
          Preset Lab Profiles
        </button>
        <button
          type="button"
          onClick={() => setUseCustom(true)}
          className={`py-2 px-3 text-sm font-medium rounded-md transition-all duration-200 ${
            useCustom 
              ? 'bg-slate-800 text-slate-100 shadow-sm' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
          id="btn-tab-custom"
        >
          Custom Address Range
        </button>
      </div>

      {!useCustom ? (
        <div className="space-y-4" id="preset-list">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SIMULATED_TARGETS.map((target) => {
              const isSelected = selectedTargetId === target.id;
              return (
                <button
                  key={target.id}
                  type="button"
                  onClick={() => setSelectedTargetId(target.id)}
                  className={`flex flex-col text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'border-emerald-500/40 bg-emerald-950/20 shadow-lg shadow-emerald-950/10'
                      : 'border-slate-800 bg-slate-950/40 hover:border-slate-700 hover:bg-slate-950/80'
                  }`}
                  id={`target-card-${target.id}`}
                >
                  <div className="flex justify-between items-start w-full mb-2">
                    <span className="text-xs font-mono py-0.5 px-2 bg-slate-800 rounded text-slate-300 font-semibold">
                      {target.ip}
                    </span>
                    <span className="text-[10px] uppercase font-mono tracking-wider py-0.5 px-2 rounded font-bold bg-slate-800/40 text-slate-400">
                      {target.type}
                    </span>
                  </div>
                  <h3 className="font-medium text-slate-200 text-sm mb-1">{target.name}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-0.5 flex-1">{target.description}</p>
                  
                  <div className="mt-3 pt-3 border-t border-slate-800/40 flex items-center justify-between w-full text-[10px] font-mono text-slate-500">
                    <span>OS: {target.os}</span>
                    <span>{target.ports.length} Target Ports</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4 bg-slate-950/40 p-4 rounded-xl border border-slate-800/60" id="custom-form">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-400" htmlFor="target-name">Target Indicator Label</label>
            <div className="relative">
              <input
                id="target-name"
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g., Enterprise Web Application Gateway"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 pl-3 pr-10 text-sm text-slate-200 focus:outline-none focus:border-slate-700"
              />
              <Globe className="absolute right-3 top-3 w-4 h-4 text-slate-500" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-400" htmlFor="target-ip">Target IP / Domain Host</label>
            <div className="relative">
              <input
                id="target-ip"
                type="text"
                value={customIP}
                onChange={(e) => setCustomIP(e.target.value)}
                placeholder="e.g., 192.168.1.15"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 pl-3 pr-10 text-sm text-slate-200 font-mono focus:outline-none focus:border-slate-700"
              />
              <Search className="absolute right-3 top-3 w-4 h-4 text-slate-500" />
            </div>
            <p className="text-[10px] text-slate-500 font-mono">Accepts IPv4 address string layouts for sandbox calculations.</p>
          </div>
        </div>
      )}

      {/* Trigger Area */}
      <div className="mt-6 flex flex-col sm:flex-row gap-3 items-center justify-between border-t border-slate-800/60 pt-5" id="trigger-area">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Shield className="w-4 h-4 text-emerald-500" />
          <span>Active assessment modes use standard non-intrusive metadata scanning rules.</span>
        </div>
        <button
          id="btn-scan-trigger"
          type="button"
          disabled={isScanning}
          onClick={handleInitiateScan}
          className={`w-full sm:w-auto px-6 py-2.5 rounded-lg font-medium text-sm transition-all duration-250 flex items-center justify-center gap-2 tracking-tight ${
            isScanning
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
              : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 hover:shadow-lg hover:shadow-emerald-950/20 active:translate-y-[1px] font-semibold cursor-pointer'
          }`}
        >
          {isScanning ? (
            <>
              <Activity className="w-4 h-4 animate-spin text-slate-500" />
              <span>Scanning Target System...</span>
            </>
          ) : (
            <>
              <Search className="w-4 h-4 text-slate-950 stroke-[2.5]" />
              <span>Launch Vulnerability Scan</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
