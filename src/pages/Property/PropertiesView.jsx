import { FaWhatsapp } from 'react-icons/fa6';
import { LuArrowRight, LuClock3, LuMail, LuMailOpen, LuPhone, LuPlus, LuSettings } from 'react-icons/lu';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { useNavigate } from 'react-router-dom';
import useToast from '../../hooks/useToast';
import Toast from '../../components/Toast';
import Cookies from 'js-cookie';
import { useDispatch, useSelector } from 'react-redux';
import moment from 'moment/moment';
import { addCurrentPropertyId } from '@/store/propertySlice';
import { useEffect, useState } from 'react';



const PropertiesView = () => {
	const dispatch = useDispatch();
	const token = Cookies.get('crawlid');
	const navigate = useNavigate();
	const { toast, showToast, hideToast } = useToast();
	const {
		properties,
		currentPropertyId,
	} = useSelector(state => state.property);
	const [pendingInvitations, setPendingInvitations] = useState([]);



	const switchProperty = async (pData) => {
		const URL = `${import.meta.env.VITE_API_URL}/api/v1/users/switch-property`;
		const req = await fetch(URL, {
			method: 'PATCH',
			headers: {
				"Content-Type": "application/json"
			},
			body: JSON.stringify({ propertyId: pData._id, token })
		})
		const res = await req.json();
		if (req.status !== 200) {
			showToast({ message: res.err, type: 'error' });
			return;
		}

		localStorage.setItem("current-prop", pData._id);
		dispatch(addCurrentPropertyId(pData._id));

		navigate("/");
		document.location.reload();
	}

	// Get pending property request;
	useEffect(() => {
		(async () => {
			try {
				const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/transfer`;
				const req = await fetch(URL, { headers: { "x-crawler": token } })
				const res = await req.json();

				if (req.status !== 200) {
					return showToast({ message: res.err, type: 'error' });
				}

				setPendingInvitations(res.data);

			} catch (err) {
				return showToast({ message: 'Pending property request not fetched, Something went wrong', type: 'error' });
			}
		})()
	}, [])

	const handlePropertyRequestAction = async (action, id) => {
		console.log(action, id)
		try {
			const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/transfer`;
			const req = await fetch(URL, {
				method: "PATCH",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token,
					request_id: id,
					action
				})
			})
			const res = await req.json();

			if (req.status !== 200) {
				return showToast({ message: res.err, type: 'error' });
			}

			setPendingInvitations(res.data);

		} catch (err) {
			return showToast({ message: 'Something went wrong', type: 'error' });
		}
	}


	return (
		<div className="h-screen w-full bg-background text-on-background flex fixed">
			<div className="flex shrink-0 max-sm:w-16 max-sm:z-60">
				<Sidebar
					activeTab="properties"
					startCollapsed={window.matchMedia('(width < 40rem)').matches}
				/>
			</div>

			<div className="content__body min-w-0 create-property">
				<Navbar />
				<main className="min-h-0! flex-1 p-0!">
					<div className="flex min-h-full shrink-0 flex-col gap-6 bg-slate-50 p-3 sm:p-6 motion-safe:animate-in motion-safe:fade-in duration-300">
						<div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
							<div>
								<h1 className="text-xl font-bold text-on-surface tracking-tight">Properties</h1>
								<p className="text-[12px] text-on-surface-variant mt-0.5 opacity-80">
									Manage your properties, contacts and crawl activity.
								</p>
							</div>
							<button onClick={() => navigate("/create-property")}
								className="flex w-fit shrink-0 cursor-pointer items-center gap-1.5 rounded bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
							>
								<LuPlus size={16} aria-hidden="true" />
								<span>Create Property</span>
							</button>
						</div>

						{pendingInvitations.length > 0 && (
							<section aria-labelledby="pending-invitations" className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs sm:px-5">
								<div className="flex items-center gap-3">
									<span className="grid size-10 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600">
										<LuMailOpen size={19} aria-hidden="true" />
									</span>
									<div>
										<h2 id="pending-invitations" className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-on-surface">
											Pending Invitations
											<span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] text-blue-700">
												{pendingInvitations.length}
											</span>
										</h2>
										{!pendingInvitations.length && (
											<p className="mt-0.5 text-xs text-slate-500">Invitations to take ownership of a property will appear here.</p>
										)}
									</div>
								</div>

								<ul className="mt-4">
									{pendingInvitations.map(invitation => (
										<li key={invitation._id} className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-3 last:pb-0">
											<div className="min-w-0 wrap-anywhere">
												<h3 className="text-sm font-semibold">{invitation.propertyName}</h3>
												<p className="mt-1 text-xs text-slate-500">
													{invitation.senderEmail} invited you to take ownership.
												</p>
											</div>
											<div className="flex flex-wrap gap-2 text-xs font-semibold">
												<button type="button"
													onClick={() => handlePropertyRequestAction("0", invitation._id)}
													className="rounded-md border border-slate-200 px-3 py-2 disabled:opacity-60">
													Decline
												</button>
												<button type="button"
													onClick={() => handlePropertyRequestAction("1", invitation._id)}
													className="rounded-md bg-blue-600 px-3 py-2 text-white disabled:opacity-60">
													Accept Ownership
												</button>
											</div>
										</li>
									))}
								</ul>
							</section>
						)}

						<div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] gap-4">
							{properties?.map((prop) => {
								const current = prop._id === currentPropertyId;
								const businessType = prop.business_type === 'Other' && prop.custom_type
									? prop.custom_type : prop.business_type;
								const lastCrawl = prop.last_crawl?.lastCrawl?.createdAt;
								const phone = prop.property_phone?.trim();
								const whatsapp = prop.property_whatsapp?.trim();
								const email = prop.property_email?.trim();

								return (
									<article key={prop._id} className={`flex min-w-0 flex-col gap-4 rounded-lg border bg-white p-4 shadow-xs transition-shadow hover:shadow-md sm:p-5
										${current ? 'border-blue-300 ring-1 ring-blue-100' : 'border-slate-200'}`}>
										<header className="flex items-center gap-3">
											<div className="min-w-0 flex-1">
												<h2 className="text-[15px] leading-5 font-semibold tracking-tight text-slate-900 wrap-anywhere">{prop.name}</h2>
												<div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
													<span className="wrap-anywhere">{businessType}</span>
													{current && <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">Current</span>}
												</div>
											</div>
											<button
												onClick={() => navigate(`/property-setting/${prop._id}`)}
												aria-label={`Settings for ${prop.name}`}
												className="shrink-0 cursor-pointer rounded p-2 text-slate-500 border border-slate-50 hover:border-slate-200 transition-colors bg-slate-100 hover:text-slate-900"
											>
												<LuSettings size={17} />
											</button>
										</header>

										{(phone || whatsapp || email) && (
											<div className="flex flex-col items-start gap-2.5 text-[13px] text-slate-700 wrap-anywhere">
												{phone && (
													<a href={`tel:${phone.replace(/[^\d+]/g, '')}`} aria-label={`Call ${phone}`}
														className="flex items-center gap-2.5 hover:text-blue-700">
														<LuPhone className="shrink-0 text-blue-600" size={15} aria-hidden="true" />
														{phone}
													</a>
												)}
												{whatsapp && (
													<a href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`} aria-label={`WhatsApp ${whatsapp}`}
														target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-emerald-700">
														<FaWhatsapp className="shrink-0 text-emerald-600" size={17} aria-hidden="true" />
														{whatsapp}
													</a>
												)}
												{email && (
													<a href={`mailto:${email}`} className="flex items-center gap-2.5 hover:text-violet-700">
														<LuMail className="shrink-0 text-violet-600" size={15} aria-hidden="true" />
														{email}
													</a>
												)}
											</div>
										)}

										<div className="mt-auto flex flex-wrap items-center justify-between gap-1 border-t border-slate-100 pt-3.5 text-xs text-slate-500">
											<span className="flex items-center gap-1.5"><LuClock3 aria-hidden="true" />Last crawl</span>
											<span className="font-medium text-slate-700">
												{lastCrawl ? moment(lastCrawl).format('D MMM YYYY, h:mm A') : 'Not crawled yet'}
											</span>
										</div>
										<button
											onClick={() => switchProperty(prop)}
											className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition-colors
												${current ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'}`}
										>
											View Dashboard <LuArrowRight size={15} aria-hidden="true" />
										</button>
									</article>
								);
							})}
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
