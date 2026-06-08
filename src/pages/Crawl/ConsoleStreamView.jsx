import React, { useState, useEffect, useRef } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';

const ConsoleStreamView = () => {
	const [grepQuery, setGrepQuery] = useState('');
	const [isLive, setIsLive] = useState(true);
	const terminalEndRef = useRef(null);

	const [logs, setLogs] = useState([
		{
			id: 1,
			timestamp: "2026-05-26 14:32:00.003",
			level: "SYSTEM",
			levelStyle: "text-slate-400",
			contentStyle: "text-slate-200",
			content: "Initializing scan sequence across target endpoints..."
		},
		{
			id: 2,
			timestamp: "2026-05-26 14:32:01.241",
			level: "INFO",
			levelStyle: "text-emerald-400 font-bold",
			contentStyle: "text-emerald-400",
			content: "[Connected] Established secure tunnel to primary gateway (10.0.0.123)."
		},
		{
			id: 3,
			timestamp: "2026-05-26 14:32:03.812",
			level: "INFO",
			levelStyle: "text-emerald-400 font-bold",
			contentStyle: "text-emerald-400",
			content: "[Verification Passed] SSL certificates validated. Handshake successful."
		},
		{
			id: 4,
			timestamp: "2026-05-26 14:32:05.109",
			level: "WORKER",
			levelStyle: "text-indigo-400 font-bold",
			contentStyle: "text-slate-200 font-semibold",
			content: "[Crawl Started] Spidering directory structure. Depth Limit set to 5."
		},
		{
			id: 5,
			timestamp: "2026-05-26 14:32:08.441",
			level: "DEBUG",
			levelStyle: "text-slate-500",
			contentStyle: "text-slate-400",
			content: "Scanning /api/v1/users endpoints..."
		},
		{
			id: 6,
			timestamp: "2026-05-26 14:32:11.002",
			level: "DEBUG",
			levelStyle: "text-slate-500",
			contentStyle: "text-slate-400",
			content: "Scanning /api/v1/auth endpoints..."
		},
		{
			id: 7,
			timestamp: "2026-05-26 14:32:15.642",
			level: "CRIT",
			levelStyle: "bg-error text-white font-black px-1.5 rounded uppercase",
			contentStyle: "text-error font-bold flex flex-col gap-2",
			content: (
				<div>
					<span className="flex items-center gap-1.5">
						<span className="material-symbols-outlined text-[14px]">warning</span>
						[Threat Detected] SQL Injection vulnerability found at payload parameter 'id' on /api/v1/auth/reset.
					</span>
					<div className="bg-error/10 border border-error/25 rounded p-3 text-[11px] font-mono text-error/95 max-w-2xl leading-relaxed mt-1.5 shadow-[0_0_15px_rgba(239,68,68,0.05)]">
						<div className="flex flex-col gap-0.5">
							<span>Payload: ' OR 1=1; --</span>
							<span>Response Status: 200 OK (Expected 401/403)</span>
							<span>Vector: CWE-89 (Improper Neutralization of Special Elements used in an SQL Command)</span>
						</div>
					</div>
				</div>
			)
		}
	]);

	// Handle auto-scroll inside the black terminal box
	// useEffect(() => {
	// 	if (terminalEndRef.current) {
	// 		terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
	// 	}
	// }, [logs]);

	// Real-time WSS stream simulation pushing new debug/info logs
	useEffect(() => {
		if (!isLive) return;

		const phrases = [
			{ level: "DEBUG", style: "text-slate-500", contentStyle: "text-slate-400", msg: "Auditing query parameter sanitization..." },
			{ level: "INFO", style: "text-emerald-400 font-bold", contentStyle: "text-emerald-400", msg: "[Scan Step] SSL/TLS certificate compliance check complete." },
			{ level: "DEBUG", style: "text-slate-500", contentStyle: "text-slate-400", msg: "Auditing route: /api/v1/telemetry/heartbeat (Status: 200 OK)" },
			{ level: "WORKER", style: "text-indigo-400 font-bold", contentStyle: "text-slate-200", msg: "[Spider] Checked endpoint tree. 142 endpoints resolved." },
			{ level: "SYSTEM", style: "text-slate-400", contentStyle: "text-slate-300", msg: "Awaiting next automated system heartbeat check..." }
		];

		const timer = setInterval(() => {
			const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];

			const now = new Date();
			const timeStr = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString()}.${String(now.getMilliseconds()).padStart(3, '0')}`;

			const newLog = {
				id: Date.now(),
				timestamp: timeStr,
				level: randomPhrase.level,
				levelStyle: randomPhrase.style,
				contentStyle: randomPhrase.contentStyle,
				content: randomPhrase.msg
			};

			setLogs(prev => [...prev, newLog]);
		}, 4500);

		return () => clearInterval(timer);
	}, [isLive]);



	const handleResetLogs = () => {
		// Reload starting logs
		setLogs([
			{
				id: 1,
				timestamp: "2026-05-26 14:32:00.003",
				level: "SYSTEM",
				levelStyle: "text-slate-400",
				contentStyle: "text-slate-200",
				content: "Initializing scan sequence across target endpoints..."
			},
			{
				id: 2,
				timestamp: "2026-05-26 14:32:01.241",
				level: "INFO",
				levelStyle: "text-emerald-400 font-bold",
				contentStyle: "text-emerald-400",
				content: "[Connected] Established secure tunnel to primary gateway (10.0.0.123)."
			},
			{
				id: 3,
				timestamp: "2026-05-26 14:32:03.812",
				level: "INFO",
				levelStyle: "text-emerald-400 font-bold",
				contentStyle: "text-emerald-400",
				content: "[Verification Passed] SSL certificates validated. Handshake successful."
			},
			{
				id: 4,
				timestamp: "2026-05-26 14:32:05.109",
				level: "WORKER",
				levelStyle: "text-indigo-400 font-bold",
				contentStyle: "text-slate-200 font-semibold",
				content: "[Crawl Started] Spidering directory structure. Depth Limit set to 5."
			},
			{
				id: 5,
				timestamp: "2026-05-26 14:32:08.441",
				level: "DEBUG",
				levelStyle: "text-slate-500",
				contentStyle: "text-slate-400",
				content: "Scanning /api/v1/users endpoints..."
			},
			{
				id: 6,
				timestamp: "2026-05-26 14:32:11.002",
				level: "DEBUG",
				levelStyle: "text-slate-500",
				contentStyle: "text-slate-400",
				content: "Scanning /api/v1/auth endpoints..."
			},
			{
				id: 7,
				timestamp: "2026-05-26 14:32:15.642",
				level: "CRIT",
				levelStyle: "bg-error text-white font-black px-1.5 rounded uppercase",
				contentStyle: "text-error font-bold flex flex-col gap-2",
				content: (
					<div>
						<span className="flex items-center gap-1.5">
							<span className="material-symbols-outlined text-[14px]">warning</span>
							[Threat Detected] SQL Injection vulnerability found at payload parameter 'id' on /api/v1/auth/reset.
						</span>
						<div className="bg-error/10 border border-error/25 rounded p-3 text-[11px] font-mono text-error/95 max-w-2xl leading-relaxed mt-1.5 shadow-[0_0_15px_rgba(239,68,68,0.05)]">
							<div className="flex flex-col gap-0.5">
								<span>Payload: ' OR 1=1; --</span>
								<span>Response Status: 200 OK (Expected 401/403)</span>
								<span>Vector: CWE-89 (Improper Neutralization of Special Elements used in an SQL Command)</span>
							</div>
						</div>
					</div>
				)
			}
		]);
	};



	return (
		<div className="min-h-screen bg-background text-on-background flex relative overflow-hidden">
			<Sidebar
				activeTab={'dashboard'}
			/>
			<main className="grow flex flex-col min-h-screen overflow-y-auto bg-surface-container-lowest/20">
				<Navbar />
				<div className="p-6 flex flex-col gap-5 w-full max-w-6xl animate-in fade-in duration-300 font-mono select-none">
					{/* Title block */}
					<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
						<div>
							<h1 className="text-xl font-bold text-on-surface tracking-tight font-sans">
								Crawling...
							</h1>
							<p className="text-[12px] text-on-surface-variant mt-0.5 opacity-85 font-sans leading-relaxed">
								Live event monitoring and system diagnostics.
							</p>
						</div>
					</div>

					{/* Terminal Sandbox Panel */}
					<div className="w-full bg-[#010813] border border-outline-variant rounded-xl overflow-hidden shadow-2xl flex flex-col min-h-[460px]">

						{/* Terminal Header Bar */}
						<div className="bg-[#0b101b] h-10 border-b border-outline-variant/30 flex items-center justify-between px-4 shrink-0 select-none">
							{/* Faux OS buttons */}
							<div className="flex gap-2">
								<div className="w-3 h-3 rounded-full bg-outline-variant/60"></div>
								<div className="w-3 h-3 rounded-full bg-outline-variant/60"></div>
								<div className="w-3 h-3 rounded-full bg-outline-variant/60"></div>
							</div>
							{/* Live WS connection pill */}
							<div className="flex items-center gap-2">
								<span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
								<span className="text-[10px] text-emerald-400 font-mono">WSS://core-node-01</span>
							</div>
						</div>

						{/* Terminal Box Body */}
						<div className="grow p-5 font-mono text-[11px] leading-relaxed text-slate-200 overflow-y-auto max-h-105 terminal-scroll relative">
							<div className="flex flex-col gap-2.5">
								{/* Ingress blinker pointer */}
								{isLive && logs.length > 0 && (
									<div className="flex items-center gap-4 text-slate-500 select-none">
										<span>[2026-05-26 14:32:18.118]</span>
										<span className="w-14 text-indigo-400 font-bold">[CRAWL]</span>
										<span className="text-slate-300">
											https://www.google.com
											<span className="animate-pulse bg-slate-300 text-transparent font-bold px-0.5">_</span>
										</span>
									</div>
								)}

								<div ref={terminalEndRef} />
							</div>
						</div>
					</div>

				</div>
			</main>

		</div>

	);
};

export default ConsoleStreamView;
