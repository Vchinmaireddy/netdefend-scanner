import { SimulatedTarget, HardeningChallenge } from './types';

export const SIMULATED_TARGETS: SimulatedTarget[] = [
  {
    id: 'web-portal',
    name: 'Finance Web Production Portal',
    ip: '192.168.12.45',
    os: 'Ubuntu Linux 20.04 LTS',
    type: 'Web Portal',
    description: 'Critical internal billing portal and customer dashboard. Hosts sensitive fiscal transactions but contains legacy administrative access points.',
    ports: [
      { port: 22, protocol: 'TCP', service: 'SSH', version: 'OpenSSH 7.2p2', status: 'Open', banner: 'SSH-2.0-OpenSSH_7.2p2 Ubuntu-4ubuntu2.8' },
      { port: 80, protocol: 'TCP', service: 'HTTP', version: 'Apache httpd 2.4.18', status: 'Open', banner: 'Apache/2.4.18 (Ubuntu)' },
      { port: 443, protocol: 'TCP', service: 'HTTPS', version: 'Apache httpd 2.4.18', status: 'Open', banner: 'Apache/2.4.18 (Ubuntu) OpenSSL/1.0.2g' },
      { port: 8080, protocol: 'TCP', service: 'HTTP-Alt', version: 'Apache Tomcat 8.5.5', status: 'Open', banner: 'Apache-Coyote/1.1' }
    ],
    vulnerabilities: [
      {
        id: 'vuln-ssh-outdated',
        title: 'Legacy SSH Outdated Service Version',
        description: 'The SSH server version is susceptible to user enumeration and timing side-channel attacks, enabling remote attackers to map valid system accounts.',
        cve: 'CVE-2018-15473',
        severity: 'Medium',
        cvss: 5.3,
        category: 'Outdated Software',
        remediation: 'Upgrade OpenSSH package on the host machine to a version greater than or equal to 8.4p1, or enforce certificate-based authentication and disable legacy password authentication entirely.',
        solutionFileFix: {
          filename: '/etc/ssh/sshd_config',
          vulnerableCode: `# Legacy SSH configuration\nPermitRootLogin yes\nPasswordAuthentication yes\nPubkeyAuthentication yes\nX11Forwarding yes\nCiphers aes128-cbc,3des-cbc\nMACs hmac-md5`,
          fixedCode: `# Modern Hardened SSH Configuration\nPermitRootLogin no\nPasswordAuthentication no\nPubkeyAuthentication yes\nX11Forwarding no\nCiphers aes256-gcm@openssh.com,chacha20-poly1305@openssh.com\nMACs hmac-sha2-512-etm@openssh.com`,
          explanation: 'Restraining Root login, setting PasswordAuthentication to no, forcing robust cryptographic Ciphers / MAC algorithms, and only granting key-based access significantly mitigates brute-force entry vectors.'
        }
      },
      {
        id: 'vuln-tomcat-default',
        title: 'Tomcat Manager Panel Credential Exposure',
        description: 'The port 8080 administration panel (/manager/html) utilizes weak credentials (admin/admin), allowing complete authentication bypass and subsequent war-file upload remote code execution (RCE).',
        cve: 'CVE-2022-22965',
        severity: 'Critical',
        cvss: 9.8,
        category: 'Authentication Bypass',
        remediation: 'Modify your tomcat-users.xml file to assign complex, cryptographically secure passwords. Additionally, restrict web access to the tomcat manager URL path strictly to authorized internal localhost IPs.',
        solutionFileFix: {
          filename: '/etc/tomcat8/tomcat-users.xml',
          vulnerableCode: `<tomcat-users>\n  <role rolename="manager-html"/>\n  <user username="admin" password="admin" roles="manager-html"/>\n</tomcat-users>`,
          fixedCode: `<tomcat-users>\n  <role rolename="manager-html"/>\n  <!-- Role revoked from general users. Admin configuration hardened with robust hash storage -->\n  <user username="sec-ops-admin" password="PBKDF2$20000$5c3b5fa7...[Vault_Protected_Secret]" roles="manager-html"/>\n</tomcat-users>`,
          explanation: 'Replacing common usernames with hard-to-guess administrative logins, migrating plain-text credentials to vault-integrated hashed tokens, and configuring firewalls prevents automatic war payload deployments.'
        }
      },
      {
        id: 'vuln-http-unencrypted',
        title: 'Plaintext Communication Channel Active',
        description: 'Port 80 serves unencrypted HTTP traffic. This allows intermediaries to perform Session Hijacking and Man-In-The-Middle (MITM) cleartext password sniffing.',
        cve: 'CVE-2016-8735',
        severity: 'Low',
        cvss: 3.5,
        category: 'Unencrypted Protocol',
        remediation: 'Configure a permanent port 80 HTTP rewrite redirect (HTTP 301 Status Code) pointing to secure HTTPS on port 443 with TLS 1.3 enabled.',
        solutionFileFix: {
          filename: '/etc/apache2/sites-available/000-default.conf',
          vulnerableCode: `<VirtualHost *:80>\n  ServerAdmin webmaster@localhost\n  DocumentRoot /var/www/html\n</VirtualHost>`,
          fixedCode: `<VirtualHost *:80>\n  ServerAdmin webmaster@localhost\n  ServerName secure.finance.portal\n  Redirect permanent / https://secure.finance.portal/\n</VirtualHost>`,
          explanation: 'Creating a strict permanent rewrite rule ensures all legacy HTTP requests are safely upgraded to transport-layer encrypted channels immediately.'
        }
      }
    ]
  },
  {
    id: 'iot-gateway',
    name: 'Smart Infrastructure IoT Gateway',
    ip: '192.168.100.102',
    os: 'Embedded Linux (BusyBox v1.24)',
    type: 'IoT Device',
    description: 'Field telemetry broker managing power-grid sensors. Runs highly restricted embedded components with older industrial telemetry standards.',
    ports: [
      { port: 23, protocol: 'TCP', service: 'TELNET', version: 'telnetd v1.1', status: 'Open', banner: 'Welcome to BusyBox v1.24 Telnet service.' },
      { port: 1883, protocol: 'TCP', service: 'MQTT', version: 'Mosquitto 1.4.15', status: 'Open', banner: 'MQTT v3.1.1 Broker connection accepted.' }
    ],
    vulnerabilities: [
      {
        id: 'vuln-telnet-active',
        title: 'Telnet Insecure Plaintext Management Protocol',
        description: 'Telnet transmits session parameters, administrative handles, and root device passwords across local networks completely unencrypted.',
        cve: 'CVE-2020-10135',
        severity: 'High',
        cvss: 8.1,
        category: 'Unencrypted Protocol',
        remediation: 'Disable the local telnet daemon service. Migrate administration paths entirely to a secured embedded SSH instance configured with specific system access control lists.',
        solutionFileFix: {
          filename: '/etc/inetd.conf',
          vulnerableCode: `# Network services list daemon\ntelnet  stream  tcp     nowait  root    /usr/sbin/telnetd   telnetd -i\nftp     stream  tcp     nowait  root    /usr/sbin/ftpd      ftpd -w`,
          fixedCode: `# Hardened network services - cleartext protocols disabled\n# telnet stream  tcp     nowait  root    /usr/sbin/telnetd   telnetd -i\n# ftp stream  tcp     nowait  root    /usr/sbin/ftpd      ftpd -w\nssh     stream  tcp     nowait  root    /usr/sbin/dropbear  dropbear -r /etc/dropbear_key`,
          explanation: 'Commenting out telnet and ftp inside the system service manager disables active listings. Enabling dropbear SSH ensures secure administrative tunnels.'
        }
      },
      {
        id: 'vuln-mqtt-anon',
        title: 'MQTT Device Channel Lacks Authentication',
        description: 'The Mosquitto MQTT broker configuration permits anonymous publisher and subscriber node actions. Malicious actors could monitor telemetry or mock industrial controller parameters.',
        cve: 'CVE-2017-7650',
        severity: 'High',
        cvss: 7.5,
        category: 'Misconfiguration',
        remediation: 'Disable anonymous client sessions inside your mosquitto.conf and configure explicit client client-certificates or password hash mapping definitions.',
        solutionFileFix: {
          filename: '/etc/mosquitto/mosquitto.conf',
          vulnerableCode: `# Device telemetry configurations\nport 1883\nallow_anonymous true`,
          fixedCode: `# Hardened device configuration\nport 1883\nallow_anonymous false\npassword_file /etc/mosquitto/pwfile`,
          explanation: 'Explicitly setting allow_anonymous to false forces the telemetry engine to challenge each node against a secure key-pair or localized credential registry.'
        }
      }
    ]
  },
  {
    id: 'db-server',
    name: 'Enterprise Central Database Cluster',
    ip: '10.10.80.12',
    os: 'Red Hat Enterprise Linux 8.4',
    type: 'Database Server',
    description: 'Highly secure structured database cluster for warehouse stock and corporate identities. Restricted firewall rules, but database account rules are loose.',
    ports: [
      { port: 3306, protocol: 'TCP', service: 'MySQL', version: 'MySQL Enterprise Server 5.7.12', status: 'Open', banner: '5.7.12-log MySQL Enterprise Server - Community' },
      { port: 5432, protocol: 'TCP', service: 'PostgreSQL', version: 'PostgreSQL 9.6.1', status: 'Open', banner: 'PostgreSQL 9.6.1 on x86_64-pc-linux' }
    ],
    vulnerabilities: [
      {
        id: 'vuln-mysql-root',
        title: 'MySQL Unauthenticated Password Bypass',
        description: 'The MySQL database engine runs shell configurations where the administrative root user account possesses no set password, rendering it accessible via normal network links.',
        cve: 'CVE-2016-6662',
        severity: 'Critical',
        cvss: 9.2,
        category: 'Authentication Bypass',
        remediation: 'Run mysql_secure_installation tool to apply complex root passwords, restrict root actions strictly to physical server localhost, and purge default test query tables.',
        solutionFileFix: {
          filename: '/etc/mysql/mysql.conf.d/mysqld.cnf',
          vulnerableCode: `[mysqld]\nuser = mysql\npid-file = /var/run/mysqld/mysqld.pid\nbind-address = 0.0.0.0\nskip-grant-tables`,
          fixedCode: `[mysqld]\nuser = mysql\npid-file = /var/run/mysqld/mysqld.pid\nbind-address = 127.0.0.1\n# skip-grant-tables removed to enforce strict SQL credentials and localized sockets`,
          explanation: 'Restraining public network bindings and keeping authorization locks active prevents bad actors from executing arbitrary procedures with root status.'
        }
      },
      {
        id: 'vuln-postgres-trust',
        title: 'PostgreSQL Broad Network Trust Authorization Type',
        description: 'The client communication setup inside pg_hba.conf is specified with authentication type "trust" for external subnetworks. This connects any external user without verifying password authenticity.',
        cve: 'CVE-2019-10208',
        severity: 'High',
        cvss: 8.8,
        category: 'Misconfiguration',
        remediation: 'Refactor host authorization directives within pg_hba.conf to mandate "scram-sha-256" encrypted queries for external host networks.',
        solutionFileFix: {
          filename: '/var/lib/pgsql/data/pg_hba.conf',
          vulnerableCode: `# TYPE  DATABASE        USER            ADDRESS                 METHOD\nhost    all             all             0.0.0.0/0               trust`,
          fixedCode: `# TYPE  DATABASE        USER            ADDRESS                 METHOD\nhost    all             all             10.10.80.0/24           scram-sha-256`,
          explanation: 'Restricting client IPs to local enterprise ranges and upgrading default auth rules ensures Postgres credentials are secure.'
        }
      }
    ]
  },
  {
    id: 'ad-controller',
    name: 'Primary Domain Active Directory',
    ip: '10.10.100.2',
    os: 'Windows Server 2019',
    type: 'Enterprise Active Directory',
    description: 'Corporate employee index and group policy command center. Highly defended, but legacy backup service configs are exposed.',
    ports: [
      { port: 135, protocol: 'TCP', service: 'msrpc', version: 'Microsoft Windows RPC', status: 'Open' },
      { port: 445, protocol: 'TCP', service: 'microsoft-ds', version: 'Windows Server SMBv1 Active', status: 'Open', banner: 'Windows Server 2019 SMB dialect v1, v2, v3' }
    ],
    vulnerabilities: [
      {
        id: 'vuln-smb1-active',
        title: 'Legacy SMBv1 File-Share Protocol Active',
        description: 'The controller supports outdated SMBv1 standards susceptible to Windows remote kernel shell code exploits, famously utilized by EternalBlue and WannaCry malware campaigns.',
        cve: 'CVE-2017-0144',
        severity: 'Critical',
        cvss: 10.0,
        category: 'Outdated Software',
        remediation: 'Disable SMBv1 entirely inside the Windows Registry or Server Manager features dashboard and enforce SMB v3.x encryption signature policies.',
        solutionFileFix: {
          filename: 'Registry: HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Services\\LanmanServer\\Parameters',
          vulnerableCode: `RegistryPath: SYSTEM\\CurrentControlSet\\Services\\LanmanServer\\Parameters\nValueName: SMB1\nValueData: 1  (Enabled)`,
          fixedCode: `RegistryPath: SYSTEM\\CurrentControlSet\\Services\\LanmanServer\\Parameters\nValueName: SMB1\nValueData: 0  (Disabled)\nValueName: RequireSecuritySignature\nValueData: 1  (Active Signature Enforcement)`,
          explanation: 'Formally disabling legacy SMB1 values and requiring active cryptographic validation mitigates automatic kernel exploit sweeps.'
        }
      }
    ]
  }
];

export const MOCK_SCAN_LOGS_TEMPLATES: Record<string, string[]> = {
  dns: [
    'Initializing DNS lookup check...',
    'Performing targeted Reverse DNS lookup mapping...',
  ],
  ping: [
    'Sending ICMP echo request packets...',
    'ICMP response resolved. Host is verified as ONLINE.',
  ],
  ports_start: [
    'Initiating high-speed TCP SYN Port Sweep [Core Range: 1 - 10000]...',
  ],
  ports_found: [
    'Discovered active listener on port {port} ({service}). Performing handshakes...',
    'Port {port} state: OPEN | protocol: {proto} | identified as: {service}',
  ],
  banners: [
    'Triggering active Banner Grabbing sequences...',
    'Target banner response resolved for service {service}: "{banner}"',
  ],
  vulnerabilities: [
    'Correlating identified software headers with CVE risk database indices...',
    'WARNING: MATCH DETECTED. Correlated service {service} {version} exposes unresolved vulnerabilities.',
  ],
  finished: [
    'Port diagnostics sequence finalized.',
    'Consolidating active security scan metrics...',
    'Assessment report card compiled successfully.'
  ]
};

export const HARDENING_CHALLENGES: HardeningChallenge[] = [
  {
    id: 'challenge-ssh',
    title: 'Secure Outdated SSH Server Configuration',
    description: 'Ensure the SSH server rejects basic root login attempts over password prompts, locks plain password checks to utilize pubkeys instead, and disables old legacy algorithms.',
    filename: '/etc/ssh/sshd_config',
    vulnerableContent: `PermitRootLogin yes\nPasswordAuthentication yes\nX11Forwarding yes`,
    correctContent: `PermitRootLogin no\nPasswordAuthentication no\nX11Forwarding no`,
    hint: 'Flip "PermitRootLogin" to "no" and "PasswordAuthentication" to "no" to shut down brute-force access lines.',
    explanation: 'Disabling direct root accounts and requiring keypair checks forms the baseline of SSH target protection.'
  },
  {
    id: 'challenge-web-redirect',
    title: 'Enforce Plain HTTP Redirection to SSL',
    description: 'Ensure all incoming administrative port 80 traffic is redirected permanently (301) to the secure web platform.',
    filename: '/etc/apache2/sites-available/000-default.conf',
    vulnerableContent: `<VirtualHost *:80>\n  DocumentRoot /var/www/html\n</VirtualHost>`,
    correctContent: `<VirtualHost *:80>\n  Redirect permanent / https://secure.finance.portal/\n</VirtualHost>`,
    hint: 'Configure a "Redirect permanent /" targeting the secure HTTPS hostname.',
    explanation: 'Forced redirection guarantees that no administration assets transmit critical tokens across standard HTTP cleartext.'
  }
];
