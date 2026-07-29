import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { useNavigate } from 'react-router-dom';
import useToast from '../../hooks/useToast';
import Toast from '../../components/Toast';
import Cookies from 'js-cookie';
import { useDispatch, useSelector } from 'react-redux';
import { io } from "socket.io-client";
import { add } from '@/store/propertySlice';



const PropertiesView = ({ customDomain }) => {
	const dispatch = useDispatch();
	const token = Cookies.get('crawlid');
	const navigate = useNavigate();
	const { toast, showToast, hideToast } = useToast();
	const properties = useSelector((state) => state.property.properties);



	useEffect(() => {
		const currentPropertyId = localStorage.getItem("current-prop");
		const socket = io(import.meta.env.VITE_CRAWL_SOCKET_API_URL, {
			autoConnect: false,
			transports: ["websocket"]
		});

		socket.connect();

		socket.emit('check_crawl', { propertyId: currentPropertyId });

		socket.on("crawl_complete", (data) => {
			const updatedProperties = properties.map((p) => {
				if (p._id === data.id) {
					return {
						...p,
						is_crawled: data.status ? "crawled" : "failed"
					};
				}

				return p;
			});

			dispatch(add(updatedProperties));

			if (data.status) {
				showToast({ message: "Property crawl completed successfully.", type: 'success' });
			}else{
				showToast({ message: "Failed to crawl property. Please try again.", type: 'error' });
			}

		});


		return () => {
			socket.disconnect();
		};
	}, [])



	return (
		<div className="min-h-screen bg-background text-on-background flex relative">
			<Sidebar activeTab={'properties'} />

			<div className="content__body">
				<Navbar />
				<main>
					<div className="flex flex-col gap-6 w-full max-w-6xl animate-in fade-in duration-300">
						{/* Header Panel Grid */}
						<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ">
							<div>
								<h1 className="text-xl font-bold text-on-surface tracking-tight">Properties</h1>
								<p className="text-[12px] text-on-surface-variant mt-0.5 opacity-80">
									Manage and monitor your digital assets across environments.
								</p>
							</div>
							<button
								onClick={() => navigate("/create-property")}
								className="bg-blue-600 text-white hover:bg-secondary-container hover:text-on-secondary-container transition-all px-4 py-2 rounded font-mono text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-md shadow-secondary/15 transform hover:-translate-y-0.5 active:translate-y-0 shrink-0 w-fit"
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
									className={`content__card`}
								>
									<div>
										{/* Card Title Block */}
										<div className="flex justify-between items-start mb-1  ">
											<h3 className="text-sm font-bold text-on-surface truncate pr-2" title={prop.name}>
												{prop.name}
											</h3>
											<button
												onClick={() => navigate(`/property-setting/${prop._id}`)}
												className="text-on-surface-variant hover:text-on-surface p-1 rounded hover:bg-surface-container-high/50 cursor-pointer flex items-center justify-center">
												<span className="material-symbols-outlined text-[16px]">settings</span>
											</button>
										</div>

										{/* Domain Label Pill */}
										<div className="inline-flex items-center gap-1 px-2 py-0.5 bg-surface-container-high border border-outline-variant/60 rounded-md text-[10px] font-mono text-on-surface-variant mb-4">
											<span className="opacity-60">@</span>
											<span>{prop.website_url}</span>
										</div>

										{/* Grid Metrics Rows */}
										<div className="flex flex-col gap-2.5 font-mono text-[12px] border-t border-outline-variant/30 pt-3.5 mb-4  ">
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
												<span className="text-on-surface-variant opacity-75">Crawl Status</span>
												{prop.is_crawled === 'crawling' ? (
													<span className="text-blue-500 font-semibold flex items-center gap-1">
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
									<div className="w-full shrink-0  ">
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
											<div className="w-full">
												<button
													onClick={() => navigate('/')}
													className="w-full bg-white border border-blue-200 text-blue-400 hover:text-blue-600 hover:border-blue-600 transition-all py-1.5 rounded font-mono text-[12px] font-semibold cursor-pointer text-center block"
												>
													View Dashboard
												</button>
											</div>
										)}
									</div>

								</div>
							))}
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
		</div>

	);
};

export default PropertiesView;
