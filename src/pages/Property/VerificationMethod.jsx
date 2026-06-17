import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Loader from '../../components/Loading';
import Cookies from 'js-cookie';
import Toast from '../../components/Toast';
import useToast from '../../hooks/useToast';
import constant from '../../utils/constant';


const VerificationMethod = () => {
	const token = Cookies.get("crawlid");
	const navigate = useNavigate();
	const { state } = useLocation()
	const [activeOption, setActiveOption] = useState('html');
	const [copiedKey, setCopiedKey] = useState(false);
	const [copiedScript, setCopiedScript] = useState(false);
	const [loading, setLoading] = useState(false);
	const { toast, showToast, hideToast } = useToast();

	// Custom states for verification handshake simulation
	const [verificationState, setVerificationState] = useState('editing'); // 'editing', 'waiting', 'success', 'failed'
	const [simulatedOutcome, setSimulatedOutcome] = useState('success'); // 'success' or 'failed'



	const downloadFile = async () => {
		try {
			setLoading(true);
			const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/get-property-verification/${state.id}`;
			const req = await fetch(URL, {
				headers: {
					"x-crawler": token
				}
			})
			if (req.status !== 200) {
				const res = await req.json();
				showToast({ message: re.err, type: 'error' });
				return;
			}


			const blob = await req.blob();
			const url = window.URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = constant.VERIFICATION_FILE;

			document.body.appendChild(a);
			a.click();

			a.remove();
			window.URL.revokeObjectURL(url);
		} catch (err) {
			showToast({ message: 'Something went wrong', type: 'error' });
			return;
		} finally {
			setLoading(false);
		}
	}


	const handleStartVerification = async () => {
		console.log("check");
		setVerificationState('waiting');

		try {
			const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/check-property-verification`;
			const req = await fetch(URL, {
				method: 'POST',
				headers: {
					"Content-Type": 'application/json'
				},
				body: JSON.stringify({ token, propery_id: state.id })
			})
			const res = await req.json();
			if (req.status !== 200) {
				setVerificationState('failed');
				return;
			}

			setVerificationState('success');
			console.log(res);
		} catch (err) {
			setVerificationState('failed');
		}
	};

	return (
		<div className="min-h-screen bg-background text-on-background flex flex-col justify-start items-center px-gutter py-16 relative overflow-y-auto cyber-grid">
			{/* Background glow */}
			<div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-200 h-200 bg-secondary-container/5 rounded-full blur-[120px] pointer-events-none"></div>

			<div className="w-full max-w-3xl relative z-10 flex flex-col items-center">

				{verificationState === 'editing' ? (
					<>
						{/* Success Header Pill */}
						{
							!Object.keys(state).includes("from") && (
								<div className="w-14 h-14 bg-tertiary/10 border border-tertiary/20 rounded-full flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(78,222,163,0.15)] shrink-0 animate-bounce">
									<span className="material-symbols-outlined text-tertiary text-[28px] select-none font-bold">check</span>
								</div>
							)
						}


						{/* Title Block */}
						<div className="text-center mb-10 shrink-0">
							{
								!Object.keys(state).includes("from") && (
									<h2 className="font-headline-lg text-headline-lg text-on-surface font-semibold mb-2">Property Successfully Created</h2>
								)
							}
							
							<p className="text-body-sm text-on-surface-variant max-w-xl leading-relaxed text-sm">
								Your property <span className="text-secondary font-semibold font-mono">
									"{state.name || 'Acme Corp'}"</span> is ready for crawl. Follow the steps below to verify ownership and enable crawling.
							</p>
						</div>


						{/* Code Tabs Board */}
						<div className="w-full bg-surface-container border border-outline-variant rounded-xl shadow-xl overflow-hidden shrink-0 flex flex-col">

							{/* Active Tab Panel */}
							<div className="p-8 flex flex-col gap-4">
								<div className="flex flex-col gap-3 animate-in fade-in duration-200">
									<h4 className="text-base font-bold text-on-surface font-mono">Verification File</h4>
									<p className="text-body-sm text-on-surface-variant text-[13px]">Upload this verification hash file to your web server's primary public folder directory.</p>

									<div className="bg-surface-container border border-outline-variant p-4 rounded-lg flex items-center justify-between font-mono text-[12px]">
										<span className="text-on-surface font-semibold block">crawlbot-ai.json</span>
										<button
											onClick={() => downloadFile()}
											className="bg-surface hover:bg-surface-container border border-outline-variant px-3 py-1.5 rounded cursor-pointer transition-colors flex items-center gap-1.5"
										>
											{
												loading ?
													<Loader />
													: <span className="material-symbols-outlined text-[16px] text-secondary">download</span>
											}
											<span>Download</span>
										</button>
									</div>
								</div>
							</div>
						</div>

						{/* Bottom Actions Area */}
						<div className="w-full flex flex-col items-center gap-4 mt-8 shrink-0 select-none">
							<p className="text-[12px] font-mono text-on-surface-variant">Once integrated, click "Verify Connection" to start your first scan.</p>
							<div className="flex gap-4 items-center">
								<button
									onClick={handleStartVerification}
									className="bg-secondary-container text-on-secondary-container hover:bg-secondary hover:text-on-secondary transition-all px-8 py-3 rounded-lg font-label-md text-label-md cursor-pointer glow-accent font-semibold flex items-center gap-1.5 transform hover:-translate-y-0.5 active:translate-y-0"
								>
									Verify Connection
								</button>
								<button
									onClick={() => navigate('/dashboard')}
									className="border border-outline-variant text-on-surface hover:bg-surface-container transition-colors px-8 py-3 rounded-lg font-label-md text-label-md cursor-pointer"
								>
									Complete Later
								</button>
							</div>
						</div>
					</>
				) : (
					<>
						{/* Connection Status View */}
						<div className="text-center mb-10 shrink-0">
							<h2 className="font-headline-lg text-headline-lg text-on-surface font-semibold mb-2">Connection Status</h2>
							<p className="text-body-sm text-on-surface-variant max-w-xl leading-relaxed text-sm">
								We are establishing a secure handshake with your property.
							</p>
						</div>

						{/* Central Status Card */}
						<div className={`w-full max-w-2xl bg-surface-container border rounded-xl p-10 flex flex-col items-center justify-center min-h-80 relative overflow-hidden transition-all duration-500 shadow-xl shrink-0 ${verificationState === 'success' ? 'border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.25)]' : 'border-outline-variant'
							}`}>
							{verificationState === 'success' && (
								/* Matrix rain/light leaks effect */
								<div className="absolute inset-0 bg-linear-to-b from-emerald-500/5 to-transparent pointer-events-none animate-pulse"></div>
							)}

							{/* Status Visual Icons */}
							{verificationState === 'waiting' && (
								<div className="w-24 h-24 rounded-full border-2 border-dashed border-secondary/40 flex items-center justify-center mb-6 relative animate-spin">
									<span className="material-symbols-outlined text-secondary text-[40px] animate-pulse select-none">satellite_alt</span>
									<div className="absolute inset-0 rounded-full border-2 border-transparent border-t-secondary animate-spin"></div>
								</div>
							)}

							{verificationState === 'failed' && (
								<div className="w-24 h-24 rounded-full bg-error/10 border-2 border-error/30 flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(239,68,68,0.15)] animate-in zoom-in duration-300">
									<span className="material-symbols-outlined text-error text-[40px] select-none">warning</span>
								</div>
							)}

							{verificationState === 'success' && (
								<div className="w-24 h-24 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center mb-6 relative shadow-[0_0_20px_rgba(16,185,129,0.15)] animate-in zoom-in duration-300">
									<div className="absolute -inset-2 rounded-full border border-emerald-500/20 animate-ping duration-1000"></div>
									<div className="absolute -inset-4 rounded-full border border-emerald-500/10 animate-ping duration-1500"></div>
									<span className="material-symbols-outlined text-emerald-400 text-[40px] font-bold select-none">check</span>
								</div>
							)}

							{/* Status Details */}
							{verificationState === 'waiting' && (
								<div className="text-center flex flex-col items-center">
									<h3 className="text-headline-md text-xl font-bold text-on-surface mb-3">Waiting for Verification</h3>
									<code className="text-[12px] font-mono px-3.5 py-1 bg-surface-container-high rounded border border-outline-variant text-on-surface-variant font-semibold">
										IDLE_STATE_AWAITING_TRIGGER
									</code>
								</div>
							)}

							{verificationState === 'failed' && (
								<div className="text-center flex flex-col items-center max-w-md animate-in fade-in duration-300">
									<h3 className="text-headline-md text-xl font-bold text-on-surface mb-3">Verification Failed</h3>

									<p className="text-body-sm text-[13px] text-on-surface-variant leading-relaxed">
										We could not detect the CrawlBot crawler file on the target domain. Please ensure the snippet is placed correctly in the root.
									</p>
								</div>
							)}

							{verificationState === 'success' && (
								<div className="text-center flex flex-col items-center animate-in fade-in duration-300">
									<h3 className="text-headline-md text-xl font-bold text-emerald-400 mb-3">Property Verified</h3>
								</div>
							)}
						</div>

						{/* Connection Status Page Buttons */}
						<div className="w-full flex flex-col items-center gap-4 mt-8 shrink-0 select-none">
							<div className="flex gap-4 items-center">
								{verificationState === 'success' ? (
									<button
										onClick={() => navigate('/dashboard')}
										className="bg-emerald-500 text-white hover:bg-emerald-600 transition-all px-8 py-3 rounded-lg font-label-md text-label-md cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.3)] font-semibold flex items-center gap-1.5 transform hover:-translate-y-0.5 active:translate-y-0"
									>
										<span>Goto Dashboard</span>
										<span className="material-symbols-outlined text-[18px]">radar</span>
									</button>
								) : (
									<button
										onClick={handleStartVerification}
										disabled={verificationState === 'waiting'}
										className="bg-secondary-container text-on-secondary-container hover:bg-secondary hover:text-on-secondary disabled:opacity-60 transition-all px-8 py-3 rounded-lg font-label-md text-label-md cursor-pointer glow-accent font-semibold flex items-center gap-1.5 transform hover:-translate-y-0.5 active:translate-y-0"
									>
										{verificationState === 'waiting' ? (
											<>
												<span className="material-symbols-outlined text-[18px] animate-spin">sync</span>
												<span>Verifying...</span>
											</>
										) : (
											<span>Retry Verification</span>
										)}
									</button>
								)}
							</div>
						</div>
					</>
				)}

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

export default VerificationMethod;
