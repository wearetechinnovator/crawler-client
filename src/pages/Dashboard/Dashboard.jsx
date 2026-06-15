import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import PropertiesView from '../Property/PropertiesView';
import ApiEventsView from '../../components/ApiEventsView';
import ConsoleStreamView from '../Crawl/ConsoleStreamView';
import EmbedBotView from '../../components/EmbedBotView';
import AnalyticsView from '../../components/AnalyticsView';
import Navbar from '../../components/Navbar';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import useToast from '../../hooks/useToast';
import Toast from '../../components/Toast';



const Dashboard = ({ domain }) => {
	const token = Cookies.get('crawlid');
	const navigate = useNavigate();
	const displayDomain = domain || 'acme-corp-production.com';
	const [loading, setLoading] = useState(false);
	const { toast, showToast, hideToast } = useToast();
	const [propertyData, setPropertyData] = useState();

	const handleStartCrawl = () => {
		navigate('/');
	};


	// Get current Property Data;
	useEffect(() => {
		(async () => {
			try {
				setLoading(true);
				const currentPropertyId = localStorage.getItem("current-prop");
				const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/get-properties/${currentPropertyId}`;
				const req = await fetch(URL, { headers: { "x-crawler": token } })
				const res = await req.json();
				if (req.status !== 200) {
					showToast({ message: res.err, type: 'error' });
					return;
				}

				setPropertyData(res.data);
			} catch (err) {
				console.log(err)
				showToast({ message: "Something went wrong!", type: 'error' });
			} finally {
				setLoading(false);
			}
		})()
	}, [])



	return (
		<div className="min-h-screen bg-background text-on-background flex relative overflow-hidden">
			<Sidebar
				activeTab={'dashboard'}
			/>

			{/* Main Panel Content Area */}
			<main className="grow flex flex-col min-h-screen overflow-y-auto bg-surface-container-lowest/20">
				<Navbar />

				<div className="p-6 flex flex-col gap-5 w-full items-center">
					{/* Green Alert Banner */}
					{/* <div className="bg-emerald-950/15 border border-emerald-500/25 rounded-lg p-4 flex items-start gap-3.5 shadow-lg animate-in fade-in duration-300">
						<div className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0 text-emerald-400 mt-0.5 select-none">
							<span className="material-symbols-outlined text-[13px] font-bold">check</span>
						</div>
						<div>
							<h3 className="text-[13px] font-bold text-emerald-400">Property Connected Successfully</h3>
							<p className="text-[12px] text-on-surface-variant mt-0.5 leading-relaxed">
								The domain has been verified and instrumentation is active. VulneraScan is now monitoring incoming traffic.
							</p>
						</div>
					</div> */}

					{/* Grid Area: Domain details & latency indicator */}
					<div className="w-full">
						{/* Target Domain Card */}
						<div className="md:col-span-2 bg-surface-container border border-outline-variant rounded-xl p-5 shadow-md flex flex-col justify-between">
							<div>
								<div className="flex justify-between items-start mb-2.5 select-none">
									<span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-wider font-semibold opacity-75">
										Target Domain
									</span>
									<div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[9px] font-mono text-emerald-400 font-semibold">
										<span className="w-1 h-1 rounded-full bg-emerald-500"></span>
										<span>API active</span>
									</div>
								</div>

								<h2 className="text-lg font-bold text-on-surface font-mono tracking-tight break-all mb-4">
									{propertyData?.name}
								</h2>
							</div>

							<div className="grid grid-cols-2 gap-x-6 gap-y-3.5 border-t border-outline-variant/40 pt-4 text-[12px] font-mono">
								<div className="flex flex-col gap-0.5">
									<span className="text-[9px] text-on-surface-variant uppercase font-bold opacity-60">Initial Endpoints</span>
									<div className="flex items-center gap-1.5 text-on-surface font-semibold">
										<span className="material-symbols-outlined text-[14px] text-outline select-none">lan</span>
										<span>{propertyData?.total_endpoints} discovered</span>
									</div>
								</div>
							</div>
						</div>
					</div>

					{/* Bottom Callout: Start scan */}
					<div className="content__center__card w-full">
						<h3 className="text-[13px] font-bold text-on-surface mb-2 font-mono uppercase tracking-wider">
							READY TO BUILD YOUR AI KNOWLEDGE BASE?
						</h3>

						<p className="text-[12px] text-on-surface-variant leading-relaxed max-w-xl mb-5 opacity-90">
							Your website is connected and ready. Start a crawl to collect pages and content that will train your AI assistant to provide accurate, context-aware answers.
						</p>

						<div className="flex gap-3 items-center select-none">
							<button
								onClick={() => navigate("/crawl")}
								className="bg-secondary text-white hover:bg-secondary-container hover:text-on-secondary-container transition-all px-4 py-2 rounded font-mono text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-md shadow-secondary/15 transform hover:-translate-y-0.5 active:translate-y-0"
							>
								<span className="material-symbols-outlined text-[15px]">play_arrow</span>
								<span>Start Crawl</span>
							</button>

							<button
								onClick={handleStartCrawl}
								className="border border-outline-variant text-on-surface hover:bg-surface-container transition-colors px-4 py-2 rounded font-mono text-[12px] cursor-pointer"
							>
								<span className="material-symbols-outlined text-[15px] align-middle mr-1.5">settings</span>
								<span>View Scan Settings</span>
							</button>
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

export default Dashboard;
