import React, { useState } from 'react';

const AnalyticsView = () => {
  const [timeframe, setTimeframe] = useState('30days');

  const vulnerableEndpoints = [
    { id: 1, path: "/api/v1/auth/reset", score: 95, scoreStyle: "bg-error/15 text-error border-error/20", severity: "Critical", vector: "SQL Injection (CWE-89)", status: "Active" },
    { id: 2, path: "/dashboard/profile/upload", score: 72, scoreStyle: "bg-amber-500/15 text-amber-400 border-amber-500/20", severity: "High", vector: "Remote Code Execution (CWE-434)", status: "Monitoring" },
    { id: 3, path: "/api/v1/user/settings", score: 48, scoreStyle: "bg-indigo-500/15 text-indigo-400 border-indigo-500/20", severity: "Medium", vector: "Cross-Site Scripting (CWE-79)", status: "Patched" },
    { id: 4, path: "/gateway/metadata", score: 24, scoreStyle: "bg-slate-500/15 text-slate-300 border-slate-500/20", severity: "Low", vector: "Information Disclosure (CWE-200)", status: "Patched" }
  ];

  const trendingKeywords = [
    { id: 1, engine: "Google", keyword: "zero day vulnerability scanner", volume: "420K / day", trend: "▲ +280%", trendStyle: "text-emerald-400", badgeStyle: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
    { id: 2, engine: "Bing", keyword: "sql injection cheat sheet", volume: "180K / day", trend: "▲ +190%", trendStyle: "text-emerald-400", badgeStyle: "bg-teal-500/10 text-teal-400 border-teal-500/20" },
    { id: 3, engine: "DuckDuckGo", keyword: "cross site scripting prevention", volume: "95K / day", trend: "▲ +240%", trendStyle: "text-emerald-400", badgeStyle: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
    { id: 4, engine: "Yahoo", keyword: "owasp top 10 vulnerabilities 2026", volume: "70K / day", trend: "▲ +120%", trendStyle: "text-emerald-400", badgeStyle: "bg-purple-500/10 text-purple-400 border-purple-500/20" },
    { id: 5, engine: "Baidu", keyword: "api endpoint gateway security", volume: "210K / day", trend: "▲ +150%", trendStyle: "text-emerald-400", badgeStyle: "bg-red-500/10 text-red-400 border-red-500/20" },
    { id: 6, engine: "Yandex", keyword: "reverse proxy ssl decryption bypass", volume: "85K / day", trend: "▲ +110%", trendStyle: "text-emerald-400", badgeStyle: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" }
  ];

  // Visual custom high-tech chart simulation bars for "Vulnerabilities Over Time"
  const chartDays = [
    { day: "Mon", crit: 4, high: 8, med: 12, low: 18 },
    { day: "Tue", crit: 2, high: 6, med: 10, low: 22 },
    { day: "Wed", crit: 1, high: 9, med: 14, low: 15 },
    { day: "Thu", crit: 5, high: 4, med: 8, low: 20 },
    { day: "Fri", crit: 3, high: 7, med: 16, low: 25 },
    { day: "Sat", crit: 0, high: 2, med: 5, low: 12 },
    { day: "Sun", crit: 0, high: 1, med: 4, low: 9 }
  ];

  return (
    <div className="p-6 flex flex-col gap-5 w-full max-w-6xl animate-in fade-in duration-300 font-mono select-none">

      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-on-surface tracking-tight font-sans">Analytics</h1>
          <p className="text-[12px] text-on-surface-variant mt-0.5 opacity-85 font-sans leading-relaxed">
            Global vulnerability metrics, scan coverage trends, and threat mitigation telemetry.
          </p>
        </div>

        {/* Timeframe Selector */}
        <div className="flex items-center gap-2.5 text-[12px] font-mono shrink-0">
          <div className="relative">
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="appearance-none bg-surface-container border border-outline-variant rounded pl-3 pr-8 py-1.5 text-[12px] font-mono text-on-surface focus:outline-none focus:border-secondary cursor-pointer"
            >
              <option value="24h">Last 24 Hours</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
            </select>
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant text-[14px] pointer-events-none select-none">arrow_drop_down</span>
          </div>

          <button
            onClick={() => alert("Refreshed analytics datasets.")}
            className="border border-outline-variant hover:bg-surface-container text-on-surface px-3 py-1.5 rounded cursor-pointer flex items-center gap-1.5 transition-colors"
          >
            <span className="material-symbols-outlined text-[15px]">refresh</span>
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Stats HUD Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-surface-container border border-outline-variant rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <span className="text-[9px] text-on-surface-variant uppercase font-bold opacity-60">Scan Coverage</span>
          <div className="flex items-baseline justify-between mt-2 mb-1.5">
            <span className="text-lg font-bold text-on-surface">98.6%</span>
            <span className="text-[9px] text-emerald-400 font-bold">Optimal</span>
          </div>
          <div className="h-1 bg-surface-container-high rounded-full overflow-hidden w-full">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: '98.6%' }}></div>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-surface-container border border-outline-variant rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <span className="text-[9px] text-on-surface-variant uppercase font-bold opacity-60">Avg Time to Crawl</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-lg font-bold text-on-surface">4.2 <span className="text-[10px] text-on-surface-variant font-normal">mins</span></span>
            <span className="text-[9px] text-emerald-400 font-bold flex items-center">-18s</span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-surface-container border border-outline-variant rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <span className="text-[9px] text-on-surface-variant uppercase font-bold opacity-60">Resolution Rate</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-lg font-bold text-on-surface">84.3%</span>
            <span className="text-[9px] text-emerald-400 font-bold flex items-center">
              <span className="material-symbols-outlined text-[10px]">arrow_upward</span>+4.2%
            </span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-surface-container border border-outline-variant rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <span className="text-[9px] text-on-surface-variant uppercase font-bold opacity-60">Vulns Patched</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-lg font-bold text-emerald-400">312</span>
            <span className="text-[10px] text-on-surface-variant font-normal">all time</span>
          </div>
        </div>
      </div>

      {/* Main Charts & Visual Gauges Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Card: Vulnerability Severity Trends (2 columns) */}
        <div className="md:col-span-2 bg-surface-container border border-outline-variant rounded-xl p-5 shadow-md flex flex-col justify-between min-h-[300px]">
          <div className="flex justify-between items-center mb-6">
            <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-wider font-semibold opacity-75">
              Threat Severity Ingestions (Weekly)
            </span>
            <div className="flex gap-3 text-[9px] font-bold">
              <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-error"></span>Crit</span>
              <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>High</span>
              <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>Med</span>
              <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>Low</span>
            </div>
          </div>

          {/* Custom HTML/CSS Graph Bars */}
          <div className="flex-grow flex items-end justify-between h-44 px-2 border-b border-outline-variant/40 pb-2 gap-4">
            {chartDays.map((d, index) => {
              const total = d.crit + d.high + d.med + d.low;
              const critHeight = (d.crit / total) * 100;
              const highHeight = (d.high / total) * 100;
              const medHeight = (d.med / total) * 100;
              const lowHeight = (d.low / total) * 100;

              return (
                <div key={index} className="flex flex-col items-center flex-grow group cursor-pointer">
                  {/* Hover tooltip */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-[210px] bg-surface-container-high border border-outline-variant px-2.5 py-1 rounded text-[10px] pointer-events-none text-on-surface z-20 font-bold shadow-lg">
                    {total} Telemetries
                  </div>

                  {/* Stacked Bar Container */}
                  <div className="w-6 sm:w-8 h-36 bg-surface-container-low border border-outline-variant/30 rounded overflow-hidden flex flex-col justify-end transition-all group-hover:border-secondary shadow-sm">
                    <div className="bg-error w-full transition-all" style={{ height: `${critHeight}%` }}></div>
                    <div className="bg-amber-500 w-full transition-all" style={{ height: `${highHeight}%` }}></div>
                    <div className="bg-indigo-500 w-full transition-all" style={{ height: `${medHeight}%` }}></div>
                    <div className="bg-slate-500 w-full transition-all" style={{ height: `${lowHeight}%` }}></div>
                  </div>
                  <span className="text-[10px] text-on-surface-variant font-semibold mt-2 select-none">{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Card: Compliance Status Indicators */}
        <div className="bg-surface-container border border-outline-variant rounded-xl p-5 shadow-md flex flex-col justify-between min-h-[300px]">
          <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-wider font-semibold opacity-75 mb-4 block border-b border-outline-variant/35 pb-2">
            Compliance Telemetries
          </span>

          <div className="flex flex-col gap-4 flex-grow justify-center font-sans text-[12px]">
            {/* Metric 1 */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between font-mono text-[11px] font-bold">
                <span className="text-on-surface-variant">SSL/TLS Configuration</span>
                <span className="text-emerald-400">100%</span>
              </div>
              <div className="h-1.5 bg-surface-container-high rounded-full overflow-hidden w-full">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '100%' }}></div>
              </div>
            </div>

            {/* Metric 2 */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between font-mono text-[11px] font-bold">
                <span className="text-on-surface-variant">HTTP Response Headers</span>
                <span className="text-indigo-400">85%</span>
              </div>
              <div className="h-1.5 bg-surface-container-high rounded-full overflow-hidden w-full">
                <div className="h-full bg-indigo-500 rounded-full" style={{ width: '85%' }}></div>
              </div>
            </div>

            {/* Metric 3 */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between font-mono text-[11px] font-bold">
                <span className="text-on-surface-variant">Content Security Policy</span>
                <span className="text-amber-400">70%</span>
              </div>
              <div className="h-1.5 bg-surface-container-high rounded-full overflow-hidden w-full">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: '70%' }}></div>
              </div>
            </div>

            {/* Metric 4 */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between font-mono text-[11px] font-bold">
                <span className="text-on-surface-variant">Systems Port Lockdown</span>
                <span className="text-emerald-400">100%</span>
              </div>
              <div className="h-1.5 bg-surface-container-high rounded-full overflow-hidden w-full">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '100%' }}></div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Section: Search Engine Trending Keywords */}
      <div className="w-full bg-surface-container border border-outline-variant rounded-xl shadow-lg overflow-hidden mt-2">
        <div className="h-9 bg-surface-container-lowest/50 border-b border-outline-variant/50 px-4 flex items-center justify-between shrink-0 select-none">
          <span className="text-[10px] text-on-surface-variant uppercase font-bold opacity-80">
            Search Engine Trending Keywords
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[11px] font-mono whitespace-nowrap">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-lowest/30 text-[10px] text-on-surface-variant uppercase font-bold select-none opacity-85">
                <th className="py-2.5 px-4 font-semibold">Engine</th>
                <th className="py-2.5 px-4 font-semibold">Trending Query</th>
                <th className="py-2.5 px-4 font-semibold text-right">Volume</th>
                <th className="py-2.5 px-4 font-semibold text-right">Trend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {trendingKeywords.map((tk) => (
                <tr key={tk.id} className="hover:bg-surface-container-high/20 transition-colors duration-150">
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${tk.badgeStyle}`}>
                      {tk.engine}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-on-surface font-semibold truncate max-w-[400px]" title={tk.keyword}>
                    {tk.keyword}
                  </td>
                  <td className="py-3 px-4 text-right text-on-surface-variant">{tk.volume}</td>
                  <td className={`py-3 px-4 text-right font-bold ${tk.trendStyle}`}>{tk.trend}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AnalyticsView;
