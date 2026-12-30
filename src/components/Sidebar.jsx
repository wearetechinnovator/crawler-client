import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import { ImEmbed } from "react-icons/im";
import { MdOutlineSupportAgent, MdSpaceDashboard, MdOutlineSettingsSuggest } from "react-icons/md";
import { TbWorld } from "react-icons/tb";
import { LuCopyright, LuLink, LuPanelLeftClose, LuPanelLeftOpen, LuUserRound } from "react-icons/lu";
import { HiOutlineChatBubbleLeftRight } from "react-icons/hi2";
import { BsDatabaseUp } from "react-icons/bs";
import { FaSignOutAlt } from 'react-icons/fa';
import { VscSearchSparkle } from 'react-icons/vsc';





const Sidebar = ({ activeTab, startCollapsed = false }) => {
	const [isCollapsed, setIsCollapsed] = useState(() => {
		return startCollapsed || localStorage.getItem("crawl-sidebar") === "true";
	});


	const navigate = useNavigate();
	const navItems = [
		{ id: 'dashboard', label: 'Dashboard', icon: MdSpaceDashboard, link: '/' },
		{ id: 'properties', label: 'Properties', icon: TbWorld, link: '/properties' },
		{ id: 'datasource', label: 'Data Source', icon: BsDatabaseUp, link: '/data-source' },
		{ id: 'embed', label: 'Widget Settings', icon: MdOutlineSettingsSuggest, link: '/embed-bot' },
		{ id: 'aiMasterSearch', label: 'AI Master Search', icon: VscSearchSparkle, link: '/master-search' },
		{ id: 'conversation', label: 'Conversation', icon: HiOutlineChatBubbleLeftRight, link: '/conversation' },
		{ id: 'webhooks', label: 'Webhooks', icon: LuLink, link: '/webhooks' },
		{ id: 'integration', label: 'Integration', icon: ImEmbed, link: '/integration' },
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
			flex flex-col shrink-0 transition-all duration-300 ease-in-out ${isCollapsed ? 'w-16' : 'w-50'
			}`}>
			{/* Sidebar Header */}
			{isCollapsed ? (
				<div className="h-12 border-b border-outline-variant/60 flex items-center justify-center shrink-0">
					<button onClick={collapsedSidebar}
						className="text-on-surface-variant hover:text-on-surface p-1 rounded bg-white transition-colors cursor-pointer flex items-center justify-center"
						title="Expand Sidebar"
					>
						<LuPanelLeftOpen size={20} />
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
							<LuPanelLeftClose size={20} />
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
			<footer className={`flex shrink-0 items-center border-t border-outline-variant/50 py-3 text-[11px]
				${isCollapsed ? 'flex-col gap-2' : 'justify-between px-3'}`}>
				<div>
					{!isCollapsed && (
						<p className="flex items-center gap-1.5 font-medium text-gray-200">
							<LuUserRound
								aria-hidden="true"
								className="size-5 rounded-full bg-blue-500/20 p-0.5 text-blue-300"
							/>
							Administrator
						</p>
					)}
					<div className={`flex items-center ${isCollapsed ? 'flex-col gap-1' : 'mt-1 gap-2'}`}>
						<span className="text-slate-400">v0.0.1</span>
						<span
							className={`flex items-center gap-1 text-slate-300 ${isCollapsed ? '' : 'border-l border-slate-600 pl-2'}`}
							title={isCollapsed ? '© Techinnovator' : undefined}
						>
							<LuCopyright size={13} aria-hidden="true" />
							<span className="sr-only">Copyright </span>
							<span className={isCollapsed ? 'sr-only' : undefined}>Techinnovator</span>
						</span>
					</div>
				</div>
				<button
					type="button"
					onClick={logout}
					className="cursor-pointer rounded p-1 text-blue-500 transition-colors hover:text-blue-300"
					title="Sign Out"
					aria-label="Sign Out"
				>
					<FaSignOutAlt size={isCollapsed ? 18 : 20} />
				</button>
			</footer>
		</aside>
	);
};

export default Sidebar;
