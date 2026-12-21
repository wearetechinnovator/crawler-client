import { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import useToast from '../../hooks/useToast';
import Toast from '../../components/Toast';
import { useSelector } from 'react-redux';
import Chat from '../../components/Chat';
import DashboardReportCard from '@/components/DashboardReportCard';
import {
	LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
	Bar, BarChart
} from 'recharts';


import { AiOutlineGlobal } from "react-icons/ai";
import { TbSpiderFilled } from "react-icons/tb";
import { HiOutlineChatBubbleLeftRight } from "react-icons/hi2";
import { MdOutlineWebhook } from "react-icons/md";
import { BsGraphUpArrow } from "react-icons/bs";
import { IoIosCheckmarkCircleOutline } from "react-icons/io";
import { GoArrowRight } from "react-icons/go";
import { IoCloseCircleOutline } from "react-icons/io5";
import { TbWebhookOff } from "react-icons/tb";
import { TbMessageReport } from "react-icons/tb";
import { FaChartBar } from "react-icons/fa";
import { PiChartLine } from "react-icons/pi";
import { BsDatabaseUp } from "react-icons/bs";


import moment from 'moment/moment';
const chartColors = ['#0088FE', '#0d9488', '#8b5cf6', '#f59e0b', '#ec4899'];

function useDashboardReport(path, showToast) {
	const [report, setReport] = useState(null);
	const token = Cookies.get('crawlid');

	useEffect(() => {
		if (!path) return;
		const controller = new AbortController();

		(async () => {
			try {
				const req = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/${path}`, {
					headers: { "x-crawler": token },
					signal: controller.signal
				});
				const res = await req.json();
				if (!req.ok || res.err) throw new Error(res.err || res.message || "Could not load report");
				if (!controller.signal.aborted) setReport({ path, result: res });
			} catch (err) {
				if (controller.signal.aborted) return;
				setReport({ path, error: true });
				showToast({ message: err.message, type: 'error' });
			}
		})();

		return () => controller.abort();
	}, [path, token, showToast]);

	return report?.path === path ? report : null;
}

const howItWorkData = [
	{
		title: '1. Add Property',
		des: 'Add your website URL and verify wonership.'
	},
	{
		title: '2. Crawl Website',
		des: 'We crawl your website and build knowledge.'
	},
	{
		title: '3. Embed Widget',
		des: 'Add the embed script to your website.'
	},
	{
		title: '4. Chat with visitors',
		des: 'Visitor can ask questions and get instent answer.'
	},
	{
		title: '4. Connect Webhooks',
		des: 'Attach webhook to automate action from chat forms.'
	}
]
const Dashboard = () => {
	const navigate = useNavigate();
	const { toast, showToast, hideToast } = useToast();
	const propertyId = useSelector((state) => state.property.currentPropertyId);
	const properties = useSelector((state) => state.property.properties);
	const [dataSourceBanner, setDataSourceBanner] = useState(() => {
		return window.localStorage.getItem("add_data_source_banner") !== "hide";
	});

	const selected = properties.find(p => p._id === propertyId);
	const cards = useDashboardReport(selected && `report/dashboard-total-cards?propertyId=${propertyId}`, showToast);
	const queries = useDashboardReport(selected && `report/get-popular-quires?propertyId=${propertyId}`, showToast);
	const activity = useDashboardReport(selected && `web-hook/get-logs?propertyId=${propertyId}`, showToast);
	const conversations = useDashboardReport("report/get-conversation-trande", showToast);
	const deliveries = useDashboardReport("report/webhook-deliveries", showToast);

	const report = cards?.result;
	const popularQueries = queries?.result?.data || [];
	const webhookLog = activity?.result?.data || [];
	const conversationLineChart = properties.map(p => ({
		name: p.name,
		count: conversations?.result?.data?.[p._id] ?? 0
	}));

	const countsByProperty = new Map();
	const webhookNames = new Set();
	for (const hook of deliveries?.result?.data || []) {
		const counts = countsByProperty.get(hook.property_id) || new Map();
		const name = hook.webhook_name;
		counts.set(name, (counts.get(name) || 0) + hook.deliveryCount);
		countsByProperty.set(hook.property_id, counts);
		webhookNames.add(name);
	}
	const webhookDeliveryBarChartData = properties.map(p => ({
		name: p.name,
		counts: countsByProperty.get(p._id)
	}));

	const closeBanner = () => {
		localStorage.setItem("add_data_source_banner", "hide");
		setDataSourceBanner(false);
	};

	return (
		<div className="h-screen w-full bg-background text-on-background flex fixed">
			<Sidebar activeTab={'dashboard'} />
			<div className="content__body">
				<Navbar />
				<main >
					{/* Create Data Source Banner */}
					{
						dataSourceBanner && (
							<section className='w-full datasource__banner'>
								<div className='flex items-center'>
									<BsDatabaseUp className='inline text-black -mt-1' size={25} />
									<div className='ml-4'>
										<p className='text-sm'>Add Data source to expand your AI agent's knowledge base.</p>
										<button
											onClick={() => navigate("/data-source")}
											className='mt-1 text-[13px] bg-blue-400 hover:bg-blue-500 cursor-pointer rounded text-white px-1.5 py-1'>
											Add Data Source
										</button>
									</div>
								</div>
								<button onClick={closeBanner} className='text-xs underline mr-2 cursor-pointer'>
									Dismis
								</button>
							</section>
						)
					}

					{/* Report Card Section */}
					<section className='w-full'>
						<p className="mb-2 text-xs text-gray-600">
							{cards?.error ? "Property totals unavailable" : selected ? `Reports for ${selected.name} · All time` : "Loading reports…"}
						</p>
						<div className='w-full grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-2'>
							<DashboardReportCard
								Icon={AiOutlineGlobal}
								score={report?.activeProperty ?? (properties.length || "—")}
								shade={"blue"}
								title={"Total Properties"}
								subtitle={"Across your account"}
							/>
							<DashboardReportCard
								Icon={TbSpiderFilled}
								score={report?.totalCrawl ?? "—"}
								shade={"green"}
								title={"Total Crawls"}
								subtitle={report?.lastCrawlTime ? `Last crawl ${report.lastCrawlTime}` : report?.totalCrawl === 0 ? "No crawls yet" : ""}
							/>
							<DashboardReportCard
								Icon={HiOutlineChatBubbleLeftRight}
								score={report?.conversation ?? "—"}
								shade={"blue"}
								title={"Total Conversations"}
							/>
							<DashboardReportCard
								Icon={BsGraphUpArrow}
								score={report?.totalWebhookDelivery ? `${report.webhookSuccessRate}%` : "—"}
								shade={"teal"}
								title={"Success Rate"}
								subtitle={report?.totalWebhookDelivery === 0 ? "No deliveries yet" : "Webhook deliveries"}
							/>
							<DashboardReportCard
								Icon={MdOutlineWebhook}
								score={report?.totalWebhookDelivery ?? "—"}
								shade={"orange"}
								title={"Webhook Deliveries"}
								subtitle={report ? `${report.successDelivery} success / ${report.failDelivery} failed` : ""}
							/>
						</div>
					</section>

					{/* `Conversation Chart` & `Trafic Source` & `Popular Queries` */}
					<section className='w-full'>
						<div className='w-full flex flex-col md:flex-row items-stretch gap-3'>
							<div className="content__card dashboard__report__card flex-2 min-h-62.5">
								<h1 className='font-semibold mb-5'>Conversations by Property</h1>
								{
									conversations?.result && conversationLineChart.some(row => row.count > 0) ? (
										<LineChart
											style={{
												width: '100%',
												maxWidth: '700px',
												height: '100%', maxHeight: '200px',
												aspectRatio: 1.618,
												fontSize: "12px",
											}}
											responsive
											data={conversationLineChart}
											margin={{
												top: 5,
												right: 20,
												left: 30,
												bottom: 5,
											}}

										>
											<CartesianGrid strokeDasharray="3 3" />
											<XAxis dataKey="name" stroke="var(--color-text-3)" />
											<YAxis allowDecimals={false} width="auto" stroke="var(--color-text-3)" />
											<Tooltip
												cursor={{
													stroke: 'var(--color-border-2)',
												}}
												contentStyle={{
													backgroundColor: 'white',
													borderColor: 'lightgrey',
												}}
											/>
											<Legend />
											<Line
												type="monotone"
												dataKey="count"
												stroke="skyblue"
												dot={{
													fill: 'blue',
												}}
												activeDot={{ r: 8, stroke: 'var(--color-surface-base)' }}
											/>
										</LineChart>
									) : (
										<div className='h-full w-full flex flex-col items-center justify-center text-gray-500 gap-1 -mt-10'>
											<PiChartLine size={30} />
											<p className='text-xs'>
												{!conversations ? "Loading conversations…" : conversations.error ? "Conversations unavailable" : "No conversations yet."}
											</p>
										</div>
									)
								}
							</div>
							<div className="content__card flex-1 min-w-0">
								<h1 className='font-semibold mb-5'>Popular Queries</h1>
								{queries?.result?.grouping === "exact" && <p className="mb-2 text-xs text-gray-500">Grouped by matching text</p>}
								<div className='w-full flex flex-col gap-2 text-xs overflow-y-auto max-h-50'>
									{
										popularQueries.map((pq, i) => {
											return (
												<div key={pq.question} className='w-full flex items-center gap-4'>
													<div className='min-w-7.5 h-7.5 rounded-md bg-[#2B7FFF] text-white border border-blue-800 grid place-items-center'>
														{i + 1}
													</div>
													<p title={pq.question} className='flex-1 min-w-0 border-b pb-2 truncate'>{pq.question}</p>
													<div className='shrink-0 font-medium mr-5'>
														{pq.count}
													</div>
												</div>
											)
										})
									}
								</div>
								{
									popularQueries.length === 0 && (
										<div className='h-full w-full flex flex-col items-center justify-center text-gray-500 gap-1 -mt-10'>
											<TbMessageReport size={30} />
											<p className='text-xs'>{!queries ? "Loading queries…" : queries.error ? "Queries unavailable" : "No queries yet."}</p>
										</div>
									)
								}
							</div>
						</div>
					</section>

					{/* Crawl status and webhook reports */}
					<section className='w-full'>
						<div className='w-full flex flex-col md:flex-row items-stretch gap-3'>
							<div className="content__card">
								<h1 className='font-semibold mb-5'>Crawl Status</h1>
								<div className='max-h-62.5 overflow-y-auto'>
									{properties.map(p => {
										const last = p.last_crawl?.lastCrawl;
										const status = last?.crawl_status;
										const badge = status === 'crawled' ? 'badge-green' : status === 'failed' ? 'badge-red' : 'badge-yellow';
										return (
											<div key={p._id} className='w-full flex items-start gap-4 mt-3'>
												<div className='bg-blue-100 w-8.5 h-7.5 rounded p-1 grid place-items-center'>
													<AiOutlineGlobal className='text-blue-600' size={21} />
												</div>
												<div className='flex-1 min-w-0'>
													<p className='text-xs font-semibold truncate' title={p.name}>{p.name}</p>
													{last?.createdAt && (
														<p className='text-[11px] text-gray-500'>{moment(last.createdAt).format('DD MMM YYYY hh:mm A')}</p>
													)}
												</div>
												<span className={`badge ${badge} capitalize`}>{status || "No crawls yet"}</span>
											</div>
										)
									})}
								</div>
							</div>

							<div className="content__card min-h-62.5">
								<h1 className='font-semibold mb-5'>
									Webhook Delivery Overview
								</h1>
								{
									webhookNames.size > 0 && webhookDeliveryBarChartData.length > 0 ? (
										<BarChart
											style={{
												width: '100%',
												maxWidth: '700px',
												maxHeight: '250px',
												aspectRatio: 1.618,
												fontSize: "12px"
											}}
											responsive
											data={webhookDeliveryBarChartData}
											margin={{
												top: 5,
												right: 0,
												left: 0,
												bottom: 5,
											}}
										>
											<CartesianGrid strokeDasharray="3 3" />
											<XAxis dataKey="name" />
											<YAxis allowDecimals={false} width="auto" />
											<Tooltip filterNull />
											<Legend />
											{
												[...webhookNames].sort().map((k, index) => {
													return <Bar
														key={k}
														name={k}
														dataKey={row => row.counts?.get(k)}
														fill={chartColors[index % chartColors.length]}
														maxBarSize={28}
														stackId="deliveries"
													/>
												})
											}
										</BarChart>
									) : (
										<div className='h-full w-full flex flex-col items-center justify-center text-gray-500 gap-1 -mt-10'>
											<FaChartBar size={30} />
											<p className='text-xs'>
												{!deliveries ? "Loading deliveries…" : deliveries.error ? "Deliveries unavailable" : "No webhook deliveries yet."}
											</p>
										</div>
									)
								}
							</div>
							<div className="content__card">
								<h1 className='font-semibold mb-5'>
									Recent Webhook Activity
								</h1>
								<div className='w-full max-h-62.5 overflow-y-auto'>
									{
										webhookLog.map(w => {
											return (
												<div className='w-full flex items-start justify-between mt-2' key={w._id}>
													<div className='w-full flex items-start gap-4'>
														{
															w.status ? (
																<IoIosCheckmarkCircleOutline
																	className='text-green-500'
																	size={20}
																/>
															) : (
																<IoCloseCircleOutline
																	className='text-red-500'
																	size={20}
																/>
															)
														}
														<div className='w-full'>
															<p className='text-xs'>{w.webhook_id?.webhook_name || 'Unknown Webhook'}</p>
															<p className='text-[11px] text-gray-500'>
																{w.status_code}
															</p>
														</div>
													</div>
													<p className='text-xs text-right shrink-0'>
														{w.createdAt ? moment(w.createdAt).format('DD MMM YYYY, hh:mm A') : "—"}
													</p>
												</div>
											)
										})
									}
								</div>
								{
									webhookLog.length === 0 && (
										<div className='w-full h-full flex flex-col items-center justify-center gap-2 text-gray-400 -mt-10'>
											<TbWebhookOff size={30} />
											<p className='text-xs'>{!activity ? "Loading activity…" : activity.error ? "Activity unavailable" : "No webhook activity yet"}</p>
										</div>
									)
								}
							</div>
						</div>
					</section>

					{/* `How it work` */}
					<section className='w-full'>
						<div className='w-full flex flex-col md:flex-row items-stretch gap-3'>
							<div className="content__card flex-3">
								<h1 className='font-semibold mb-5'>How It Works</h1>
								<img src="/how_it_work.png" className='px-8' />
								<div className='w-full flex items-center text-xs justify-between mt-1'>
									{
										howItWorkData.map((d, i) => {
											return (
												<div key={i} className='text-center'>
													<h1 className='font-semibold'>{d.title}</h1>
													<p className='text-[10px] text-gray-500 max-w-32.5'>
														{d.des}
													</p>
												</div>
											)
										})
									}
								</div>
							</div>
							<div className="content__card flex-1 flex flex-col justify-between">
								<div className='w-full flex items-center gap-3'>
									<div>
										<h1 className='font-semibold text-blue-500'>
											Automate with Webhooks
										</h1>
										<p className='text-[11px] text-gray-500'>
											Connect webhooks to receive form submissions, lead and automate your workflows.
										</p>
									</div>
									<img src="/automate_webhook.png" className='h-25' />
								</div>
								<button
									onClick={() => navigate('/webhook-add')}
									className='mt-4 text-xs bg-white border border-blue-500 hover:bg-blue-500 hover:text-white  rounded text-blue-600 px-2 py-1.5 cursor-pointer'>
									<span className='font-semibold'>Create Webhook</span>
									<GoArrowRight className='inline' size={20} />
								</button>
							</div>
						</div>
					</section>
				</main>
			</div>
			<Toast
				message={toast.message}
				type={toast.type}
				isVisible={toast.isVisible}
				onClose={hideToast}
			/>
			{/* ================== */}
			{/* ChaBox */}
			{/* =================== */}
			<Chat key={propertyId} />
		</div>
	);
};

export default Dashboard;
