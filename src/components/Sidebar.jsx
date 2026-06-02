import React, { useState } from 'react';

const Sidebar = ({ activeTab, setActiveTab, navigate, onCrawlClick }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'properties', label: 'Properties', icon: 'globe' },
    // { id: 'crawl', label: 'Crawl', icon: 'radar' },
    // { id: 'vulnerabilities', label: 'Vulnerabilities', icon: 'gpp_maybe' },
    // { id: 'analytics', label: 'Analytics', icon: 'monitoring' },
    // { id: 'api', label: 'API Events', icon: 'code' },
    // { id: 'logs', label: 'Logs', icon: 'terminal' },
    { id: 'embed', label: 'Embed', icon: 'link' },
    // { id: 'reports', label: 'Reports', icon: 'description' },
  ];

  return (
    <aside className={`bg-surface-container border-r border-outline-variant flex flex-col shrink-0 select-none transition-all duration-300 ease-in-out ${isCollapsed ? 'w-16' : 'w-56'
      }`}>
      {/* Sidebar Header */}
      {isCollapsed ? (
        <div className="h-14 border-b border-outline-variant/60 flex items-center justify-center shrink-0">
          <button
            onClick={() => setIsCollapsed(false)}
            className="text-on-surface-variant hover:text-on-surface p-1 rounded hover:bg-surface-container-high/60 transition-colors cursor-pointer flex items-center justify-center"
            title="Expand Sidebar"
          >
            <span className="material-symbols-outlined text-[20px]">right_panel_close</span>
          </button>
        </div>
      ) : (
        <div className="h-14 border-b border-outline-variant/60 flex items-center px-4 justify-between shrink-0">
          <span
            onClick={() => navigate('/')}
            className="text-sm font-bold text-on-surface tracking-tight cursor-pointer hover:opacity-85 transition-opacity"
          >
            TIS INDIA
          </span>
          <div className="flex items-center gap-1.5">
            {/* <span className="text-[9px] font-mono text-tertiary border border-tertiary/20 px-1 py-0.5 rounded bg-tertiary/5 uppercase font-bold">
              v4.0
            </span> */}
            <button
              onClick={() => setIsCollapsed(true)}
              className="text-on-surface-variant hover:text-on-surface p-1 rounded hover:bg-surface-container-high/60 transition-colors cursor-pointer flex items-center justify-center"
              title="Collapse Sidebar"
            >

              <span className="material-symbols-outlined text-[20px]">right_panel_open</span>
            </button>
          </div>
        </div>
      )}

      {/* Sidebar Nav section */}
      <div className="p-3 flex flex-col gap-4 flex-grow overflow-y-auto overflow-x-hidden">
        <div>


          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id === 'crawl' && onCrawlClick) {
                    onCrawlClick();
                  }
                }}
                title={isCollapsed ? item.label : undefined}
                className={`w-full py-2 rounded-md text-[13px] font-mono flex items-center gap-3 transition-all cursor-pointer ${isCollapsed ? 'justify-center px-0' : 'px-3'
                  } ${activeTab === item.id
                    ? 'bg-secondary text-white dark:text-white font-semibold shadow-md shadow-secondary/15'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/40'
                  }`}
              >
                <span className="material-symbols-outlined text-[18px] shrink-0">
                  {item.icon}
                </span>
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Sidebar Footer */}
      {isCollapsed ? (
        <div className="p-3 border-t border-outline-variant/50 flex flex-col items-center gap-2 shrink-0">
          <button
            onClick={() => navigate('/signin')}
            className="text-on-surface-variant hover:text-error transition-colors p-1.5 rounded hover:bg-surface-container-high/60 flex items-center justify-center cursor-pointer"
            title="Sign Out"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
          </button>
        </div>
      ) : (
        <div className="p-4 border-t border-outline-variant/50 text-[11px] font-mono text-on-surface-variant shrink-0">
          <span className="block opacity-75">Logged in as admin</span>
          <button
            onClick={() => navigate('/signin')}
            className="text-secondary hover:underline cursor-pointer block mt-1 text-[11px] font-mono font-semibold"
          >
            Sign Out
          </button>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
