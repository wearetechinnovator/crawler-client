import React, { useEffect, useState } from 'react';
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
	Pie, PieChart, Bar, BarChart, ResponsiveContainer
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
import Shimmer from '@/components/Shimmer';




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
	const token = Cookies.get('crawlid');
	const navigate = useNavigate();
	const [loading, setLoading] = useState(false);
	const { toast, showToast, hideToast } = useToast();
	const [propertyData, setPropertyData] = useState();
	const propertyId = useSelector((state) => state.property.currentPropertyId);
	const properties = useSelector((state) => state.property.properties);
	const [report, setReport] = useState({
		activeProperty: null, conversation: null, failDelivery: null, webhookSuccessRate: null,
		lastCrawlTime: null, successDelivery: null, totalCrawl: null, totalWebhookDelivery: null,
	})
	const [webhooks, setWebhooks] = useState([]);
	const [webhookLog, setWebhookLog] = useState([]);
	const [propertiesLastCrawlLog, setPropertiesLastCrawlLog] = useState([]);

	const [webhookDeliveryBarChartData, setWebhookDeliveryBarChartData] = useState([]);
	const [webhookDeliveryBarChartDataKey, setWebhookDeliveryBarChartDataKey] = useState([]);
	const [popularQuires, setPopularQuires] = useState([]);
	const [conversationLineChart, setConversationLineChart] = useState([]);
	const [dataSourceBanner, setDataSourceBanner] = useState(() => {
		return window.localStorage.getItem("add_data_source_banner") !== "hide";
	});



	// Get current Property Data;
	useEffect(() => {
		if (!propertyId) return;

		(async () => {
			try {
				setLoading(true);
				const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/get-properties/${propertyId}`;
				const req = await fetch(URL, { headers: { "x-crawler": token } });
				const res = await req.json();
				if (req.status !== 200) {
					showToast({ message: res.err, type: 'error' });
					return;
				}
				setPropertyData(res.data);
			} catch (err) {
				showToast({ message: "Something went wrong!", type: 'error' });
			} finally {
				setLoading(false);
			}
		})()
	}, [propertyId])

	// Get Properties last crawl log;
	useEffect(() => {
		(async () => {
			try {
				const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/get-last-crawl-by-property`;
				const req = await fetch(URL, { headers: { "x-crawler": token } });
				const res = await req.json();
				if (req.status !== 200 || res.err) {
					showToast({ message: res.err, type: 'error' });
					return;
				}
				setPropertiesLastCrawlLog(res.data)

			} catch (err) {
				return showToast({ message: "Something went wrong, Last crawl log not fetch", type: 'error' })
			}
		})()
	}, [properties])

	// Get Webhooks;
	useEffect(() => {
		(async () => {
			try {
				const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/get-all-hook`;
				const req = await fetch(URL, {
					method: 'POST',
					headers: {
						"Content-Type": 'application/json'
					},
					body: JSON.stringify({ token })
				})
				const res = await req.json();
				if (req.status !== 200 || res.err) {
					showToast({ message: res.err, type: 'error' });
					return;
				}
				setWebhooks(res.data)
			} catch (err) {
				return showToast({ message: "Something went wrong, webhooks not fetch", type: 'error' })
			}
		})()
	}, [])

	// Get Header Card Reports
	useEffect(() => {
		if (!propertyId) return;

		(async () => {
			try {
				const URL = `${import.meta.env.VITE_API_URL}/api/v1/report/dashboard-total-cards?propertyId=${propertyId}`;
				const req = await fetch(URL, { headers: { "x-crawler": token } });
				const res = await req.json();
				if (req.status !== 200) {
					showToast({ message: res.err, type: 'error' });
					return;
				}

				setReport(res)
			} catch (err) {
				return showToast({ message: "Something went wrong!", type: 'error' });
			}
		})()
	}, [propertyId])

	// Get Conversation Trande
	useEffect(() => {
		if (!properties) return;

		(async () => {
			try {
				const URL = `${import.meta.env.VITE_API_URL}/api/v1/report/get-conversation-trande`;
				const req = await fetch(URL, { headers: { "x-crawler": token } })
				const res = await req.json();
				if (req.status !== 200 || res.err) {
					showToast({ message: res.err, type: 'error' });
					return;
				}

				const chartArr = [];

				if (properties && res.data) {
					Object.keys(res.data).forEach((d, _) => {
						const property = properties.find(p => p._id === d);
						const count = res.data[d];

						chartArr.push({
							name: property?.name,
							count: count
						})
					})
				}

				setConversationLineChart(chartArr)

			} catch (err) {
				console.log(err)
				return showToast({ message: "Something went wrong, Logs not fetch", type: 'error' })
			}
		})()
	}, [properties])

	// Get Popular Quires
	useEffect(() => {
		(async () => {
			try {
				const URL = `${import.meta.env.VITE_API_URL}/api/v1/report/get-popular-quires`;
				const req = await fetch(URL, { headers: { "x-crawler": token } })
				const res = await req.json();
				if (req.status !== 200 || res.err) {
					showToast({ message: res.err, type: 'error' });
					return;
				}

				setPopularQuires(res.data)

			} catch (err) {
				return showToast({ message: "Something went wrong, Logs not fetch", type: 'error' })
			}
		})()
	}, [])

	// Get Recent Webhook Logs
	useEffect(() => {
		(async () => {
			try {
				const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/get-logs`;
				const req = await fetch(URL, {
					headers: {
						"Content-Type": 'application/json',
						"x-crawler": token
					}
				})
				const res = await req.json();
				if (req.status !== 200 || res.err) {
					showToast({ message: res.err, type: 'error' });
					return;
				}

				setWebhookLog(res.data);

			} catch (err) {
				return showToast({ message: "Something went wrong, Logs not fetch", type: 'error' })
			}
		})()
	}, [])


	// Generate Webhook Delivery Bar Chart Data
	useEffect(() => {
		if (!properties.length || !webhooks.length) return;

		const webhookChartArr = [];
		const allWebhookNames = new Set();

		properties.forEach((property) => {
			const row = {
				name: property.name,
			};

			const propertyHooks = webhooks.filter((hook) => hook.property_id === property._id);

			propertyHooks.forEach((hook) => {
				allWebhookNames.add(hook.webhook_name);

				// Count logs for this webhook
				const count = webhookLog.filter((log) => log.webhook_id._id === hook._id).length;
				row[hook.webhook_name] = count;
			});

			webhookChartArr.push(row);
		});

		setWebhookDeliveryBarChartData(webhookChartArr);
		setWebhookDeliveryBarChartDataKey([...allWebhookNames]);
	}, [properties, webhooks, webhookLog]);


	const closeBanner = () => {
		console.log(dataSourceBanner);
		localStorage.setItem("add_data_source_banner", "hide");
		setDataSourceBanner(false);
	};

	return (
		<div className="h-screen w-full bg-background text-on-background flex fixed">
			<Sidebar activeTab={'dashboard'} />
			<div className="content__body">
				<Navbar />
				<main>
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
						<div className='w-full grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-2'>
							<DashboardReportCard
								Icon={AiOutlineGlobal}
								score={report.activeProperty}
								shade={"blue"}
								title={"Total Properties"}
								subtitle={"Active Website"}
							/>
							<DashboardReportCard
								Icon={TbSpiderFilled}
								score={report.totalCrawl}
								shade={"green"}
								title={"Total Crawls"}
								subtitle={`Last Crawl ${report.lastCrawlTime || 0}`}
							/>
							<DashboardReportCard
								Icon={HiOutlineChatBubbleLeftRight}
								score={report.conversation}
								shade={"blue"}
								title={"Total Conversations"}
							// subtitle={"18% this week"}
							/>
							<DashboardReportCard
								Icon={BsGraphUpArrow}
								score={`${report.webhookSuccessRate}%`}
								shade={"teal"}
								title={"Success Rate"}
								subtitle={"Across all webhook"}
							/>
							<DashboardReportCard
								Icon={MdOutlineWebhook}
								score={report.totalWebhookDelivery}
								shade={"orange"}
								title={"Webhook Deliveries"}
								subtitle={`${report.successDelivery} success / ${report.failDelivery} failed`}
							/>
						</div>
					</section>

					{/* `Conversation Chart` & `Trafic Source` & `Popular Queries` */}
					<section className='w-full'>
						<div className='w-[full] flex flex-col md:flex-row items-stretch gap-3'>
							<div className="content__card flex-2 min-h-62.5">
								<h1 className='font-semibold mb-5'>Conversations by Property</h1>
								{
									conversationLineChart.length > 0 ? (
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
											<YAxis width="auto" stroke="var(--color-text-3)" />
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
												There isn’t enough conversation data to compare properties yet.
											</p>
										</div>
									)
								}
							</div>
							<div className="content__card flex-1">
								<h1 className='font-semibold mb-5'>Popular Quries</h1>

								<div className='w-full flex flex-col gap-2 text-xs overflow-y-auto max-h-50'>
									{
										popularQuires.map((pq, i) => {
											return (
												<div className='w-full flex items-center gap-4'>
													<div className='min-w-7.5 h-7.5 rounded-md bg-gray-100 grid place-items-center'>
														{i + 1}
													</div>
													<p className='w-full border-b pb-2 max-w-150 truncate'>{pq.question}</p>
													<div className='w-7.5 h-7.5 '>
														{pq.count}
													</div>
												</div>
											)
										})
									}
								</div>
								{
									popularQuires.length === 0 && (
										<div className='h-full w-full flex flex-col items-center justify-center text-gray-500 gap-1 -mt-10'>
											<TbMessageReport size={30} />
											<p className='text-xs'>Query processing has not started yet.</p>
										</div>
									)
								}
							</div>
						</div>
					</section>

					{/* `Crawl Status` & `Webhook Delivery overview` & `Recent webhook activity` */}
					<section className='w-full'>
						<div className='w-[full] flex flex-col md:flex-row items-stretch gap-3'>
							<div className="content__card">
								<h1 className='font-semibold mb-5'>Crawl Status</h1>
								<div className='max-h-62.5 overflow-y-auto'>
									{
										properties?.map((p, _) => {
											return (
												<div className='w-full flex items-start gap-4 mt-3'>
													<div className={`bg-blue-100 w-8.5 h-7.5 rounded p-1 grid place-items-center`}>
														<AiOutlineGlobal
															className={`text-blue-600`}
															size={21}
														/>
													</div>
													<div className='w-full flex items-center justify-between'>
														<div>
															<p className='text-xs font-semibold'>{p.name}</p>
															{
																(() => {
																	if (['crawled', 'failed'].includes(p.is_crawled)) {
																		const lastCrawl = propertiesLastCrawlLog.find(l => l._id === p._id);
																		const lastCrawlDate = moment(
																			lastCrawl?.lastCrawl.createdAt
																		).format('DD MMM YYYY hh:mm A');
																		const txt = p.is_crawled === 'crawled' ? 'Complete' : "Failed";

																		return <p className='text-[11px] text-gray-500'>{txt} on {lastCrawlDate}</p>
																	}
																})()
															}
														</div>
														<span className='badge badge-green capitalize'>{p.is_crawled}</span>
													</div>
												</div>
											)
										})
									}
								</div>
							</div>

							<div className="content__card min-h-62.5">
								<h1 className='font-semibold mb-5'>
									Webhook Delivery Overview
								</h1>
								{
									webhookDeliveryBarChartData.length > 0 ? (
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
											<YAxis width="auto" />
											<Tooltip />
											{/* <Legend /> */}
											{
												webhookDeliveryBarChartDataKey.map((k, _) => {
													return <Bar
														dataKey={k}
														fill="#0088FE"
														barSize={5}
														style={{ maxWidth: '4px' }}
														activeBar={{ fill: 'pink', stroke: 'blue' }}
														radius={[10, 10, 0, 0]}
													/>
												})
											}
										</BarChart>
									) : (
										<div className='h-full w-full flex flex-col items-center justify-center text-gray-500 gap-1 -mt-10'>
											<FaChartBar size={30} />
											<p className='text-xs'>
												No webhook delivery data available yet.
											</p>
										</div>
									)
								}
							</div>
							<div className="content__card">
								<h1 className='font-semibold mb-5'>
									Recent Webhook Activity
								</h1>
								<div className='w-full overflow-y-auto'>
									{
										webhookLog.length > 0 && webhookLog.map((w, _) => {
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
													<p className='text-xs w-20'>
														{moment(w.createdAt).format('hh:mm A')}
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
											<p className='text-xs'>No webhook activity yet</p>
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
