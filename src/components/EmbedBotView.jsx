import React, { useState } from 'react';

const EmbedBotView = ({ domain }) => {
  const [copied1, setCopied1] = useState(false);
  const [copied2, setCopied2] = useState(false);
  const [copied3, setCopied3] = useState(false);

  const displayDomain = domain || 'acme.com';

  const htmlSnippet = `<!-- VulneraScan Bot Anchor -->\n<div id="vulnerascan-bot-container"></div>`;
  const cssSnippet = `#vulnerascan-bot-container {\n  position: fixed;\n  bottom: 24px;\n  right: 24px;\n  z-index: 9999;\n  pointer-events: none; /* Allows clicks to pass through transparent areas */\n}\n\n/* Ensure the bot itself captures clicks */\n#vulnerascan-bot-container > * {\n  pointer-events: auto;\n}`;
  const jsSnippet = `<script src="https://cdn.vulnerascan.com/bot.js" async defer></script>\n<script>\n  window.addEventListener('load', function() {\n    if (window.VulneraScanBot) {\n      window.VulneraScanBot.init({\n        apiKey: 'vs_live_7x9aB2qP...', // Replace with your production key\n        containerId: 'vulnerascan-bot-container',\n        theme: 'dark',\n        logging: false\n      });\n    } else {\n      console.warn('VulneraScan Bot SDK failed to load.');\n    }\n  });\n</script>`;

  const handleCopy = (text, setCopiedState) => {
    navigator.clipboard.writeText(text);
    setCopiedState(true);
    setTimeout(() => setCopiedState(false), 2000);
  };

  return (
    <div className="p-6 flex flex-col gap-6 w-full max-w-6xl animate-in fade-in duration-300 font-mono select-none">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-on-surface tracking-tight font-sans">Embed Security Chatbot</h1>
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[9px] font-bold text-emerald-400">
              <span>BETA</span>
            </div>
          </div>
          <p className="text-[12px] text-on-surface-variant mt-0.5 opacity-85 font-sans leading-relaxed">
            Copy and paste the following snippets into your website's source code to enable the real-time security assistant. This integration requires active API credentials for your domain.
          </p>
        </div>
      </div>

      {/* Main split-panel grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

        {/* Left Column: Code Snippets */}
        <div className="lg:col-span-2 flex flex-col gap-6">

          {/* Card 1: HTML Container */}
          <div className="bg-surface-container border border-outline-variant rounded-xl p-5 shadow-sm flex flex-col gap-3">
            <div className="flex justify-between items-center select-none">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-surface-container-high border border-outline-variant/60 flex items-center justify-center text-[10px] font-bold">1</span>
                <span className="text-sm font-bold text-on-surface font-sans">HTML Container</span>
              </div>
              <button
                onClick={() => handleCopy(htmlSnippet, setCopied1)}
                className="text-on-surface-variant hover:text-on-surface text-[11px] px-2.5 py-1 rounded bg-surface-container-high hover:bg-surface-container-highest border border-outline-variant transition-colors cursor-pointer flex items-center gap-1.5 font-semibold"
              >
                <span className="material-symbols-outlined text-[14px]">
                  {copied1 ? 'done' : 'content_copy'}
                </span>
                <span>{copied1 ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
            <p className="text-[12px] text-on-surface-variant font-sans leading-relaxed">
              Place this 'div' exactly where you want the chatbot trigger to appear in your DOM, typically just before the closing '&lt;/body&gt;' tag.
            </p>
            <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-4 font-mono text-[12px] text-tertiary leading-relaxed select-all overflow-x-auto whitespace-pre">
              {htmlSnippet}
            </div>
          </div>

          {/* Card 2: Container Styling */}
          <div className="bg-surface-container border border-outline-variant rounded-xl p-5 shadow-sm flex flex-col gap-3">
            <div className="flex justify-between items-center select-none">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-surface-container-high border border-outline-variant/60 flex items-center justify-center text-[10px] font-bold">2</span>
                <span className="text-sm font-bold text-on-surface font-sans">Container Styling</span>
              </div>
              <button
                onClick={() => handleCopy(cssSnippet, setCopied2)}
                className="text-on-surface-variant hover:text-on-surface text-[11px] px-2.5 py-1 rounded bg-surface-container-high hover:bg-surface-container-highest border border-outline-variant transition-colors cursor-pointer flex items-center gap-1.5 font-semibold"
              >
                <span className="material-symbols-outlined text-[14px]">
                  {copied2 ? 'done' : 'content_copy'}
                </span>
                <span>{copied2 ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
            <p className="text-[12px] text-on-surface-variant font-sans leading-relaxed">
              Apply basic positioning to pin the bot to the bottom right of the viewport. The internal widget handles its own responsive sizing.
            </p>
            <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-4 font-mono text-[12px] text-secondary leading-relaxed select-all overflow-x-auto whitespace-pre">
              {cssSnippet}
            </div>
          </div>

        </div>

        {/* Right Column: Environment details & bundle payload metrics */}
        <div className="flex flex-col gap-6">

          {/* Card 4: Current Environment */}
          <div className="bg-surface-container border border-outline-variant rounded-xl p-5 shadow-sm flex flex-col justify-between min-h-[180px]">
            <div>
              <div className="flex items-center gap-2 text-on-surface-variant font-sans font-bold text-[12px] uppercase opacity-75 mb-4 border-b border-outline-variant/35 pb-2">
                <span className="material-symbols-outlined text-[18px]">dns</span>
                <span>Current Environment</span>
              </div>

              <div className="flex flex-col gap-3 font-sans text-[12px]">
                <div>
                  <span className="text-[10px] font-mono text-on-surface-variant block uppercase opacity-60">Active Project</span>
                  <span className="font-bold text-on-surface text-[13px] block mt-0.5">Acme Corp - Production</span>
                </div>
                <div>
                  <span className="text-[10px] font-mono text-on-surface-variant block uppercase opacity-60">Domain Restriction</span>
                  <span className="text-[12px] font-mono font-semibold text-emerald-400 flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span>*.{displayDomain}</span>
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => alert("Redirecting to API Keys Panel...")}
              className="mt-5 w-full border border-outline-variant hover:bg-surface-container-high/40 text-on-surface py-2 rounded font-sans text-[12px] font-semibold transition-all cursor-pointer text-center block"
            >
              Manage API Keys
            </button>
          </div>

          {/* Card 5: Payload Specs */}
          <div className="bg-surface-container border border-outline-variant rounded-xl p-5 shadow-sm flex flex-col min-h-[180px]">
            <div className="flex items-center gap-2 text-on-surface-variant font-sans font-bold text-[12px] uppercase opacity-75 mb-4 border-b border-outline-variant/35 pb-2">
              <span className="material-symbols-outlined text-[18px]">query_stats</span>
              <span>Payload Specs</span>
            </div>

            <div className="flex flex-col gap-3.5 font-sans text-[12px]">
              <div className="flex justify-between items-center border-b border-outline-variant/15 pb-2">
                <span className="text-on-surface-variant opacity-75">Bundle Size</span>
                <span className="font-mono text-on-surface font-semibold">~42kb (gzipped)</span>
              </div>
              <div className="flex justify-between items-center border-b border-outline-variant/15 pb-2">
                <span className="text-on-surface-variant opacity-75">Load Method</span>
                <span className="font-mono text-on-surface font-semibold">Async / Defer</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant opacity-75">SLA</span>
                <span className="font-mono text-emerald-400 font-bold">99.99%</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Card 3: Initialization Script (below the split-layout) */}
      <div className="bg-surface-container border border-outline-variant rounded-xl p-5 shadow-sm flex flex-col gap-3 w-full mt-2">
        <div className="flex justify-between items-center select-none">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-surface-container-high border border-outline-variant/60 flex items-center justify-center text-[10px] font-bold">3</span>
            <span className="text-sm font-bold text-on-surface font-sans">Initialization Script</span>
          </div>
          <button
            onClick={() => handleCopy(jsSnippet, setCopied3)}
            className="text-on-surface-variant hover:text-on-surface text-[11px] px-2.5 py-1 rounded bg-surface-container-high hover:bg-surface-container-highest border border-outline-variant transition-colors cursor-pointer flex items-center gap-1.5 font-semibold"
          >
            <span className="material-symbols-outlined text-[14px]">
              {copied3 ? 'done' : 'content_copy'}
            </span>
            <span>{copied3 ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>
        <p className="text-[12px] text-on-surface-variant font-sans leading-relaxed">
          Initialize the widget with your unique API key. This script loads asynchronously to prevent blocking your main thread.
        </p>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-4 font-mono text-[12px] text-emerald-400 leading-relaxed select-all overflow-x-auto whitespace-pre">
          {jsSnippet}
        </div>
      </div>

    </div>
  );
};

export default EmbedBotView;
