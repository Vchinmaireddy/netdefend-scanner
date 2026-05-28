export interface PortInfo {
  port: number;
  protocol: string;
  service: string;
  version: string;
  status: 'Open' | 'Closed' | 'Filtered';
  banner?: string;
}

export interface Vulnerability {
  id: string;
  title: string;
  description: string;
  cve: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  cvss: number;
  remediation: string;
  category: 'Outdated Software' | 'Misconfiguration' | 'Unencrypted Protocol' | 'Authentication Bypass';
  solutionFileFix?: {
    filename: string;
    vulnerableCode: string;
    fixedCode: string;
    explanation: string;
  };
}

export interface SimulatedTarget {
  id: string;
  name: string;
  ip: string;
  os: string;
  type: 'Web Portal' | 'IoT Device' | 'Database Server' | 'Enterprise Active Directory';
  description: string;
  ports: PortInfo[];
  vulnerabilities: Vulnerability[];
}

export interface HardeningChallenge {
  id: string;
  title: string;
  description: string;
  filename: string;
  vulnerableContent: string;
  correctContent: string;
  hint: string;
  explanation: string;
}
