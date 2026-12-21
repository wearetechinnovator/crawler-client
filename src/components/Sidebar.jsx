import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Chat from './Chat';
import Cookies from 'js-cookie';
import { ImEmbed } from "react-icons/im";
import { MdOutlineSupportAgent, MdSpaceDashboard } from "react-icons/md";
import { TbWorld } from "react-icons/tb";
import { LuLink } from "react-icons/lu";
import { HiOutlineChatBubbleLeftRight } from "react-icons/hi2";
import { BsDatabaseUp } from "react-icons/bs";
import { BRAND_NAME } from '@/helper/constants';
import { FaSignOutAlt } from 'react-icons/fa';




const Sidebar = ({ activeTab }) => {
	const [isCollapsed, setIsCollapsed] = useState(() => {
		return localStorage.getItem("crawl-sidebar") === "true";
	});


	const navigate = useNavigate();
	const navItems = [
		{ id: 'dashboard', label: 'Dashboard', icon: MdSpaceDashboard, link: '/' },
		{ id: 'properties', label: 'Properties', icon: TbWorld, link: '/properties' },
		{ id: 'datasource', label: 'Data Source', icon: BsDatabaseUp, link: '/data-source' },
		{ id: 'embed', label: 'Widgets', icon: ImEmbed, link: '/embed-bot' },
		{ id: 'conversation', label: 'Conversation', icon: HiOutlineChatBubbleLeftRight, link: '/conversation' },
		{ id: 'webhooks', label: 'Webhooks', icon: LuLink, link: '/webhooks' },
		{ id: 'agent', label: 'Agent', icon: MdOutlineSupportAgent, link: '/agents' },
	];



	const logout = () => {
		Cookies.remove("crawlid");

		window.localStorage.removeItem('current-prop'); // Clear current property id;
		window.sessionStorage.clear(); // Clear current chats;

		return navigate("/");
	}

	const collapsedSidebar = () => {
		const newValue = !isCollapsed;

		setIsCollapsed(newValue);
		localStorage.setItem("crawl-sidebar", newValue);
	}

	return (
		<aside className={`bg-[#0B1C30] border-r border-outline-variant
			flex flex-col shrink-0 transition-all duration-300 ease-in-out ${isCollapsed ? 'w-16' : 'w-45'
			}`}>
			{/* Sidebar Header */}
			{isCollapsed ? (
				<div className="h-12 border-b border-outline-variant/60 flex items-center justify-center shrink-0">
					<button onClick={collapsedSidebar}
						className="text-on-surface-variant hover:text-on-surface p-1 rounded bg-white transition-colors cursor-pointer flex items-center justify-center"
						title="Expand Sidebar"
					>
						<span className="material-symbols-outlined text-[20px]">right_panel_close</span>
					</button>
				</div>
			) : (
				<div className="h-12 border-b border-outline-variant/60 flex items-center px-4 justify-between shrink-0">
					<span
						onClick={() => navigate('/')}
						className="text-sm font-bold text-on-surface tracking-tight cursor-pointer hover:opacity-85 transition-opacity"
					>
						<img src='./brand_full_logo.png' className='h-8 ml-4' />
					</span>
					<div className="flex items-center gap-1.5">
						<button onClick={collapsedSidebar}
							className="text-on-surface-variant hover:text-on-surface p-1 rounded hover:bg-surface-container-high/60 transition-colors cursor-pointer flex items-center justify-center"
							title="Collapse Sidebar"
						>
							<span className="material-symbols-outlined text-[20px]">right_panel_open</span>
						</button>
					</div>
				</div>
			)}

			{/* Sidebar Nav section */}
			<div className=" flex flex-col grow overflow-y-auto overflow-x-hidden px-0.5 mt-1">
				{navItems.map((item) => (
					<Link
						key={item.id}
						to={item.link}
						title={isCollapsed ? item.label : undefined}
						className={
							`side__bar__menu__item
							${isCollapsed ? 'justify-center px-0' : 'px-3'} 
							${activeTab === item.id
								? 'bg-blue-600 text-white dark:text-white font-semibold'
								: 'text-white hover:bg-blue-600'
							}`}
					>
						<item.icon size={20} />
						{!isCollapsed && <span className="truncate">{item.label}</span>}
					</Link>
				))}
			</div>

			{/* Sidebar Footer */}
			{isCollapsed ? (
				<div className="p-3 border-t border-outline-variant/50 flex flex-col items-center gap-2 shrink-0">
					<button
						onClick={logout}
						className="text-on-surface-variant hover:text-error transition-colors p-1.5 rounded hover:bg-surface-container-high/60 flex items-center justify-center cursor-pointer"
						title="Sign Out"
					>
						<span className="material-symbols-outlined text-[18px]">logout</span>
					</button>
				</div>
			) : (
				<div className="px-3 py-3 border-t border-outline-variant/50 text-[11px] flex items-center justify-between">
					<span className="text-gray-200">Administrator</span>
					<button
						onClick={logout}
						className="text-blue-500 hover:underline cursor-pointer block mt-1 text-[11px] font-semibold"
					>
						<FaSignOutAlt size={20}/>
					</button>
				</div>
			)}

			{/* ================== */}
			{/* ChaBox */}
			{/* =================== */}
			{/* <Chat /> */}
		</aside>
	);
};

export default Sidebar;
