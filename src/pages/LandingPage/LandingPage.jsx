import React, { useState, useEffect, useRef } from 'react';

const LandingPage = ({ navigate, customDomain }) => {
  // Simulator State:
  // 0 = Normal Overview (Faux properties listed)
  // 1 = Stage 1: Connect (Form to enter property URL)
  // 2 = Stage 2: Verify (Ownership verification meta-tag / file)
  // 3 = Stage 3: Crawl (Active animated spider scan in terminal)
  // 4 = Stage 4: Results (Vulnerability scanner details, report breakdown)
  const [stage, setStage] = useState(0);
  const [domain, setDomain] = useState('');
  const [domainInput, setDomainInput] = useState('');
  const [verificationMethod, setVerificationMethod] = useState('meta'); // 'meta' or 'file'
  const [isVerifying, setIsVerifying] = useState(false);
  
  // Scanning progress states:
  const [scanProgress, setScanProgress] = useState(0);
  const [scanLogs, setScanLogs] = useState([]);
  const [scannedRoutesCount, setScannedRoutesCount] = useState(0);
  const [vulnerabilitiesFound, setVulnerabilitiesFound] = useState({ high: 0, med: 0, low: 0 });

  const terminalEndRef = useRef(null);

  // Automatically start simulated crawl when a custom property is created
  useEffect(() => {
    if (customDomain) {
      setDomain(customDomain);
      setStage(3); // Start crawling immediately
    }
  }, [customDomain]);

  // Auto-scroll terminal logs to bottom
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [scanLogs]);

  // Handle mock log sequence during crawl simulation
  useEffect(() => {
    if (stage !== 3) return;

    // Reset scan configurations
    setScanProgress(0);
    setScannedRoutesCount(0);
    setVulnerabilitiesFound({ high: 0, med: 0, low: 0 });
    
    const logsSequence = [
      { text: '> Initializing spider crawler engine v4.0.1...', delay: 200, progress: 5, routes: 0 },
      { text: `> Target domain validated: ${domain}`, delay: 500, progress: 10, routes: 1 },
      { text: '> Resolving DNS & routing endpoints...', delay: 800, progress: 15, routes: 1 },
      { text: '> [Spider] Mapping navigation routes recursively...', delay: 1200, progress: 20, routes: 3 },
      { text: '> [Spider] Found route: / (Status: 200 OK)', delay: 1500, progress: 25, routes: 5 },
      { text: '> [Spider] Found route: /about-us (Status: 200 OK)', delay: 1800, progress: 30, routes: 8 },
      { text: '> [Spider] Found route: /dashboard (Status: 302 Redirect)', delay: 2100, progress: 35, routes: 12 },
      { text: '> [Spider] Found route: /api/v1/user/auth (Status: 401 Unauthorized)', delay: 2400, progress: 40, routes: 19 },
      { text: '> [Scanner] Running SSL/TLS certificate compliance scan...', delay: 2700, progress: 45, routes: 24 },
      { text: '> [Scanner] SSL Check: TLS 1.3 configured correctly. Secure.', delay: 3000, progress: 50, routes: 28 },
      { text: '> [Scanner] Auditing HTTP response headers...', delay: 3300, progress: 55, routes: 32 },
      { text: '> [Scanner] WARNING: Missing security header "X-Frame-Options" (Severity: Low)', delay: 3600, progress: 60, routes: 39, addLow: true },
      { text: '> [Scanner] WARNING: Content-Security-Policy (CSP) is loosely configured (Severity: Med)', delay: 3900, progress: 65, routes: 45, addMed: true },
      { text: '> [Scanner] Auditing systems ports: 80, 443, 8080, 22...', delay: 4300, progress: 70, routes: 56 },
      { text: '> [Scanner] Port 80: HTTP Redirect active. Secure.', delay: 4700, progress: 75, routes: 72 },
      { text: '> [Scanner] Port 8080: Closed. Secure.', delay: 5100, progress: 80, routes: 94 },
      { text: '> [Scanner] Performing SQL Injection audit on queries...', delay: 5500, progress: 85, routes: 110 },
      { text: '> [Scanner] Testing Cross-Site Scripting (XSS) input protection...', delay: 5900, progress: 90, routes: 125 },
      { text: '> [Spider] Crawl completed. 142 resources mapped successfully.', delay: 6300, progress: 95, routes: 142 },
      { text: '> [System] Vulnerability telemetry generated.', delay: 6700, progress: 98, routes: 142 },
      { text: '> [System] Deploying threat scoring matrix...', delay: 7000, progress: 100, routes: 142 }
    ];

    setScanLogs([{ text: '> System starting...', timestamp: new Date().toLocaleTimeString() }]);

    const timers = [];

    logsSequence.forEach((log) => {
      const timer = setTimeout(() => {
        setScanLogs(prev => [...prev, { text: log.text, timestamp: new Date().toLocaleTimeString() }]);
        setScanProgress(log.progress);
        setScannedRoutesCount(log.routes);
        if (log.addLow) {
          setVulnerabilitiesFound(prev => ({ ...prev, low: prev.low + 1 }));
        }
        if (log.addMed) {
          setVulnerabilitiesFound(prev => ({ ...prev, med: prev.med + 1 }));
        }

        // Advance to Results Page automatically when done
        if (log.progress === 100) {
          setTimeout(() => {
            setStage(4);
          }, 800);
        }
      }, log.delay);
      timers.push(timer);
    });

    return () => timers.forEach(clearTimeout);
  }, [stage, domain]);

  // Form Handlers
  const handleConnectSubmit = (e) => {
    e.preventDefault();
    if (!domainInput.trim()) return;
    
    // Auto-clean domain format (strip http/https and trailing slashes)
    let cleanedDomain = domainInput.trim()
      .replace(/^(https?:\/\/)?(www\.)?/, '')
      .split('/')[0];
    
    setDomain(cleanedDomain);
    setStage(2);
  };

  const startVerification = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setStage(3); // Start crawling
    }, 1800);
  };

  const resetSimulator = () => {
    setStage(0);
    setDomain('');
    setDomainInput('');
    setScanLogs([]);
    setScanProgress(0);
  };

  const startSimulatorWorkflow = () => {
    navigate('/signup');
  };

  return (
    <main className="flex-grow">
      {/* Hero Section */}
      <section className="relative pt-32 pb-24 px-gutter cyber-grid overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background pointer-events-none"></div>
        {/* Abstract background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-secondary-container/10 rounded-full blur-[120px] pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-margin items-center">
          
          {/* Hero Content */}
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-outline-variant bg-surface-container-low mb-6 animate-fade-in">
              <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">System Status: Optimal</span>
            </div>
            
            <h1 className="font-headline-xl text-headline-xl text-on-surface mb-6 leading-tight tracking-tight">
              Secure. Verify. Crawl.
            </h1>
            
            <p className="font-body-lg text-body-lg text-on-surface-variant mb-8 leading-relaxed">
              Protect your digital assets with automated vulnerability scanning. Connect your properties, verify ownership, and start crawling in minutes.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={startSimulatorWorkflow}
                className="bg-secondary-container text-on-secondary-container px-6 py-3 rounded hover:bg-secondary transition-colors font-label-md text-label-md flex items-center gap-2 cursor-pointer transition-all duration-300"
              >
                Create Your First Property
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>arrow_forward</span>
              </button>
              
              <button 
                onClick={startSimulatorWorkflow}
                className="border border-outline-variant text-on-surface px-6 py-3 rounded hover:bg-surface-container transition-colors font-label-md text-label-md cursor-pointer"
              >
                View Documentation
              </button>
            </div>
          </div>

          {/* Interactive Playground Sandbox */}
          <div className="relative w-full h-[400px] lg:h-[500px] rounded-xl border border-outline-variant bg-surface-container-low overflow-hidden glow-accent shadow-2xl flex flex-col">
            
            {/* Faux browser header */}
            <div className="h-10 border-b border-outline-variant bg-surface flex items-center px-4 gap-2 shrink-0 select-none">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-outline-variant"></div>
                <div className="w-3 h-3 rounded-full bg-outline-variant"></div>
                <div className="w-3 h-3 rounded-full bg-outline-variant"></div>
              </div>
              <div className="flex-grow flex justify-center">
                <div className="h-6 w-1/2 bg-surface-container rounded border border-outline-variant flex items-center justify-center">
                  {stage > 0 && (
                    <div className="text-[10px] font-mono text-on-surface-variant flex items-center gap-1">
                      <span className="material-symbols-outlined text-[10px] text-tertiary">lock</span>
                      <span className="truncate">
                        {stage === 1 && "vulnerascan.io/connect"}
                        {stage === 2 && "vulnerascan.io/verify"}
                        {stage === 3 && "vulnerascan.io/crawling"}
                        {stage === 4 && "vulnerascan.io/report"}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Playground Body */}
            <div className="flex-grow relative overflow-hidden flex flex-col">
              
              {/* STAGE 0: Default static image + property overlays matching screenshot */}
              {stage === 0 ? (
                <>
                  <div 
                    className="absolute inset-0 bg-cover bg-center opacity-40 mt-10" 
                    style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuAsn_5t7BUGpo_uiYpbzA5J-axMp9GxcrTYhxDHYYy1OQ8jCXeob5_DapYd5hR6cnfDEF_4V_ca_0j9NhS9sWM8omjVNcNJ49EebCtkHCwDxbPPo1VwTuckmqQeYpuotCGaEcBdTo833Glm-SPm3vPhqUvvXj78nh_PMmjUkmJvXO2avvRFonfmYGQ3SuOrSMQmvUnUZSf0_bDkBzu8qtFzQgVm_2LjDKIcq_iog2u918eNEsY-j-sdQlKRoM_tH6zPxG3lMx7iYjpE')` }}
                  ></div>
                  
                  {/* Overlay UI Elements */}
                  <div className="absolute inset-x-0 bottom-0 top-10 p-6 flex flex-col gap-4 z-10 justify-start select-none">
                    <div 
                      onClick={() => setStage(1)}
                      className="bg-surface-container-high border border-outline-variant rounded p-4 flex justify-between items-center cursor-pointer transition-all duration-300 hover:border-secondary hover:translate-x-1"
                    >
                      <div>
                        <div className="font-label-md text-label-md text-on-surface">api.production.internal</div>
                        <div className="font-body-sm text-body-sm text-on-surface-variant">Last scan: 2 mins ago</div>
                      </div>
                      <div className="flex items-center gap-2 bg-tertiary/10 border border-tertiary px-2 py-1 rounded text-tertiary">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        <span className="font-label-sm text-label-sm">Secure</span>
                      </div>
                    </div>

                    <div 
                      onClick={() => setStage(1)}
                      className="bg-surface-container-high border border-outline-variant rounded p-4 flex justify-between items-center cursor-pointer transition-all duration-300 hover:border-secondary hover:translate-x-1"
                    >
                      <div>
                        <div className="font-label-md text-label-md text-on-surface">staging-env.corp.net</div>
                        <div className="font-body-sm text-body-sm text-on-surface-variant">Scanning in progress...</div>
                      </div>
                      <div className="flex items-center gap-2 bg-secondary-container/20 border border-secondary px-2 py-1 rounded text-secondary animate-pulse">
                        <span className="material-symbols-outlined text-[16px] animate-spin">sync</span>
                        <span className="font-label-sm text-label-sm">Scanning</span>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                /* Interactive Playground Content */
                <div className="absolute inset-0 bg-surface-container-lowest text-on-surface flex flex-col overflow-hidden">
                  
                  {/* STAGE 1: Form to connect site */}
                  {stage === 1 && (
                    <div className="flex-grow flex flex-col p-6 animate-in fade-in duration-200">
                      <div className="mb-4">
                        <span className="text-secondary font-label-sm text-label-sm tracking-widest uppercase font-mono">Protocol 01 / Connect</span>
                        <h3 className="font-headline-md text-lg font-bold text-on-surface mt-1">Connect Your Asset</h3>
                        <p className="text-body-sm text-on-surface-variant text-[13px] mt-0.5">Establish integration between VulneraScan and your target portal.</p>
                      </div>

                      <form onSubmit={handleConnectSubmit} className="flex-grow flex flex-col justify-between">
                        <div className="flex flex-col gap-4">
                          <div className="flex flex-col gap-1.5">
                            <label className="text-[12px] font-semibold text-on-surface uppercase tracking-wider font-mono">Target Hostname / URL</label>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant font-mono text-[13px]">https://</span>
                              <input 
                                type="text"
                                placeholder="target.io"
                                required
                                value={domainInput}
                                onChange={(e) => setDomainInput(e.target.value)}
                                className="w-full pl-[68px] pr-4 py-2.5 bg-surface border border-outline-variant rounded focus:outline-none focus:border-secondary text-sm font-mono text-on-surface transition-colors"
                              />
                            </div>
                          </div>

                          <div className="bg-surface-container border border-outline-variant p-3.5 rounded text-body-sm text-on-surface-variant leading-relaxed text-[13px]">
                            <span className="font-semibold text-on-surface block mb-0.5 font-body-md">Onboarding Note:</span>
                            Our security crawler connects directly to the domain. This simulation performs non-destructive vulnerability probing in a controlled sandbox.
                          </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-4">
                          <button 
                            type="button" 
                            onClick={resetSimulator}
                            className="border border-outline-variant text-on-surface px-4 py-2 rounded text-label-sm font-semibold cursor-pointer hover:bg-surface-container transition-colors"
                          >
                            Cancel
                          </button>
                          <button 
                            type="submit"
                            className="bg-secondary-container text-on-secondary-container hover:bg-secondary px-5 py-2 rounded text-label-sm font-semibold cursor-pointer flex items-center gap-1.5 transition-colors glow-accent"
                          >
                            Connect Domain <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* STAGE 2: Ownership verification */}
                  {stage === 2 && (
                    <div className="flex-grow flex flex-col p-6 animate-in fade-in duration-200">
                      <div>
                        <span className="text-secondary font-label-sm text-label-sm tracking-widest uppercase font-mono">Protocol 02 / Verify</span>
                        <h3 className="font-headline-md text-lg font-bold text-on-surface mt-1">Verify Domain Ownership</h3>
                        <p className="text-body-sm text-on-surface-variant text-[13px]">Establish trust before triggering security audit credentials on <span className="font-mono text-on-surface font-semibold">{domain}</span>.</p>
                      </div>

                      <div className="flex gap-4 border-b border-outline-variant my-3 text-[13px] font-mono shrink-0">
                        <button
                          type="button"
                          onClick={() => setVerificationMethod('meta')}
                          className={`pb-2 border-b-2 font-semibold transition-colors px-2 cursor-pointer ${verificationMethod === 'meta' ? 'border-secondary text-secondary' : 'border-transparent text-on-surface-variant hover:text-on-surface'}`}
                        >
                          HTML Meta Tag
                        </button>
                        <button
                          type="button"
                          onClick={() => setVerificationMethod('file')}
                          className={`pb-2 border-b-2 font-semibold transition-colors px-2 cursor-pointer ${verificationMethod === 'file' ? 'border-secondary text-secondary' : 'border-transparent text-on-surface-variant hover:text-on-surface'}`}
                        >
                          HTTP Hash File
                        </button>
                      </div>

                      <div className="flex-grow flex flex-col justify-between overflow-hidden">
                        {verificationMethod === 'meta' ? (
                          <div className="flex flex-col gap-2 font-mono text-[12px] bg-surface-container border border-outline-variant p-4 rounded text-on-surface-variant">
                            <span className="text-on-surface font-semibold font-body-md block mb-1">Add this meta-tag to root index.html:</span>
                            <div className="bg-surface p-2.5 rounded border border-outline-variant/50 text-[11px] select-all break-all text-tertiary">
                              &lt;meta name="vulnerascan-site-verification" content="vs_hash_a9b1c78e3c45fd" /&gt;
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-2 font-mono text-[12px] bg-surface-container border border-outline-variant p-4 rounded text-on-surface-variant">
                            <span className="text-on-surface font-semibold font-body-md block mb-1">Upload file to website root directory:</span>
                            <div className="flex justify-between items-center bg-surface p-2 rounded border border-outline-variant/50">
                              <div>
                                <div className="text-on-surface font-semibold">vulnerascan-verify.txt</div>
                                <div className="text-[10px] mt-0.5">Content: verify_a9b1c78e3c45fd</div>
                              </div>
                              <span className="material-symbols-outlined text-secondary cursor-pointer hover:opacity-85">download</span>
                            </div>
                          </div>
                        )}

                        <div className="flex justify-end gap-3 mt-4">
                          <button 
                            type="button" 
                            onClick={() => setStage(1)}
                            className="border border-outline-variant text-on-surface px-4 py-2 rounded text-label-sm font-semibold cursor-pointer hover:bg-surface-container transition-colors"
                          >
                            Back
                          </button>
                          <button 
                            type="button"
                            onClick={startVerification}
                            disabled={isVerifying}
                            className="bg-secondary-container text-on-secondary-container hover:bg-secondary px-5 py-2 rounded text-label-sm font-semibold cursor-pointer flex items-center gap-1.5 transition-all glow-accent disabled:opacity-60"
                          >
                            {isVerifying ? (
                              <>
                                <span className="material-symbols-outlined text-[16px] animate-spin">sync</span>
                                <span>Verifying...</span>
                              </>
                            ) : (
                              <>
                                <span className="material-symbols-outlined text-[16px]">verified_user</span>
                                <span>Verify & Scan</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STAGE 3: Active crawling and logs */}
                  {stage === 3 && (
                    <div className="flex-grow flex flex-col p-5 animate-in fade-in duration-200 overflow-hidden">
                      {/* Header Metrics */}
                      <div className="flex justify-between items-center shrink-0 mb-3 border-b border-outline-variant/30 pb-2">
                        <div>
                          <div className="text-secondary font-label-sm text-[11px] tracking-widest uppercase font-mono">PROTOCOL 03 / CRAWLING</div>
                          <h4 className="font-mono text-sm font-bold text-on-surface truncate max-w-[200px] sm:max-w-xs">{domain}</h4>
                        </div>
                        <div className="flex gap-4 text-right font-mono text-[11px]">
                          <div>
                            <div className="text-on-surface-variant">Resources</div>
                            <div className="text-on-surface font-semibold text-sm">{scannedRoutesCount}</div>
                          </div>
                          <div>
                            <div className="text-on-surface-variant">Vulns</div>
                            <div className="text-error font-semibold text-sm">
                              {vulnerabilitiesFound.low + vulnerabilitiesFound.med}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Scanning Screen */}
                      <div className="flex-grow bg-surface border border-outline-variant rounded p-3 font-mono text-[11px] flex flex-col justify-between overflow-hidden relative">
                        <div className="scanning-laser-line"></div>
                        <div className="flex-grow overflow-y-auto mb-2 pr-1 terminal-scroll flex flex-col gap-1">
                          {scanLogs.map((log, index) => (
                            <div 
                              key={index} 
                              className={`log-entry flex gap-2 ${
                                log.text.includes('WARNING') 
                                  ? 'text-error font-medium' 
                                  : log.text.includes('[Spider]') 
                                  ? 'text-secondary' 
                                  : log.text.includes('[Scanner]') 
                                  ? 'text-tertiary-fixed-dim' 
                                  : 'text-on-surface-variant'
                              }`}
                            >
                              <span className="opacity-40 shrink-0 text-[9px]">{log.timestamp}</span>
                              <span className="break-all">{log.text}</span>
                            </div>
                          ))}
                          <div ref={terminalEndRef} />
                        </div>

                        {/* Progress */}
                        <div className="border-t border-outline-variant/30 pt-2 shrink-0 flex items-center justify-between gap-4 font-mono text-[11px] text-on-surface-variant">
                          <div className="flex-grow">
                            <div className="flex justify-between mb-1 text-[10px]">
                              <span>Crawler Thread #1</span>
                              <span>{scanProgress}%</span>
                            </div>
                            <div className="h-1.5 bg-surface-container rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-secondary rounded-full transition-all duration-300"
                                style={{ width: `${scanProgress}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STAGE 4: Final results report */}
                  {stage === 4 && (
                    <div className="flex-grow flex flex-col p-6 animate-in fade-in duration-200 overflow-hidden">
                      <div className="flex justify-between items-start shrink-0 mb-3">
                        <div>
                          <span className="text-tertiary font-label-sm text-label-sm tracking-widest uppercase">Telemetry Complete</span>
                          <h3 className="font-headline-md text-lg font-bold text-on-surface mt-0.5">{domain} Report</h3>
                        </div>
                        <div className="flex items-center gap-1.5 bg-tertiary/10 border border-tertiary px-2 py-0.5 rounded text-tertiary font-label-sm text-[11px] font-bold">
                          <span className="material-symbols-outlined text-[14px]">check_circle</span>
                          <span>Secure</span>
                        </div>
                      </div>

                      <div className="flex-grow flex flex-col justify-between overflow-y-auto pr-1 terminal-scroll">
                        
                        {/* Metrics */}
                        <div className="grid grid-cols-3 gap-2 mb-3 shrink-0">
                          <div className="bg-surface border border-outline-variant rounded p-2 text-center">
                            <div className="text-[10px] font-mono text-on-surface-variant uppercase">Grade</div>
                            <div className="text-xl font-bold text-tertiary mt-0.5">A+</div>
                          </div>
                          <div className="bg-surface border border-outline-variant rounded p-2 text-center">
                            <div className="text-[10px] font-mono text-on-surface-variant uppercase">Pages</div>
                            <div className="text-xl font-bold text-on-surface mt-0.5">142</div>
                          </div>
                          <div className="bg-surface border border-outline-variant rounded p-2 text-center">
                            <div className="text-[10px] font-mono text-on-surface-variant uppercase">Vulns</div>
                            <div className="text-xl font-bold text-error mt-0.5">2</div>
                          </div>
                        </div>

                        {/* Details */}
                        <div className="bg-surface-container border border-outline-variant rounded p-3 font-mono text-[11px] flex flex-col gap-1.5 shrink-0">
                          <div className="flex justify-between border-b border-outline-variant/35 pb-1">
                            <span className="text-on-surface-variant">Host Checked:</span>
                            <span className="text-on-surface font-semibold">{domain}</span>
                          </div>
                          <div className="flex justify-between border-b border-outline-variant/35 pb-1">
                            <span className="text-on-surface-variant">SSL Certificate:</span>
                            <span className="text-tertiary">328 days valid</span>
                          </div>
                          <div className="flex flex-col gap-1 pt-1">
                            <span className="text-on-surface font-semibold text-[10px] uppercase block">Insecure Configs Found:</span>
                            <div className="flex items-center justify-between text-error bg-error/5 border border-error/20 px-2 py-1 rounded text-[10px]">
                              <span>Missing X-Frame-Options Header</span>
                              <span className="bg-error/15 px-1 rounded text-[8px] font-bold">LOW</span>
                            </div>
                          </div>
                        </div>

                        {/* Buttons */}
                        <div className="flex justify-end gap-3 mt-4 shrink-0">
                          <button 
                            type="button" 
                            onClick={resetSimulator}
                            className="border border-outline-variant text-on-surface px-4 py-2 rounded text-label-sm font-semibold cursor-pointer hover:bg-surface-container transition-colors"
                          >
                            Reset
                          </button>
                          <button 
                            type="button"
                            onClick={() => setStage(1)}
                            className="bg-secondary-container text-on-secondary-container hover:bg-secondary px-5 py-2 rounded text-label-sm font-semibold cursor-pointer flex items-center gap-1.5 transition-colors glow-accent"
                          >
                            New Scan <span className="material-symbols-outlined text-[16px]">sync</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Protocol Onboarding Sequence & Bento Grid */}
      <section id="protocol" className="py-24 px-gutter bg-surface-container-lowest">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center mb-16 animate-fade-in">
            <h2 className="font-headline-lg text-headline-lg text-on-surface mb-4">Deployment Protocol</h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto">
              A streamlined, secure process to initiate comprehensive vulnerability scanning across your infrastructure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-column-gap">
            
            {/* Step 1 Bento Card */}
            <div class="bg-surface-container-low border border-outline-variant rounded-xl p-8 relative overflow-hidden group hover:border-secondary transition-colors">
              <div class="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <span class="font-headline-xl text-headline-xl text-outline text-[120px] leading-none">01</span>
              </div>
              <div class="w-12 h-12 bg-surface border border-outline-variant rounded-lg flex items-center justify-center mb-6 text-on-surface">
                <span class="material-symbols-outlined">link</span>
              </div>
              <h3 class="font-headline-md text-headline-md text-on-surface mb-3 relative z-10">Connect</h3>
              <p class="font-body-md text-body-md text-on-surface-variant relative z-10">
                Add your website URL and generate a unique integration file or API key to begin the onboarding sequence.
              </p>
              <div class="mt-8 bg-primary-container p-4 rounded border border-outline-variant font-label-sm text-label-sm text-on-surface-variant font-mono">
                &gt; init --url target.io<br />
                &gt; generating key...
              </div>
            </div>

            {/* Step 2 Bento Card */}
            <div class="bg-surface-container-low border border-outline-variant rounded-xl p-8 relative overflow-hidden group hover:border-secondary transition-colors">
              <div class="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <span class="font-headline-xl text-headline-xl text-outline text-[120px] leading-none">02</span>
              </div>
              <div class="w-12 h-12 bg-surface border border-outline-variant rounded-lg flex items-center justify-center mb-6 text-on-surface">
                <span class="material-symbols-outlined">verified_user</span>
              </div>
              <h3 class="font-headline-md text-headline-md text-on-surface mb-3 relative z-10">Verify</h3>
              <p class="font-body-md text-body-md text-on-surface-variant relative z-10">
                Upload the file to your root directory or add the meta tag to verify ownership and establish trust.
              </p>
              <div class="mt-8 flex items-center justify-between border-b border-outline-variant pb-2">
                <span class="font-label-sm text-label-sm text-on-surface-variant">Status</span>
                <span class="flex items-center gap-1 text-tertiary font-label-sm text-label-sm">
                  <span class="material-symbols-outlined text-[14px]">check</span> Verified
                </span>
              </div>
            </div>

            {/* Step 3 Bento Card */}
            <div class="bg-surface-container-low border border-outline-variant rounded-xl p-8 relative overflow-hidden group hover:border-secondary transition-colors">
              <div class="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <span class="font-headline-xl text-headline-xl text-outline text-[120px] leading-none">03</span>
              </div>
              <div class="w-12 h-12 bg-surface border border-outline-variant rounded-lg flex items-center justify-center mb-6 text-on-surface">
                <span class="material-symbols-outlined">radar</span>
              </div>
              <h3 class="font-headline-md text-headline-md text-on-surface mb-3 relative z-10">Crawl</h3>
              <p class="font-body-md text-body-md text-on-surface-variant relative z-10">
                Once verified, our engine starts deep-crawling for vulnerabilities, misconfigurations, and threats.
              </p>
              <div class="mt-8 h-2 bg-surface-container rounded-full overflow-hidden">
                <div class="h-full bg-secondary w-2/3 rounded-full animate-pulse"></div>
              </div>
            </div>

          </div>
        </div>
      </section>
    </main>
  );
};

export default LandingPage;
