import React, { useState, useEffect } from 'react';

const ApiEventsView = () => {
  const [isPaused, setIsPaused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSource, setSelectedSource] = useState('All');
  
  // Starting set of events matching the screenshot
  const [events, setEvents] = useState([
    {
      id: 1,
      timestamp: "2026-05-26 14:32:01.003",
      method: "POST",
      path: "/v1/scan",
      methodStyle: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
      source: "agent-node-tx-01",
      status: "201 OK",
      statusStyle: "text-emerald-400",
      statusDot: "bg-emerald-500",
      payload: '{"target_ip":"192.168.1.55","scan_type":"deep_vulnerability","depth":3}'
    },
    {
      id: 2,
      timestamp: "2026-05-26 14:31:59.202",
      method: "GET",
      path: "/v1/status",
      methodStyle: "bg-slate-500/10 text-slate-300 border border-slate-500/20",
      source: "dashboard-ui-main",
      status: "200 OK",
      statusStyle: "text-emerald-400",
      statusDot: "bg-emerald-500",
      payload: '{"query":"active_scans","limit":50,"offset":0}'
    },
    {
      id: 3,
      timestamp: "2026-05-26 14:31:50.881",
      method: "WEBHOOK",
      path: "/auth",
      methodStyle: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
      source: "ext-integration-hub",
      status: "401 UNAUTH",
      statusStyle: "text-error font-bold",
      statusDot: "bg-error",
      payload: '{"event":"key_rotation","signature_mismatch":true,"ip":"10.0.82.11"}'
    },
    {
      id: 4,
      timestamp: "2026-05-26 14:31:43.805",
      method: "POST",
      path: "/v1/report",
      methodStyle: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
      source: "agent-aws-eu-west-1",
      status: "201 OK",
      statusStyle: "text-emerald-400",
      statusDot: "bg-emerald-500",
      payload: '{"report_id":"rep_982hsn2","findings":23,"critical_severity":0}'
    },
    {
      id: 5,
      timestamp: "2026-05-26 14:31:30.118",
      method: "PUT",
      path: "/v1/config",
      methodStyle: "bg-teal-500/10 text-teal-400 border border-teal-500/20",
      source: "admin-cli-usr_admin",
      status: "200 OK",
      statusStyle: "text-emerald-400",
      statusDot: "bg-emerald-500",
      payload: '{"update_paths":["/scan_rules/owasp_top_10"],"metadata":{"scope":"all"}}'
    }
  ]);

  // Real-time rolling log generator simulation
  useEffect(() => {
    if (isPaused) return;

    const sources = [
      "agent-node-tx-01", 
      "dashboard-ui-main", 
      "ext-integration-hub", 
      "agent-aws-eu-west-1", 
      "admin-cli-usr_admin", 
      "crawler-worker-east"
    ];

    const endpoints = [
      { method: "GET", path: "/v1/metrics", style: "bg-slate-500/10 text-slate-300 border border-slate-500/20", payload: '{"telemetry":"active","timestamp":1779778}' },
      { method: "POST", path: "/v1/scan", style: "bg-blue-500/10 text-blue-400 border border-blue-500/20", payload: '{"target_ip":"192.168.10.1","scan_type":"port_audit"}' },
      { method: "WEBHOOK", path: "/alert", style: "bg-amber-500/10 text-amber-400 border border-amber-500/20", payload: '{"severity":"HIGH","target":"legacy-env-01","alert_id":"AL-829"}' },
      { method: "DELETE", path: "/v1/property", style: "bg-error/10 text-error border border-error/20", payload: '{"property_id":"VS-PRP-901","confirm":true}' }
    ];

    const statuses = [
      { code: "200 OK", style: "text-emerald-400", dot: "bg-emerald-500" },
      { code: "201 OK", style: "text-emerald-400", dot: "bg-emerald-500" },
      { code: "401 UNAUTH", style: "text-error font-bold", dot: "bg-error" },
      { code: "404 NOT_FOUND", style: "text-error font-bold", dot: "bg-error" }
    ];

    const timer = setInterval(() => {
      const randomSrc = sources[Math.floor(Math.random() * sources.length)];
      const randomEp = endpoints[Math.floor(Math.random() * endpoints.length)];
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
      
      const now = new Date();
      const timeStr = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString()}.${String(now.getMilliseconds()).padStart(3, '0')}`;

      const newEvent = {
        id: Date.now(),
        timestamp: timeStr,
        method: randomEp.method,
        path: randomEp.path,
        methodStyle: randomEp.style,
        source: randomSrc,
        status: randomStatus.code,
        statusStyle: randomStatus.style,
        statusDot: randomStatus.dot,
        payload: randomEp.payload
      };

      setEvents(prev => [newEvent, ...prev.slice(0, 49)]); // cap at 50 events
    }, 4000);

    return () => clearInterval(timer);
  }, [isPaused]);

  // Filtering events based on search input and selected source dropdown
  const filteredEvents = events.filter(e => {
    const matchesSearch = 
      e.source.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.payload.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesSource = selectedSource === 'All' || e.source.includes(selectedSource);
    
    return matchesSearch && matchesSource;
  });

  return (
    <div className="p-6 flex flex-col gap-5 w-full max-w-6xl animate-in fade-in duration-300 font-mono select-none">
      
      {/* Title & Subtitle block */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-on-surface tracking-tight font-sans">API Events</h1>
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[9px] font-bold text-emerald-400">
              <span className="w-1 h-1 rounded-full bg-emerald-500 animate-ping"></span>
              <span>LIVE STREAM ACTIVE</span>
            </div>
          </div>
          <p className="text-[12px] text-on-surface-variant mt-0.5 opacity-85 font-sans leading-relaxed">
            Real-time ingestion monitor for connected security scripts, webhooks, and core API endpoints.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 text-[12px] font-mono shrink-0">
          <button 
            onClick={() => setIsPaused(!isPaused)}
            className="border border-outline-variant text-on-surface hover:bg-surface-container transition-colors px-3 py-1.5 rounded cursor-pointer flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[15px]">
              {isPaused ? 'play_arrow' : 'pause'}
            </span>
            <span>{isPaused ? 'Resume Stream' : 'Pause Stream'}</span>
          </button>
          
          <button 
            onClick={() => alert("Logs exported successfully.")}
            className="bg-secondary text-white hover:bg-secondary-container transition-all px-3 py-1.5 rounded cursor-pointer flex items-center gap-1.5 shadow-md shadow-secondary/15 font-semibold"
          >
            <span className="material-symbols-outlined text-[15px]">download</span>
            <span>Export Logs</span>
          </button>
        </div>
      </div>

      {/* Metrics HUD Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Metric 1 */}
        <div className="bg-surface-container border border-outline-variant rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <span className="text-[9px] text-on-surface-variant uppercase font-bold opacity-60">Events (24H)</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-lg font-bold text-on-surface">1.2M</span>
            <span className="text-[9px] text-emerald-400 font-bold flex items-center">
              <span className="material-symbols-outlined text-[10px]">arrow_upward</span>+12%
            </span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-surface-container border border-outline-variant rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <span className="text-[9px] text-on-surface-variant uppercase font-bold opacity-60">Current QPS</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-lg font-bold text-on-surface">482 <span className="text-[10px] text-on-surface-variant font-normal">req/sec</span></span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-surface-container border border-outline-variant rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <span className="text-[9px] text-on-surface-variant uppercase font-bold opacity-60">Error Rate</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-lg font-bold text-error">0.04%</span>
            <span className="text-[9px] text-emerald-400 font-bold flex items-center">
              <span className="material-symbols-outlined text-[10px]">arrow_downward</span>-2%
            </span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-surface-container border border-outline-variant rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <span className="text-[9px] text-on-surface-variant uppercase font-bold opacity-60">Active Endpoints</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-lg font-bold text-on-surface">14 <span className="text-[11px] text-on-surface-variant font-normal">/ 20</span></span>
          </div>
        </div>
      </div>

      {/* Filters HUD Bar */}
      <div className="bg-surface-container border border-outline-variant rounded-xl p-3 shadow-md flex flex-col sm:flex-row items-center gap-3">
        
        {/* Search Input filter */}
        <div className="relative flex-grow w-full">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant text-[16px]">search</span>
          <input 
            type="text"
            placeholder="Filter payloads, sources, or event types..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-surface border border-outline-variant rounded focus:outline-none focus:border-secondary text-[12px] font-mono text-on-surface transition-colors placeholder:opacity-50"
          />
        </div>

        {/* Sources Dropdown */}
        <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto justify-end">
          <div className="relative">
            <select 
              value={selectedSource}
              onChange={(e) => setSelectedSource(e.target.value)}
              className="appearance-none bg-surface border border-outline-variant rounded pl-3 pr-8 py-1.5 text-[12px] font-mono text-on-surface focus:outline-none focus:border-secondary cursor-pointer"
            >
              <option value="All">All Sources</option>
              <option value="agent-node">agent-node-tx-01</option>
              <option value="dashboard">dashboard-ui-main</option>
              <option value="ext-integration">ext-integration-hub</option>
              <option value="agent-aws">agent-aws-eu-west-1</option>
              <option value="admin-cli">admin-cli-usr_admin</option>
            </select>
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant text-[14px] pointer-events-none select-none">arrow_drop_down</span>
          </div>

          <button className="border border-outline-variant text-on-surface-variant hover:text-on-surface p-1.5 rounded hover:bg-surface-container transition-colors cursor-pointer flex items-center justify-center">
            <span className="material-symbols-outlined text-[16px]">filter_list</span>
          </button>
        </div>
      </div>

      {/* Main Events Ingestions Table */}
      <div className="bg-surface-container border border-outline-variant rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[11px] font-mono whitespace-nowrap">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-lowest/50 text-[10px] text-on-surface-variant uppercase font-bold select-none opacity-80">
                <th className="py-2.5 px-4 font-semibold">Timestamp</th>
                <th className="py-2.5 px-4 font-semibold">Event Type</th>
                <th className="py-2.5 px-4 font-semibold">Source</th>
                <th className="py-2.5 px-4 font-semibold">Status</th>
                <th className="py-2.5 px-4 font-semibold">Payload Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {filteredEvents.length > 0 ? (
                filteredEvents.map((e) => (
                  <tr key={e.id} className="hover:bg-surface-container-high/20 transition-colors duration-150">
                    <td className="py-3.5 px-4 text-on-surface-variant">{e.timestamp}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${e.methodStyle}`}>
                        {e.method} {e.path}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-on-surface font-semibold">{e.source}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-1 h-1 rounded-full ${e.statusDot}`}></span>
                        <span className={e.statusStyle}>{e.status}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-on-surface-variant max-w-[280px] truncate select-all" title={e.payload}>
                      {e.payload}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-on-surface-variant opacity-50">
                    No security ingestions match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination Footer */}
        <div className="border-t border-outline-variant/40 bg-surface-container-lowest/20 py-2.5 px-4 flex items-center justify-between text-[11px] text-on-surface-variant select-none">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Showing latest {filteredEvents.length} events. Stream is connected.</span>
          </div>
          <div className="flex gap-2 items-center">
            <button className="border border-outline-variant/60 hover:bg-surface-container p-0.5 rounded cursor-pointer flex items-center justify-center opacity-55">
              <span className="material-symbols-outlined text-[14px]">chevron_left</span>
            </button>
            <button className="border border-outline-variant/60 hover:bg-surface-container p-0.5 rounded cursor-pointer flex items-center justify-center opacity-55">
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};

export default ApiEventsView;
