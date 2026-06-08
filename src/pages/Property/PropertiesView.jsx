import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { useNavigate } from 'react-router-dom';
import useToast from '../../hooks/useToast';
import Toast from '../../components/Toast';
import Cookies from 'js-cookie';


const PropertiesView = ({ customDomain }) => {
	const token = Cookies.get('crawlid');
	const navigate = useNavigate();
	const { toast, showToast, hideToast } = useToast();
	const [properties, setProperties] = useState([]);
	const [loading, setLoading] = useState(false);



	useEffect(() => {
		(async () => {
			try {
				setLoading(true);
				const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/get-all-properties`;
				const req = await fetch(URL, {
					headers: {
						"x-crawler": token
					}
				})
				const res = await req.json();
				if (req.status !== 200) {
					showToast({ message: re.err, type: 'error' });
					return;
				}

				setProperties(res.data);
				console.log(res.data[0]);

			} catch (err) {
				showToast({ message: "Something went wrong!", type: 'error' });
			} finally {
				setLoading(false);
			}
		})()
	}, [])


	return (
		<div className="min-h-screen bg-background text-on-background flex relative overflow-hidden">
			<Sidebar activeTab={'properties'} />
			<main className="grow flex flex-col min-h-screen overflow-y-auto bg-surface-container-lowest/20">
				<Navbar />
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
							onClick={() => navigate("//create-property")}
							className="bg-secondary text-white hover:bg-secondary-container hover:text-on-secondary-container transition-all px-4 py-2 rounded font-mono text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-md shadow-secondary/15 transform hover:-translate-y-0.5 active:translate-y-0 shrink-0 w-fit"
						>
							<span className="material-symbols-outlined text-[15px]">add</span>
							<span>Create Property</span>
						</button>
					</div>

					{/* Properties Bento Grid */}
					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						{properties.map((prop) => (
							<div
								key={prop._id}
								className={`bg-surface-container border rounded-xl p-5 flex flex-col justify-between min-h-55 transition-all duration-300`}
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
										<span>{prop.website_url}</span>
									</div>

									{/* Grid Metrics Rows */}
									<div className="flex flex-col gap-2.5 font-mono text-[12px] border-t border-outline-variant/30 pt-3.5 mb-4 select-none">
										{/* Status Row */}
										<div className="flex justify-between items-center">
											<span className="text-on-surface-variant opacity-75">Verification Status</span>
											<span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${prop.is_verified === true ? 'bg-green-500/10 border border-green-500/20 text-green-400' :
												'bg-red-500/10 border border-red-500/20 text-red-400'}`}>
												{prop.is_verified ? 'verified' : 'unverified'}
											</span>
										</div>

										{/* Crawl Row */}
										<div className="flex justify-between items-center">
											<span className="text-on-surface-variant opacity-75">Crawl</span>
											{prop.is_crawled === 'crawling' ? (
												<span className="text-secondary font-semibold flex items-center gap-1">
													<span className="material-symbols-outlined text-[14px] animate-spin">sync</span>
													<span>Running</span>
												</span>
											) : prop.is_crawled === 'pending' ? (
												<span className="text-on-surface flex items-center gap-1">
													<span className="material-symbols-outlined text-[14px] text-outline">schedule</span>
													<span>Pending</span>
												</span>
											) : prop.is_crawled === 'failed' ? (
												<span className="opacity-60 text-red-600">Failed</span>
											) : (
												<span className="text-on-surface-variant opacity-50">Crawled</span>
											)}
										</div>
									</div>
								</div>

								{/* Bottom Card Actions */}
								<div className="w-full shrink-0 select-none">
									{prop.status === 'Not Connected' ? (
										<button
											onClick={null}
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
												View Dashboard
											</button>
											<button
												onClick={() => { }}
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

export default PropertiesView;
