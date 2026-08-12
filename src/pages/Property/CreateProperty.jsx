import React, { useState } from 'react';
import Toast from '../../components/Toast';
import useToast from '../../hooks/useToast';
import { isValidUrl } from '../../helper/validators';
import Cookies from 'js-cookie';
import { useNavigate } from 'react-router-dom';
import Loader from '../../components/Loading';
import { addProperty } from '@/api/property';
import { businessTypes } from '../../helper/constants'



const CreateProperty = () => {
	const navigate = useNavigate();
	const token = Cookies.get("crawlid");
	const [data, setData] = useState({
		name: '', website_url: '', business_type: ''
	});
	const { toast, showToast, hideToast } = useToast();
	const [loading, setLoading] = useState(false);




	const handleSubmit = async (e) => {
		e.preventDefault();
		if (data.name.trim() === '' || data.website_url.trim() === '' || data.business_type.trim() === '') {
			showToast({ message: 'Please fill all the required fields', type: 'error' });
			return;
		}

		if (!isValidUrl(data.website_url.trim())) {
			showToast({ message: 'Please enter a valid URL (e.g. https://example.com)', type: 'error' });
			return;
		}


		try {
			setLoading(true);
			const { res, status } = await addProperty(data);
			if (status !== 201) {
				showToast({ message: res.err, type: 'error' })
				return
			}

			setData({ name: "", website_url: '' });
			navigate("/verification-method", {
				state: {
					id: res.data._id,
					name: res.data.name
				}
			});
			return;
		} catch (err) {
			return showToast({ message: 'Something went wrong', type: 'error' })
		} finally {
			setLoading(false);
		}
	};



	return (
		<div className="min-h-screen bg-background text-on-background flex flex-col justify-center items-center px-gutter py-12 relative overflow-hidden cyber-grid">
			{/* Dynamic background glow */}
			<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-200 h-200 bg-secondary-container/5 rounded-full blur-[120px] pointer-events-none"></div>

			{/* Main split-column card container */}
			<div className="w-full max-w-5xl bg-surface-container-low border border-outline-variant rounded-xl shadow-2xl overflow-hidden relative z-10 grid grid-cols-1 md:grid-cols-2">

				{/* Left Column: Information & Visual Graphic */}
				<div className="p-8 md:p-12 flex flex-col justify-between border-b md:border-b-0 md:border-r border-outline-variant bg-surface-container-lowest/30 backdrop-blur-md">
					<div>
						{/* Header chip icon */}
						<div className="w-12 h-12 bg-surface-container border border-outline-variant rounded-xl flex items-center justify-center mb-6 text-blue-500 shadow-[0_0_15px_rgba(0,68,235,0.15)]">
							<span className="material-symbols-outlined text-[24px]">memory</span>
						</div>

						<h2 className="font-headline-xl text-headline-xl text-on-surface mb-4">Create a Property</h2>
						<p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
							Connect your website, verify ownership, and enable comprehensive crawling & monitoring. Establish your secure perimeter in seconds.
						</p>
					</div>

					{/* High-Tech Circuit visual card container */}
					<div className="mt-8 md:mt-12 h-44 rounded-lg border border-outline-variant bg-surface relative overflow-hidden flex items-center justify-center group  ">
						{/* Glowing cyan circuit background graphic */}
						<div className="absolute inset-0 bg-cover bg-center opacity-25 group-hover:opacity-40 transition-opacity duration-300" style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuAsn_5t7BUGpo_uiYpbzA5J-axMp9GxcrTYhxDHYYy1OQ8jCXeob5_DapYd5hR6cnfDEF_4V_ca_0j9NhS9sWM8omjVNcNJ49EebCtkHCwDxbPPo1VwTuckmqQeYpuotCGaEcBdTo833Glm-SPm3vPhqUvvXj78nh_PMmjUkmJvXO2avvRFonfmYGQ3SuOrSMQmvUnUZSf0_bDkBzu8qtFzQgVm_2LjDKIcq_iog2u918eNEsY-j-sdQlKRoM_tH6zPxG3lMx7iYjpE')` }}></div>

						{/* Glassmorphic circuit HUD elements */}
						<div className="absolute inset-0 flex flex-col justify-end p-4 bg-linear-to-t from-surface-container-lowest to-transparent">
							<div className="flex justify-between items-center bg-surface-container-high/85 border border-outline-variant rounded p-3 backdrop-blur-md">
								<div className="flex gap-2.5 items-center">
									<span className="w-2.5 h-2.5 rounded-full bg-secondary animate-pulse"></span>
									<span className="font-mono text-[12px] text-on-surface uppercase tracking-wider">Securing Gateway #4</span>
								</div>
								<span className="material-symbols-outlined text-tertiary text-[18px]">verified</span>
							</div>
						</div>
					</div>
				</div>

				{/* Right Column: Interactive Form */}
				<div className="p-8 md:p-12 flex flex-col justify-center">
					<form onSubmit={handleSubmit} className="flex flex-col gap-6">
						<div className="flex flex-col gap-1.5">
							<label className="text-[12px] font-semibold text-on-surface uppercase tracking-wider font-mono">
								Property Name*
							</label>
							<input
								type="text"
								placeholder="e.g. Techinnovator"
								value={data.name}
								onChange={(e) => setData({ ...data, name: e.target.value })}
								className="w-full px-4 py-2.5 bg-surface border border-outline-variant rounded focus:outline-none focus:border-secondary text-sm font-mono text-on-surface transition-colors"
							/>
						</div>
						<div className="flex flex-col gap-1.5">
							<label className="text-[12px] font-semibold text-on-surface uppercase tracking-wider font-mono">
								Website URL*
							</label>
							<div className="relative">
								<span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant text-[18px]  ">language</span>
								<input
									type="text"
									placeholder="https://example.com"
									value={data.website_url}
									onChange={(e) => setData({ ...data, website_url: e.target.value })}
									className="w-full pl-10 pr-4 py-2.5 bg-surface border border-outline-variant rounded focus:outline-none focus:border-secondary text-sm font-mono text-on-surface transition-colors"
								/>
							</div>
						</div>
						<div className="flex flex-col gap-1.5">
							<label className="text-[12px] font-semibold text-on-surface uppercase tracking-wider font-mono">
								BUSINESS TYPE*
							</label>
							<select
								value={data.business_type}
								onChange={(e) => setData({ ...data, business_type: e.target.value })}
								className="w-full px-4 py-2.5 bg-surface border border-outline-variant rounded focus:outline-none focus:border-secondary text-sm font-mono text-on-surface transition-colors"
							>
								<option value="">Select</option>
								{
									businessTypes.map((b, i) => {
										return (
											<option key={i}>{b}</option>
										)
									})
								}
							</select>
						</div>
						<button
							type="submit"
							className="w-full mt-4 bg-secondary-container text-on-secondary-container transition-all py-3 rounded-lg font-label-md text-label-md cursor-pointer glow-accent font-semibold flex items-center justify-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0"
						>
							<span className="material-symbols-outlined text-[18px]">public</span>
							<span>{loading && <Loader />} Create Property</span>
						</button>
					</form>
				</div>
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

export default CreateProperty;