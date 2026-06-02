import React, { useState } from 'react';

const VerificationMethod = ({ navigate, domain, onCreateProperty }) => {
  const [activeOption, setActiveOption] = useState('html');
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  // Custom states for verification handshake simulation
  const [verificationState, setVerificationState] = useState('editing'); // 'editing', 'waiting', 'success', 'failed'
  const [simulatedOutcome, setSimulatedOutcome] = useState('success'); // 'success' or 'failed'

  const apiKey = "vs_live_6f92h82y39s3p2";
  const propertyId = "VS-PRP-82910";

  const handleCopyKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleCopyScript = (scriptText) => {
    navigator.clipboard.writeText(scriptText);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  const handleVerifyConnection = () => {
    // Notify App of newly verified property domain to trigger home crawler
    if (onCreateProperty && domain) {
      onCreateProperty(domain);
    }
    navigate('/dashboard');
  };

  const handleStartVerification = () => {
    setVerificationState('waiting');

    // Simulate handshake analysis delay
    setTimeout(() => {
      if (simulatedOutcome === 'success') {
        setVerificationState('success');
      } else {
        setVerificationState('failed');
      }
    }, 2000);
  };

  const htmlScriptCode = `<script src="https://cdn.vulnerascan.com/crawler.js"></script>\n<script>\n  vulnera.init({\n    apiKey: "${apiKey}"\n  });\n</script>`;

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col justify-start items-center px-gutter py-16 relative overflow-y-auto cyber-grid">
      {/* Background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-secondary-container/5 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-3xl relative z-10 flex flex-col items-center">

        {verificationState === 'editing' ? (
          <>
            {/* Success Header Pill */}
            <div className="w-14 h-14 bg-tertiary/10 border border-tertiary/20 rounded-full flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(78,222,163,0.15)] shrink-0 animate-bounce">
              <span className="material-symbols-outlined text-tertiary text-[28px] select-none font-bold">check</span>
            </div>

            {/* Title Block */}
            <div className="text-center mb-10 shrink-0">
              <h2 className="font-headline-lg text-headline-lg text-on-surface font-semibold mb-2">Property Successfully Created</h2>
              <p className="text-body-sm text-on-surface-variant max-w-xl leading-relaxed text-sm">
                Your property <span className="text-secondary font-semibold font-mono">"{domain || 'Acme Corp'} - Production"</span> is ready for integration. Follow the steps below to verify ownership and enable scanning.
              </p>
            </div>

            {/* Metadata HUD Card */}
            <div className="w-full bg-surface-container border border-outline-variant rounded-xl p-5 mb-6 flex flex-col sm:flex-row gap-4 sm:gap-0 justify-between items-start sm:items-center shadow-lg shrink-0">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-wider">Property ID</span>
                <span className="text-sm font-semibold font-mono text-on-surface">{propertyId}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-wider">API Key</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold font-mono text-on-surface">{apiKey.slice(0, 11)}...</span>
                  <button
                    onClick={handleCopyKey}
                    className="text-on-surface-variant hover:text-on-surface cursor-pointer p-1 rounded hover:bg-surface-container-high flex items-center justify-center transition-colors"
                    title="Copy API Key"
                  >
                    <span className="material-symbols-outlined text-[16px] select-none">
                      {copiedKey ? 'done' : 'content_copy'}
                    </span>
                  </button>
                </div>
              </div>
              <div className="bg-surface-container-high border border-outline-variant px-4 py-2 rounded-lg flex items-center gap-2 text-on-surface-variant font-label-sm text-[12px]">
                <span className="material-symbols-outlined text-[16px] animate-spin">sync</span>
                <span>Pending Verification</span>
              </div>
            </div>

            {/* Code Tabs Board */}
            <div className="w-full bg-surface-container border border-outline-variant rounded-xl shadow-xl overflow-hidden shrink-0 flex flex-col">

              {/* Active Tab Panel */}
              <div className="p-8 flex flex-col gap-4">

                <div className="flex flex-col gap-3 animate-in fade-in duration-200">
                  <h4 className="font-headline-md text-base font-bold text-on-surface font-mono">Verification File</h4>
                  <p className="text-body-sm text-on-surface-variant text-[13px]">Upload this verification hash file to your web server's primary public folder directory.</p>

                  <div className="bg-surface-container border border-outline-variant p-4 rounded-lg flex items-center justify-between font-mono text-[12px]">
                    <div>
                      <span className="text-on-surface font-semibold block">vulnerascan-verify.txt</span>
                      <span className="text-[10px] text-on-surface-variant block mt-0.5">SHA256: vs_hash_a9b1c78e3c45fd</span>
                    </div>
                    <button
                      onClick={() => handleCopyScript("SHA256: vs_hash_a9b1c78e3c45fd")}
                      className="bg-surface hover:bg-surface-container border border-outline-variant px-3 py-1.5 rounded cursor-pointer transition-colors flex items-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-[16px] text-secondary">download</span>
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Actions Area */}
            <div className="w-full flex flex-col items-center gap-4 mt-8 shrink-0 select-none">
              <p className="text-[12px] font-mono text-on-surface-variant">Once integrated, click "Verify Connection" to start your first scan.</p>
              <div className="flex gap-4 items-center">
                <button
                  onClick={handleStartVerification}
                  className="bg-secondary-container text-on-secondary-container hover:bg-secondary hover:text-on-secondary transition-all px-8 py-3 rounded-lg font-label-md text-label-md cursor-pointer glow-accent font-semibold flex items-center gap-1.5 transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  Verify Connection
                </button>
                <button
                  onClick={() => navigate('/')}
                  className="border border-outline-variant text-on-surface hover:bg-surface-container transition-colors px-8 py-3 rounded-lg font-label-md text-label-md cursor-pointer"
                >
                  Complete Later
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Connection Status View */}
            <div className="text-center mb-10 shrink-0">
              <h2 className="font-headline-lg text-headline-lg text-on-surface font-semibold mb-2">Connection Status</h2>
              <p className="text-body-sm text-on-surface-variant max-w-xl leading-relaxed text-sm">
                We are establishing a secure handshake with your property.
              </p>
            </div>

            {/* Central Status Card */}
            <div className={`w-full max-w-2xl bg-surface-container border rounded-xl p-10 flex flex-col items-center justify-center min-h-[320px] relative overflow-hidden transition-all duration-500 shadow-xl shrink-0 ${verificationState === 'success' ? 'border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.25)]' : 'border-outline-variant'
              }`}>
              {verificationState === 'success' && (
                /* Matrix rain/light leaks effect */
                <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-transparent pointer-events-none animate-pulse"></div>
              )}

              {/* Status Visual Icons */}
              {verificationState === 'waiting' && (
                <div className="w-24 h-24 rounded-full border-2 border-dashed border-secondary/40 flex items-center justify-center mb-6 relative animate-spin">
                  <span className="material-symbols-outlined text-secondary text-[40px] animate-pulse select-none">satellite_alt</span>
                  <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-secondary animate-spin"></div>
                </div>
              )}

              {verificationState === 'failed' && (
                <div className="w-24 h-24 rounded-full bg-error/10 border-2 border-error/30 flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(239,68,68,0.15)] animate-in zoom-in duration-300">
                  <span className="material-symbols-outlined text-error text-[40px] select-none">warning</span>
                </div>
              )}

              {verificationState === 'success' && (
                <div className="w-24 h-24 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center mb-6 relative shadow-[0_0_20px_rgba(16,185,129,0.15)] animate-in zoom-in duration-300">
                  <div className="absolute -inset-2 rounded-full border border-emerald-500/20 animate-ping duration-1000"></div>
                  <div className="absolute -inset-4 rounded-full border border-emerald-500/10 animate-ping duration-1500"></div>
                  <span className="material-symbols-outlined text-emerald-400 text-[40px] font-bold select-none">check</span>
                </div>
              )}

              {/* Status Details */}
              {verificationState === 'waiting' && (
                <div className="text-center flex flex-col items-center">
                  <h3 className="text-headline-md text-xl font-bold text-on-surface mb-3">Waiting for Verification</h3>
                  <code className="text-[12px] font-mono px-3.5 py-1 bg-surface-container-high rounded border border-outline-variant text-on-surface-variant font-semibold">
                    IDLE_STATE_AWAITING_TRIGGER
                  </code>
                </div>
              )}

              {verificationState === 'failed' && (
                <div className="text-center flex flex-col items-center max-w-md animate-in fade-in duration-300">
                  <h3 className="text-headline-md text-xl font-bold text-on-surface mb-3">Verification Failed</h3>

                  <div className="w-full bg-error/20 border border-error/30 text-error-container font-mono text-[11px] py-1.5 px-4 rounded mb-4 font-bold uppercase tracking-wider">
                    ERR_CRAWLER_SCRIPT_NOT_FOUND
                  </div>

                  <p className="text-body-sm text-[13px] text-on-surface-variant leading-relaxed">
                    We could not detect the VulneraScan crawler script on the target domain. Please ensure the snippet is placed correctly in the <span className="font-semibold font-mono text-on-surface bg-surface-container border border-outline-variant px-1 rounded">&lt;head&gt;</span> tag.
                  </p>
                </div>
              )}

              {verificationState === 'success' && (
                <div className="text-center flex flex-col items-center animate-in fade-in duration-300">
                  <h3 className="text-headline-md text-xl font-bold text-emerald-400 mb-3">Property Verified</h3>

                  <div className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-mono text-[11px] py-1.5 px-4 rounded mb-4 font-bold uppercase tracking-wider">
                    HANDSHAKE_COMPLETE_SECURE
                  </div>
                </div>
              )}
            </div>

            {/* Connection Status Page Buttons */}
            <div className="w-full flex flex-col items-center gap-4 mt-8 shrink-0 select-none">
              <div className="flex gap-4 items-center">
                {verificationState === 'success' ? (
                  <button
                    onClick={handleVerifyConnection}
                    className="bg-emerald-500 text-white hover:bg-emerald-600 transition-all px-8 py-3 rounded-lg font-label-md text-label-md cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.3)] font-semibold flex items-center gap-1.5 transform hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <span>Proceed to Scan</span>
                    <span className="material-symbols-outlined text-[18px]">radar</span>
                  </button>
                ) : (
                  <button
                    onClick={handleStartVerification}
                    disabled={verificationState === 'waiting'}
                    className="bg-secondary-container text-on-secondary-container hover:bg-secondary hover:text-on-secondary disabled:opacity-60 transition-all px-8 py-3 rounded-lg font-label-md text-label-md cursor-pointer glow-accent font-semibold flex items-center gap-1.5 transform hover:-translate-y-0.5 active:translate-y-0"
                  >
                    {verificationState === 'waiting' ? (
                      <>
                        <span className="material-symbols-outlined text-[18px] animate-spin">sync</span>
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <span>Retry Verification</span>
                    )}
                  </button>
                )}
                <button
                  onClick={() => setVerificationState('editing')}
                  className="border border-outline-variant text-on-surface hover:bg-surface-container transition-colors px-8 py-3 rounded-lg font-label-md text-label-md cursor-pointer"
                >
                  View Setup Guide
                </button>
              </div>

              {/* Simulated outcome triggers and method switchers */}
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 mt-4 text-[12px] font-mono text-on-surface-variant">
                <button
                  onClick={() => {
                    const nextOutcome = simulatedOutcome === 'success' ? 'failed' : 'success';
                    setSimulatedOutcome(nextOutcome);
                  }}
                  className="hover:text-secondary underline cursor-pointer transition-colors"
                >
                  Simulate Next Result: {simulatedOutcome === 'success' ? 'Failure' : 'Success'}
                </button>
                <button
                  onClick={() => setVerificationState('editing')}
                  className="hover:text-secondary underline cursor-pointer transition-colors"
                >
                  Switch Verification Method
                </button>
              </div>
            </div>
          </>
        )}

      </div>
    </div>
  );
};

export default VerificationMethod;
