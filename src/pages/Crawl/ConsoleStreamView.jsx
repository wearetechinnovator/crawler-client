import { useState, useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Cookies from 'js-cookie';
import useToast from '../../hooks/useToast';
import Toast from '../../components/Toast';
import { io } from "socket.io-client";
import { useLocation, useNavigate } from 'react-router-dom';
import { FaCircleCheck } from "react-icons/fa6";




const ConsoleStreamView = () => {
	const token = Cookies.get('crawlid');
	const navigate = useNavigate();
	const { state } = useLocation();
	const terminalRef = useRef(null);
	const [loading, setLoading] = useState(false);
	const { toast, showToast, hideToast } = useToast();
	const [logs, setLogs] = useState([]);
	const [crawlStatus, setCrawlStatus] = useState('Crawling...');
	const currentPropertyId = state?.propertyId || localStorage.getItem("current-prop");
	const sourceId = state?.sourceId;
	const [revision, setRevision] = useState(0);
	const [connected, setConnected] = useState(false);
	const request = useRef(null);
	const dialogRef = useRef(null)
	const [siteInfo, setSiteInfo] = useState(null); //Data from Socket;

	useLayoutEffect(() => {
		const terminal = terminalRef.current;
		terminal.scrollTop = terminal.scrollHeight;
	}, [logs.length]);

	const crawl = async () => {
		const controller = new AbortController();
		request.current = controller;
		try {
			setLoading(true);
			setCrawlStatus("Crawling...");
			setLogs([]);
			setSiteInfo(null);
			const req = await fetch(import.meta.env.VITE_API_URL + "/api/v1/web/crawl", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ token, propertyId: currentPropertyId, sourceId }),
				signal: controller.signal
			});
			const res = await req.json();
			if (!req.ok && req.status !== 409) {
				setCrawlStatus("Failed");
				showToast({ message: res.err, type: 'error' });
				return;
			}

			// Refresh and browser history should resume this crawl.
			if (!state.watching) navigate("/crawl", { replace: true, state: { ...state, watching: true } });
		} catch {
			if (controller.signal.aborted) return;
			setCrawlStatus("Failed");
			showToast({ message: "Unable to start the crawl.", type: 'error' });
		} finally {
			setLoading(false);
		}
	}

	const startCrawl = useEffectEvent(() => {
		if (!state.watching) crawl();
	});
	
	const started = useRef(null);
	useEffect(() => {
		if (!sourceId || !currentPropertyId || !token) {
			navigate("/data-source", { replace: true });
			return;
		}
		const socket = io(import.meta.env.VITE_CRAWL_SOCKET_API_URL, {
			transports: ["websocket"],
			auth: { role: "crawl", propertyId: currentPropertyId, token, progress: true }
		});
		const startOnce = () => {
			if (started.current !== sourceId) {
				started.current = sourceId;
				startCrawl();
			}
		};
		const fallback = setTimeout(startOnce, 1500);
		socket.on("connect", () => {
			setConnected(true);
			startOnce();
			setRevision(value => value + 1);
		});
		socket.on("connect_error", err => {
			if (![400, 401, 404].includes(err.data?.status)) return;
			clearTimeout(fallback);
			setCrawlStatus("Failed");
			showToast({ message: "Unable to access this property. Please sign in again.", type: "error" });
		});
		socket.on("disconnect", () => setConnected(false));
		socket.on("crawl_complete", data => {
			if (data.id === sourceId) setRevision(value => value + 1);
		});
		socket.on("page_crawling", data => {
			if (data.sourceId !== sourceId) return;
			const row = { url: data.url, time: new Date().toLocaleTimeString() };
			setLogs(rows => [...rows, row]);
		});
		socket.on("siteInfo", data => {
			if (data.sourceId === sourceId) setSiteInfo(data);
		});
		return () => {
			clearTimeout(fallback);
			request.current?.abort();
			socket.removeAllListeners();
			socket.disconnect();
		};
	}, [currentPropertyId, sourceId, token, navigate, showToast]);

	useEffect(() => {
		if (!state?.watching || loading || crawlStatus !== "Crawling...") return;
		const controller = new AbortController();
		let timer;
		const checkStatus = async () => {
			try {
				const url = import.meta.env.VITE_API_URL + "/api/v1/web/crawl/" + sourceId + "?propertyId=" + currentPropertyId;
				const req = await fetch(url, {
					headers: { "x-crawler": token },
					signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)])
				});
				const res = await req.json();
				if (controller.signal.aborted) return;
				if (req.ok && res.data.is_crawled !== "crawling") {
					const success = res.data.is_crawled === "crawled";
					setCrawlStatus(success ? "Crawled" : "Failed");
					if (success && !dialogRef.current?.open) dialogRef.current?.showModal();
					return;
				}
				if (!req.ok && req.status < 500) {
					setCrawlStatus("Failed");
					showToast({ message: res.err, type: "error" });
					return;
				}
			} catch {
				if (controller.signal.aborted) return;
			}
			timer = setTimeout(checkStatus, 8000);
		};
		checkStatus();
		return () => {
			controller.abort();
			clearTimeout(timer);
		};
	}, [state?.watching, currentPropertyId, sourceId, token, revision, loading, crawlStatus, showToast]);

	return (
		<div className="min-h-screen bg-background text-on-background flex relative">
			<Sidebar activeTab={'dashboard'} />
			<div className="content__body">
				<Navbar />
				<main>
					<div className="p-6 flex flex-col gap-5 w-full max-w-6xl animate-in fade-in duration-300 font-mono ">
						{/* Title block */}
						<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
							<div>
								<h1 className="text-xl font-bold text-on-surface tracking-tight font-sans flex items-center">
									{
										loading && (
											<span className="text-secondary font-semibold flex items-center gap-1">
												<span className="material-symbols-outlined text-[14px] animate-spin">sync</span>
											</span>
										)
									}
									<span>{crawlStatus}</span>
								</h1>
								<p className="text-[12px] text-on-surface-variant mt-0.5 opacity-85 font-sans leading-relaxed">
									Live event monitoring and system diagnostics.
								</p>
							</div>
						</div>

						{/* Terminal Sandbox Panel */}
						<div className="w-full bg-[#010813] border border-outline-variant rounded-xl overflow-hidden shadow-2xl flex flex-col min-h-110">
							{/* Terminal Header Bar */}
							<div className="bg-[#0b101b] h-10 border-b border-outline-variant/30 flex items-center justify-between px-4 shrink-0">
								{/* Faux OS buttons */}
								<div className="flex gap-2">
									<div className="w-3 h-3 rounded-full bg-red-500"></div>
									<div className="w-3 h-3 rounded-full bg-yellow-500"></div>
									<div className="w-3 h-3 rounded-full bg-green-500"></div>
								</div>
								{/* Live WS connection pill */}
								<div className="flex items-center gap-2">
									<span className={connected ? "w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" : "w-1.5 h-1.5 rounded-full bg-yellow-500"}></span>
									<span className="text-[10px] text-emerald-400 font-mono">{state?.name || logs[0]?.url}</span>
								</div>
							</div>

							{/* Page title, and favicon */}
							{
								siteInfo && (
									<div className='w-full p-2 bg-[#1E293B] flex items-center justify-between'>
										<div className='flex items-center gap-3'>
											<img src={siteInfo.favicon}
												alt=""
												className='h-8 bg-[#353F4F] p-1 rounded'
											/>
											<h1 className='text-xs text-white'>{siteInfo.title}</h1>
										</div>
										<div className='flex items-center gap-3'>
											<div className='p-1 px-2 text-xs rounded border border-green-500 text-green-500 bg-[#1D3842]'>
												{siteInfo.status}
											</div>
											<div className='p-1 px-2 text-xs rounded border border-blue-400 text-blue-400 bg-[#1D3842]'>
												{siteInfo.contentType?.toUpperCase()}
											</div>
										</div>
									</div>
								)
							}

							{/* Terminal Box Body */}
							<div ref={terminalRef} className="grow p-5 font-mono text-[11px] leading-relaxed text-slate-200 overflow-y-auto max-h-105 terminal-scroll relative">
								<div className="flex flex-col gap-2.5">
									{/* Ingress blinker pointer */}
									{
										logs?.map((l, _) => {
											return (
												<div key={_} className="flex items-center gap-4 text-slate-500  ">
													<span>[{l.time}]</span>
													<span className="w-14 text-indigo-400 font-bold">[CRAWL]</span>
													<span className="text-slate-300">
														{l.url}
														{
															crawlStatus === "Crawling..." && logs.length - 1 === _ && (
																<span className="animate-pulse bg-slate-300 text-transparent  px-0.5">_</span>
															)
														}
													</span>
												</div>
											);
										})
									}
								</div>
							</div>
						</div>
					</div>
				</main>
			</div>

			<Toast
				message={toast.message}
				type={toast.type}
				isVisible={toast.isVisible}
				onClose={hideToast}
			/>
			<dialog ref={dialogRef} className='bg-white rounded-xl w-sm mx-auto mt-20 shadow-2xl transition border-none outline-none'>
				<div className='p-4 flex flex-col items-center justify-between gap-3'>
					<FaCircleCheck size={30} className='text-green-700' />
					<h1 className='font-semibold'>Crawl Successfully Completed</h1>
					<p className='text-xs text-center max-w-75 text-gray-500'>
						The automation engine has finished processing your property. All data is ready for review.
					</p>
					<div className='w-full flex items-center gap-4 justify-center mt-2'>
						<button
							onClick={() => navigate(-1)}
							className='w-20 rounded bg-gray-300 hover:bg-gray-200 py-2 text-xs cursor-pointer'
						>
							OK
						</button>
						<button
							onClick={() => {
								dialogRef.current.close();
								crawl();
							}}
							className='w-20 rounded bg-blue-400 hover:bg-blue-300 py-2 text-xs text-white cursor-pointer'
						>
							Re-Crawl
						</button>
					</div>
				</div>
			</dialog>
		</div>

	);
};

export default ConsoleStreamView;
