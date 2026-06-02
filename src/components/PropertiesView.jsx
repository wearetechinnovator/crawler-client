import React from 'react';


const PropertiesView = ({ navigate, customDomain }) => {

  const handleCreatePropertyClick = () => {
    navigate('/property/create');
  };

  const handleCompleteSetupClick = () => {
    navigate('/property/verify');
  };

  const propertiesList = [
    {
      id: 1,
      name: "Acme Corp - Production",
      domain: "acme.com",
      status: "Connected", // Connected, Not Connected, Pending, Connection Failed
      crawl: "Running", // Running, Scheduled, Failed, Not Started
      style: "border-outline-variant hover:border-secondary shadow-md"
    },
    {
      id: 2,
      name: "Internal Testing",
      domain: "test-env.internal",
      status: "Not Connected",
      crawl: "-",
      style: "border-outline-variant hover:border-secondary shadow-md"
    },
    {
      id: 3,
      name: "Global E-commerce",
      domain: "shop.global.io",
      status: "Pending",
      crawl: "Scheduled",
      style: "border-outline-variant hover:border-secondary shadow-md"
    },
    {
      id: 4,
      name: "Legacy Portal",
      domain: "old-portal.net",
      status: "Connection Failed",
      crawl: "Failed",
      style: "border-error/40 hover:border-error shadow-lg shadow-error/5 bg-error-container/2"
    }
  ];

  // If a custom domain has been onboarded, we dynamically add it to the top!
  const finalProperties = customDomain
    ? [
      {
        id: 5,
        name: `${customDomain.split('.')[0]} - Production`,
        domain: customDomain,
        status: "Connected",
        crawl: "Running",
        threats: 0,
        style: "border-emerald-500/30 hover:border-emerald-500 shadow-md shadow-emerald-500/5"
      },
      ...propertiesList
    ]
    : propertiesList;

  return (
    <div className="p-6 flex flex-col gap-6 w-full max-w-6xl animate-in fade-in duration-300">
      {/* Header Panel Grid */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 select-none">
        <div>
          <h1 className="text-xl font-bold text-on-surface tracking-tight">Properties</h1>
          <p className="text-[12px] text-on-surface-variant mt-0.5 opacity-80">
            Manage and monitor your digital assets across environments.
          </p>
        </div>
        <button
          onClick={handleCreatePropertyClick}
          className="bg-secondary text-white hover:bg-secondary-container hover:text-on-secondary-container transition-all px-4 py-2 rounded font-mono text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-md shadow-secondary/15 transform hover:-translate-y-0.5 active:translate-y-0 shrink-0 w-fit"
        >
          <span className="material-symbols-outlined text-[15px]">add</span>
          <span>Create Property</span>
        </button>
      </div>

      {/* Properties Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {finalProperties.map((prop) => (
          <div
            key={prop.id}
            className={`bg-surface-container border rounded-xl p-5 flex flex-col justify-between min-h-[220px] transition-all duration-300 ${prop.style}`}
          >
            <div>
              {/* Card Title Block */}
              <div className="flex justify-between items-start mb-1 select-none">
                <h3 className="text-sm font-bold text-on-surface truncate pr-2" title={prop.name}>
                  {prop.name}
                </h3>
                <button className="text-on-surface-variant hover:text-on-surface p-1 rounded hover:bg-surface-container-high/50 cursor-pointer flex items-center justify-center">
                  <span className="material-symbols-outlined text-[16px]">more_vert</span>
                </button>
              </div>

              {/* Domain Label Pill */}
              <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-surface-container-high border border-outline-variant/60 rounded-md text-[10px] font-mono text-on-surface-variant mb-4">
                <span className="opacity-60">@</span>
                <span>{prop.domain}</span>
              </div>

              {/* Grid Metrics Rows */}
              <div className="flex flex-col gap-2.5 font-mono text-[12px] border-t border-outline-variant/30 pt-3.5 mb-4 select-none">
                {/* Status Row */}
                <div className="flex justify-between items-center">
                  <span className="text-on-surface-variant opacity-75">Status</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${prop.status === 'Connected' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' :
                    prop.status === 'Pending' ? 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-400' :
                      prop.status === 'Connection Failed' ? 'bg-error/15 border border-error/25 text-error' :
                        'bg-outline-variant/20 border border-outline-variant/30 text-on-surface-variant'
                    }`}>
                    {prop.status}
                  </span>
                </div>

                {/* Crawl Row */}
                <div className="flex justify-between items-center">
                  <span className="text-on-surface-variant opacity-75">Crawl</span>
                  {prop.crawl === 'Running' ? (
                    <span className="text-secondary font-semibold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] animate-spin">sync</span>
                      <span>Running</span>
                    </span>
                  ) : prop.crawl === 'Scheduled' ? (
                    <span className="text-on-surface flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] text-outline">schedule</span>
                      <span>Scheduled</span>
                    </span>
                  ) : prop.crawl === 'Failed' ? (
                    <span className="text-on-surface-variant opacity-60">Failed</span>
                  ) : (
                    <span className="text-on-surface-variant opacity-50">{prop.crawl}</span>
                  )}
                </div>

                {/* Threats Row */}
                {/* <div className="flex justify-between items-center">
                  <span className="text-on-surface-variant opacity-75">Threats</span>
                  {typeof prop.threats === 'number' ? (
                    <span className={`font-bold flex items-center gap-1 ${prop.threats > 0 ? 'text-error' : 'text-emerald-400'}`}>
                      <span className="material-symbols-outlined text-[14px]">
                        {prop.threats > 0 ? 'gpp_maybe' : 'verified'}
                      </span>
                      <span>{prop.threats}</span>
                    </span>
                  ) : (
                    <span className="text-on-surface-variant opacity-50">{prop.threats}</span>
                  )}
                </div> */}
              </div>
            </div>

            {/* Bottom Card Actions */}
            <div className="w-full shrink-0 select-none">
              {prop.status === 'Not Connected' ? (
                <button
                  onClick={handleCompleteSetupClick}
                  className="w-full bg-secondary hover:bg-secondary-container hover:text-on-secondary-container text-white py-2 rounded font-mono text-[12px] font-semibold transition-all cursor-pointer text-center block shadow-md shadow-secondary/15"
                >
                  Complete Setup
                </button>
              ) : prop.status === 'Connection Failed' ? (
                <button
                  onClick={() => navigate('/')}
                  className="w-full bg-error hover:bg-error-container hover:text-on-error-container text-white py-2 rounded font-mono text-[12px] font-semibold transition-all cursor-pointer text-center block"
                >
                  View Logs
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => navigate('/')}
                    className="border border-outline-variant text-on-surface hover:bg-surface-container transition-colors py-1.5 rounded font-mono text-[12px] font-semibold cursor-pointer text-center block"
                  >
                    View Report
                  </button>
                  <button
                    onClick={handleCompleteSetupClick}
                    className="border border-outline-variant text-on-surface hover:bg-surface-container transition-colors py-1.5 rounded font-mono text-[12px] font-semibold cursor-pointer text-center block"
                  >
                    Settings
                  </button>
                </div>
              )}
            </div>

          </div>
        ))}
      </div>
    </div>
  );
};

export default PropertiesView;
