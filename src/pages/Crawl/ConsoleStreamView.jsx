import React, { useState, useEffect, useRef } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Cookies from 'js-cookie';
import useToast from '../../hooks/useToast';
import Toast from '../../components/Toast';
import { io } from "socket.io-client";
import { useSelector } from 'react-redux'



const ConsoleStreamView = () => {
	const token = Cookies.get('crawlid');
	const [grepQuery, setGrepQuery] = useState('');
	const [isLive, setIsLive] = useState(true);
	const terminalEndRef = useRef(null);
	const [loading, setLoading] = useState(false);
	const { toast, showToast, hideToast } = useToast();
	const [logs, setLogs] = useState([]);
	const [crawlStatus, setCrawlStatus] = useState('Crawling...');
	const [currentProperty, setCurrentProperty] = useState({});
	const currentPropertyId = localStorage.getItem("current-prop");
	const property = useSelector((state) => state.property.find(
		(p) => p._id.toString() === currentPropertyId.toString()
	));




	useEffect(() => {
		(async () => {
			try {
				setLoading(true);
				setLogs([]);
				const currentPropertyId = localStorage.getItem("current-prop");
				const URL = `${import.meta.env.VITE_API_URL}/api/v1/web/crawl`;
				const req = await fetch(URL, {
					method: "POST",
					headers: {
						"Content-Type": 'application/json'
					},
					body: JSON.stringify({ token, propertyId: currentPropertyId })
				})
				const res = await req.json();
				if (req.status !== 200) {
					setCrawlStatus("Failed");
					showToast({ message: res.err, type: 'error' });
					return;
				}

				setCrawlStatus("Crawled");

			} catch (err) {
				console.log(err);

				setCrawlStatus("Failed");
				showToast({ message: "Something went wrong!", type: 'error' });
			} finally {
				setLoading(false);
			}
		})()
	}, [])


	useEffect(() => {
		const currentPropertyId = localStorage.getItem("current-prop");
		const socket = io(import.meta.env.VITE_API_URL, {
			autoConnect: false,
			transports: ["websocket"]
		});

		socket.connect();

		socket.emit('join_crawl', { propertyId: currentPropertyId });

		socket.on("page_crawling", (data) => {
			setLogs((pv) => {
				return [...pv, data.url];
			})
		});

		return () => {
			socket.disconnect();
		};
	}, [])



	return (
		<div className="min-h-screen bg-background text-on-background flex relative overflow-hidden">
			<Sidebar activeTab={'dashboard'} />
			<main className="grow flex flex-col min-h-screen overflow-y-auto bg-surface-container-lowest/20">
				<Navbar />
				<div className="p-6 flex flex-col gap-5 w-full max-w-6xl animate-in fade-in duration-300 font-mono select-none">
					{/* Title block */}
					<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
						<div>
							<h1 className="text-xl font-bold text-on-surface tracking-tight font-sans">
								{crawlStatus}
							</h1>
							<p className="text-[12px] text-on-surface-variant mt-0.5 opacity-85 font-sans leading-relaxed">
								Live event monitoring and system diagnostics.
							</p>
						</div>
					</div>

					{/* Terminal Sandbox Panel */}
					<div className="w-full bg-[#010813] border border-outline-variant rounded-xl overflow-hidden shadow-2xl flex flex-col min-h-115">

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
								<span className="text-[10px] text-emerald-400 font-mono">{property?.website_url}</span>
							</div>
						</div>

						{/* Terminal Box Body */}
						<div className="grow p-5 font-mono text-[11px] leading-relaxed text-slate-200 overflow-y-auto max-h-105 terminal-scroll relative">
							<div className="flex flex-col gap-2.5">
								{/* Ingress blinker pointer */}
								{
									logs?.map((l, _) => {
										return (
											<div key={_} className="flex items-center gap-4 text-slate-500 select-none">
												<span>[2026-05-26 14:32:18.118]</span>
												<span className="w-14 text-indigo-400 font-bold">[CRAWL]</span>
												<span className="text-slate-300">
													{l}
													{
														logs.length - 1 === _ && (
															<span className="animate-pulse bg-slate-300 text-transparent  px-0.5">_</span>
														)
													}
												</span>
											</div>
										);
									})
								}

								<div ref={terminalEndRef} />
							</div>
						</div>
					</div>
				</div>
			</main>
			<Toast
				message={toast.message}
				type={toast.type}
				isVisible={toast.isVisible}
				onClose={hideToast}
			/>
		</div>

	);
};

export default ConsoleStreamView;
