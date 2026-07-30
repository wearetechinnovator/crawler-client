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
	Pie, PieChart,
	Bar,
	BarChart
} from 'recharts';


import { AiOutlineGlobal } from "react-icons/ai";
import { TbSpiderFilled } from "react-icons/tb";
import { HiOutlineChatBubbleLeftRight } from "react-icons/hi2";
import { MdOutlineWebhook } from "react-icons/md";
import { BsGraphUpArrow } from "react-icons/bs";
import { IoIosCheckmarkCircleOutline } from "react-icons/io";



const data = [
	{
		name: 'Page A',
		pv: 2400,
		amt: 2400,
	},
	{
		name: 'Page B',
		pv: 1398,
		amt: 2210,
	},
	{
		name: 'Page C',
		uv: 2000,
		pv: 9800,
		amt: 2290,
	},
	{
		name: 'Page D',
		pv: 3908,
		amt: 2000,
	},
	{
		name: 'Page E',
		pv: 4800,
		amt: 2181,
	},
	{
		name: 'Page F',
		pv: 3800,
		amt: 2500,
	},
	{
		name: 'Page G',
		pv: 4300,
		amt: 2100,
	},
];

const traficSource = [
	{ name: 'Group A', value: 400, fill: '#0088FE' },
	{ name: 'Group B', value: 300, fill: '#00C49F' },
	{ name: 'Group C', value: 300, fill: '#FFBB28' },
	{ name: 'Group D', value: 200, fill: '#FF8042' },
];

const crawlStatus = [
	{
		name: 'Page A',
		uv: 4000,
		pv: 2400,
		amt: 2400,
	},
	{
		name: 'Page B',
		uv: 3000,
		pv: 1398,
		amt: 2210,
	},
	{
		name: 'Page C',
		uv: 2000,
		pv: 9800,
		amt: 2290,
	},
	{
		name: 'Page D',
		uv: 2780,
		pv: 3908,
		amt: 2000,
	},
	{
		name: 'Page E',
		uv: 1890,
		pv: 4800,
		amt: 2181,
	},
	{
		name: 'Page F',
		uv: 2390,
		pv: 3800,
		amt: 2500,
	},
	{
		name: 'Page G',
		uv: 3490,
		pv: 4300,
		amt: 2100,
	},
];
const Dashboard = ({ domain }) => {
	const token = Cookies.get('crawlid');
	const navigate = useNavigate();
	const displayDomain = domain || 'acme-corp-production.com';
	const [loading, setLoading] = useState(false);
	const { toast, showToast, hideToast } = useToast();
	const [propertyData, setPropertyData] = useState();
	const propertyId = useSelector((state) => state.property.currentPropertyId);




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



	return (
		<div className="min-h-screen bg-background text-on-background flex relative">
			<Sidebar activeTab={'dashboard'} />
			<div className="content__body">
				<Navbar />
				<main>
					{/* Report Card Section */}
					<section className='w-full'>
						<div className='w-full grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-2'>
							<DashboardReportCard
								Icon={AiOutlineGlobal}
								score={3}
								shade={"blue"}
								title={"Total Properties"}
								subtitle={"Active Website"}
							/>
							<DashboardReportCard
								Icon={TbSpiderFilled}
								score={12}
								shade={"green"}
								title={"Total Crawls"}
								subtitle={"Last Crawl 2h ago"}
							/>
							<DashboardReportCard
								Icon={HiOutlineChatBubbleLeftRight}
								score={'1,248'}
								shade={"blue"}
								title={"Total Conversation"}
								subtitle={"18% this week"}
							/>
							<DashboardReportCard
								Icon={BsGraphUpArrow}
								score={"74%"}
								shade={"teal"}
								title={"Success Rate"}
								subtitle={"Across all webhook"}
							/>
							<DashboardReportCard
								Icon={MdOutlineWebhook}
								score={93}
								shade={"orange"}
								title={"Webhook Deliveries"}
								subtitle={"69 success / 24 failed"}
							/>
						</div>
					</section>

					{/* `Conversation Chart` & `Trafic Source` & `Popular Queries` */}
					<section className='w-full mt-2'>
						<div className='w-[full] flex flex-col md:flex-row items-start gap-3'>
							<div className="content__card flex-2">
								<h1 className='font-semibold mb-5'>Conversation Trend</h1>
								<LineChart
									style={{
										width: '100%',
										maxWidth: '700px',
										height: '100%', maxHeight: '200px',
										aspectRatio: 1.618,
										fontSize: "12px"
									}}
									responsive
									data={data}
									margin={{
										top: 5,
										right: 0,
										left: 0,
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
										dataKey="pv"
										stroke="skyblue"
										dot={{
											fill: 'blue',
										}}
										activeDot={{ r: 8, stroke: 'var(--color-surface-base)' }}
									/>
								</LineChart>
							</div>
							<div className="content__card flex-1">
								<h1 className='font-semibold mb-5'>Traffic Source</h1>
								<PieChart style={{
									width: '100%',
									maxWidth: '500px',
									maxHeight: '200px',
									aspectRatio: 1,
									fontSize: "12px"
								}}
									responsive
								>
									<Pie
										data={traficSource}
										innerRadius="80%"
										outerRadius="100%"
										// Corner radius is the rounded edge of each pie slice
										cornerRadius="50%"
										fill="#8884d8"
										// padding angle is the gap between each pie slice
										paddingAngle={5}
										dataKey="value"
										isAnimationActive={true}
									/>
								</PieChart>
							</div>
							<div className="content__card flex-1">
								<h1 className='font-semibold mb-5'>Popular Quries</h1>

								<div className='w-full flex flex-col gap-2 text-xs overflow-y-auto max-h-[200px]'>
									{
										Array.from({ length: 10 }).map((d, i) => {
											return (
												<div className='w-full flex items-center gap-4'>
													<div className='min-w-7.5 h-7.5 rounded-md bg-gray-100 grid place-items-center'>
														{i}
													</div>
													<p className='w-full border-b pb-2'>Admission Process</p>
													<div className='w-7.5 h-7.5 '>
														{i}
													</div>
												</div>
											)
										})
									}
								</div>
							</div>
						</div>
					</section>

					{/* `Crawl Status` & `Webhook Delivery overview` & `Recent webhook activity` */}
					<section className='w-full mt-2'>
						<div className='w-[full] flex flex-col md:flex-row items-stretch gap-3'>
							<div className="content__card">
								<h1 className='font-semibold mb-5'>Crawl Status</h1>
								<div className='max-h-62.5 overflow-y-auto'>
									{
										Array.from({ length: 2 }).map((p, i) => {
											return (
												<div className='w-full flex items-start gap-4 mt-3'>
													<div className={`bg-blue-100 w-11.25 h-11.25 rounded-md p-1 grid place-items-center`}>
														<AiOutlineGlobal
															className={`text-blue-600`}
															size={26}
														/>
													</div>
													<div>
														<p className='text-xs font-semibold'>souravtechblog.vercel.app</p>
														<p className='text-[11px] text-gray-500'>Complete on 26 Jul 2026, 10:15AM</p>
														<div className='flex items-center gap-4 text-xs'>
															<progress
																value={10}
																max={100}
															/>
															<span>60%</span>
														</div>
													</div>
													<span className='badge badge-green'>Completed</span>
												</div>
											)
										})
									}
								</div>
							</div>
							<div className="content__card">
								<h1 className='font-semibold mb-5'>
									Webhook Delivery Overview
								</h1>
								<BarChart
									style={{
										width: '100%',
										maxWidth: '700px',
										maxHeight: '250px',
										aspectRatio: 1.618,
										fontSize: "12px"
									}}
									responsive
									data={data}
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
									<Legend />
									<Bar dataKey="pv" fill="#8884d8" activeBar={{ fill: 'pink', stroke: 'blue' }} radius={[10, 10, 0, 0]} />
									<Bar dataKey="uv" fill="#82ca9d" activeBar={{ fill: 'gold', stroke: 'purple' }} radius={[10, 10, 0, 0]} />
								</BarChart>
							</div>
							<div className="content__card">
								<h1 className='font-semibold mb-5'>
									Recent Webhook Activity
								</h1>
								<div className='w-full overflow-y-auto'>
									{
										Array.from({ length: 4 }).map((d, i) => {
											return (
												<div className='w-full flex items-start justify-between mt-2'>
													<div className='w-full flex items-start gap-4'>
														<IoIosCheckmarkCircleOutline
															className='text-green-500'
															size={20}
														/>
														<div className='w-full'>
															<p className='text-xs'>Admission Form submited</p>
															<p className='text-[11px] text-gray-500'>
																200 OK
															</p>
														</div>
													</div>
													<p className='text-xs w-20'>12:45 PM</p>
												</div>
											)
										})
									}
								</div>
							</div>
						</div>
					</section>

					{/* `How it work` */}
					<section className='w-full'>
						<div className='w-full flex items-center gap-3'>
							<div className="content__card flex-3">
								
							</div>
							<div className="content__card flex-1">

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
			<Chat />
		</div>
	);
};

export default Dashboard;
