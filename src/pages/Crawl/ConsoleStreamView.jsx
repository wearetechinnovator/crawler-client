import React, { useState, useEffect, useRef } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Cookies from 'js-cookie';
import useToast from '../../hooks/useToast';
import Toast from '../../components/Toast';
import { io } from "socket.io-client";
import { useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaCircleCheck } from "react-icons/fa6";




const ConsoleStreamView = () => {
	const token = Cookies.get('crawlid');
	const navigate = useNavigate();
	const { state } = useLocation();
	const terminalEndRef = useRef(null);
	const [loading, setLoading] = useState(false);
	const { toast, showToast, hideToast } = useToast();
	const [logs, setLogs] = useState([]);
	const [crawlStatus, setCrawlStatus] = useState('Crawling...');
	const [currentPropertyId, setCurrentPropertyId] = useState('');
	const property = useSelector((state) => state.property.properties.find(
		(p) => p._id.toString() === currentPropertyId.toString()
	));
	const dialogRef = useRef(null)
	const [siteInfo, setSiteInfo] = useState(null); //Data from Socket;




	// Set propertyid. first check state if not found then get from localhost;
	useEffect(() => {
		const propertyId = state?.propertyId;
		const currentPropertyId = localStorage.getItem("current-prop");
		setCurrentPropertyId(propertyId || currentPropertyId);
	}, [])


	const crawl = async () => {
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
				body: JSON.stringify({
					token, propertyId: currentPropertyId,
					reCrawl: state?.reCrawl,
					sourceId: state?.sourceId
				})
			})
			const res = await req.json();

			if (req.status === 409) {
				// showToast({ message: res.err, type: 'error' });
				return;
			}


			if (req.status !== 200) {
				setCrawlStatus("Failed");
				showToast({ message: res.err, type: 'error' });
				return;
			}

			setCrawlStatus("Crawling...");
			
		} catch (err) {
			setCrawlStatus("Failed");
			showToast({ message: "Something went wrong!", type: 'error' });
		} finally {
			setLoading(false);
		}
	}
	useEffect(() => {
		crawl();
	}, [])

	// Chek Crawl Status;
	useEffect(() => {
		try {
			const currentPropertyId = localStorage.getItem("current-prop");
			const socket = io(import.meta.env.VITE_CRAWL_SOCKET_API_URL, {
				autoConnect: false,
				transports: ["websocket"]
			});

			socket.connect();

			socket.emit('check_crawl', { propertyId: currentPropertyId });

			socket.on("crawl_complete", (data) => {

				if (data.status && data.id === state?.sourceId) {
					setCrawlStatus("Crawled");
					dialogRef.current.showModal()
				} else {
					setCrawlStatus("Failed");
				}
			});

			return () => {
				socket.disconnect();
			};
		} catch (err) {
			return showToast({ message: `Something went wrong`, type: 'error' });
		}
	}, [])


	useEffect(() => {
		const currentPropertyId = localStorage.getItem("current-prop");
		const socket = io(import.meta.env.VITE_CRAWL_SOCKET_API_URL, {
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

		socket.on("siteInfo", (data) => {
			setSiteInfo(data);
		})

		return () => {
			socket.disconnect();
		};
	}, [])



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
									<span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
									<span className="text-[10px] text-emerald-400 font-mono">{property?.website_url}</span>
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
												200 OK
											</div>
											<div className='p-1 px-2 text-xs rounded border border-blue-400 text-blue-400 bg-[#1D3842]'>
												TEXT/HTML
											</div>
										</div>
									</div>
								)
							}

							{/* Terminal Box Body */}
							<div className="grow p-5 font-mono text-[11px] leading-relaxed text-slate-200 overflow-y-auto max-h-105 terminal-scroll relative">
								<div className="flex flex-col gap-2.5">
									{/* Ingress blinker pointer */}
									{
										logs?.map((l, _) => {
											return (
												<div key={_} className="flex items-center gap-4 text-slate-500  ">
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
