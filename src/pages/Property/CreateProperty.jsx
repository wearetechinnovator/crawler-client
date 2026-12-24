import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import Toast from '../../components/Toast';
import useToast from '../../hooks/useToast';
import { useNavigate } from 'react-router-dom';
import Loader from '../../components/Loading';
import { addProperty } from '@/api/property';
import { businessTypes } from '../../helper/constants';

const CreateProperty = () => (
	<div className="fixed inset-0 flex bg-background text-on-background">
		<div className="flex shrink-0 max-sm:w-16 max-sm:z-60">
			<Sidebar
				activeTab="properties"
				startCollapsed={window.matchMedia('(width < 40rem)').matches}
			/>
		</div>
		<div className="content__body min-w-0 create-property">
			<Navbar />
			<main className="min-h-0! flex-1 p-0!">
				<CreatePropertyForm />
			</main>
		</div>
	</div>
);

const CreatePropertyForm = () => {
	const navigate = useNavigate();
	const [data, setData] = useState({
		name: '', website_url: '', business_type: '', custom_type: '',
		property_phone: '', property_whatsapp: '', property_email: ''
	});
	const { toast, showToast, hideToast } = useToast();
	const [loading, setLoading] = useState(false);



	const handleSubmit = async (e) => {
		e.preventDefault();
		if (data.name.trim() === '' || data.business_type.trim() === '') {
			showToast({ message: 'Please fill all the required fields', type: 'error' });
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
			navigate("/dashboard");
			return;
		} catch {
			return showToast({ message: 'Something went wrong', type: 'error' })
		} finally {
			setLoading(false);
		}
	};



	return (
		<div className="min-h-full shrink-0 bg-background flex flex-col justify-center items-center py-4 relative overflow-hidden">

			{/* Main split-column card container */}
			<div className="bg-white w-full max-w-5xl border border-blue-200 rounded overflow-hidden relative z-10 grid grid-cols-1 lg:grid-cols-2">
				<div className="p-5 sm:p-8 xl:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-blue-200">
					<div>
						<h2 className="font-headline-xl text-headline-xl text-on-surface mb-4">Create a Property</h2>
						<p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
							Connect your website, verify ownership, and enable comprehensive crawling & monitoring. Establish your secure perimeter in seconds.
						</p>
					</div>

					{/* High-Tech Circuit visual card container */}
					<div className="hidden lg:flex mt-12 h-44 rounded-lg border border-outline-variant bg-surface relative overflow-hidden items-center justify-center group">
						{/* Glowing cyan circuit background graphic */}
						<div className="absolute inset-0 bg-cover bg-center opacity-25 group-hover:opacity-40 transition-opacity duration-300" style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuAsn_5t7BUGpo_uiYpbzA5J-axMp9GxcrTYhxDHYYy1OQ8jCXeob5_DapYd5hR6cnfDEF_4V_ca_0j9NhS9sWM8omjVNcNJ49EebCtkHCwDxbPPo1VwTuckmqQeYpuotCGaEcBdTo833Glm-SPm3vPhqUvvXj78nh_PMmjUkmJvXO2avvRFonfmYGQ3SuOrSMQmvUnUZSf0_bDkBzu8qtFzQgVm_2LjDKIcq_iog2u918eNEsY-j-sdQlKRoM_tH6zPxG3lMx7iYjpE')` }}></div>

						{/* Glassmorphic circuit HUD elements */}
						<div className="absolute inset-0 flex flex-col justify-end p-4 bg-linear-to-t from-surface-container-lowest to-transparent">
							<div className="flex justify-between items-center bg-surface-container-high/85 border border-outline-variant rounded p-3 backdrop-blur-md">
								<div className="flex gap-2.5 items-center">
									<span className="w-2.5 h-2.5 rounded-full bg-secondary animate-pulse"></span>
									<span className=" text-[12px] text-on-surface uppercase tracking-wider">Securing Gateway #4</span>
								</div>
								<span className="material-symbols-outlined text-tertiary text-[18px]">verified</span>
							</div>
						</div>
					</div>
				</div>

				{/* Right Column: Interactive Form */}
				<div className="min-w-0 p-5 sm:p-8 xl:p-12 flex flex-col justify-center">
					<form onSubmit={handleSubmit} className="flex flex-col gap-6">
						<div className="flex flex-col gap-1.5">
							<label className="text-[12px] font-semibold text-on-surface uppercase tracking-wider ">
								Property Name*
							</label>
							<input
								type="text"
								placeholder="e.g. Techinnovator"
								value={data.name}
								onChange={(e) => setData({ ...data, name: e.target.value })}
								className="w-full px-4 py-2.5 bg-surface border border-blue-300 focus:border-blue-500
								rounded text-sm outline-none"
							/>
						</div>
						<div className="flex flex-col gap-1.5">
							<label className="text-[12px] font-semibold text-on-surface uppercase tracking-wider ">
								BUSINESS TYPE*
							</label>
							<select
								value={data.business_type}
								onChange={(e) => setData({ ...data, business_type: e.target.value })}
								className="w-full px-4 py-2.5 bg-surface border border-blue-300 focus:border-blue-500
								rounded text-sm outline-none"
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
						{
							data.business_type === "Other" && (
								<div className="flex flex-col gap-1.5">
									<label className="text-[12px] font-semibold text-on-surface uppercase tracking-wider ">
										Enter BUSINESS TYPE
									</label>
									<input
										type="text"
										value={data.custom_type}
										onChange={(e) => setData({ ...data, custom_type: e.target.value })}
										className="w-full px-4 py-2.5 bg-surface border border-blue-300 focus:border-blue-500
										rounded text-sm outline-none"
									/>
								</div>
							)
						}

						<div className="flex flex-col gap-1.5">
							<label className="text-[12px] font-semibold text-on-surface uppercase tracking-wider ">
								BUSINESS Phone
							</label>
							<input
								type="text"
								placeholder="e.g. Techinnovator"
								value={data.property_phone}
								onChange={(e) => setData({ ...data, property_phone: e.target.value })}
								className="w-full px-4 py-2.5 bg-surface border border-blue-300 focus:border-blue-500
								rounded text-sm outline-none"
							/>
						</div>

						<div className="flex flex-col gap-1.5">
							<label className="text-[12px] font-semibold text-on-surface uppercase tracking-wider ">
								BUSINESS Whatsapp number
							</label>
							<input
								type="text"
								placeholder="e.g. Techinnovator"
								value={data.property_whatsapp}
								onChange={(e) => setData({ ...data, property_whatsapp: e.target.value })}
								className="w-full px-4 py-2.5 bg-surface border border-blue-300 focus:border-blue-500
								rounded text-sm outline-none"
							/>
						</div>

						<div className="flex flex-col gap-1.5">
							<label className="text-[12px] font-semibold text-on-surface uppercase tracking-wider ">
								BUSINESS email
							</label>
							<input
								type="text"
								placeholder="e.g. Techinnovator"
								value={data.property_email}
								onChange={(e) => setData({ ...data, property_email: e.target.value })}
								className="w-full px-4 py-2.5 bg-surface border border-blue-300 focus:border-blue-500
								rounded text-sm outline-none"
							/>
						</div>
						<button type="submit"
							className="w-full mt-4 bg-secondary-container text-on-secondary-container transition-all py-3 rounded-lg font-label-md text-label-md cursor-pointer glow-accent font-semibold flex items-center justify-center gap-2"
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
