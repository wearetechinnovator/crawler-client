import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import { ImEmbed } from "react-icons/im";
import { MdOutlineSupportAgent, MdSpaceDashboard } from "react-icons/md";
import { TbWorld } from "react-icons/tb";
import { LuLink } from "react-icons/lu";
import { HiOutlineChatBubbleLeftRight } from "react-icons/hi2";
import { BsDatabaseUp } from "react-icons/bs";
import { BRAND_NAME } from '@/helper/constants';




const Sidebar = ({ activeTab }) => {
    const [isCollapsed, setIsCollapsed] = useState(() => {
        return localStorage.getItem("crawl-sidebar") === "true";
    });


    const navigate = useNavigate();
    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: MdSpaceDashboard, link: '/agent' },
        { id: 'chat', label: 'Chat', icon: MdOutlineSupportAgent, link: '/agent/chat' },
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
        <aside className={`bg-surface-container border-r border-outline-variant 
            flex flex-col shrink-0 transition-all duration-300 ease-in-out ${isCollapsed ? 'w-16' : 'w-50'
            }`}>
            {/* Sidebar Header */}
            {isCollapsed ? (
                <div className="h-12 border-b border-outline-variant/60 flex items-center justify-center shrink-0">
                    <button onClick={collapsedSidebar}
                        className="text-on-surface-variant hover:text-on-surface p-1 rounded hover:bg-surface-container-high/60 transition-colors cursor-pointer flex items-center justify-center"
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
                        {BRAND_NAME}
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
            <div className=" flex flex-col gap-1 grow overflow-y-auto overflow-x-hidden">
                {navItems.map((item) => (
                    <Link
                        key={item.id}
                        to={item.link}
                        title={isCollapsed ? item.label : undefined}
                        className={`w-full py-2 text-[14px] font-mono flex items-center gap-3 transition-all cursor-pointer ${isCollapsed ? 'justify-center px-0' : 'px-3'
                            } ${activeTab === item.id
                                ? 'bg-blue-600 text-white dark:text-white font-semibold shadow-md shadow-secondary/15'
                                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/40'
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
                <div className="p-4 border-t border-outline-variant/50 text-[11px] text-on-surface-variant shrink-0">
                    <span className="block opacity-75">Logged in as agent</span>
                    <button
                        onClick={logout}
                        className="text-blue-500 hover:underline cursor-pointer block mt-1 text-[11px] font-semibold"
                    >
                        Logout
                    </button>
                </div>
            )}
        </aside>
    );
};

export default Sidebar;
