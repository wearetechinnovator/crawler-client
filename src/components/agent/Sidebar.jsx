import { Link, NavLink } from "react-router-dom";
import { LayoutDashboard, MessagesSquare, MessageSquareText, PanelLeftClose, PanelLeftOpen, UserRound, X } from "lucide-react";
import { BRAND_NAME } from "@/helper/constants";

export default function Sidebar({ count, collapsed, toggle, close }) {
    const action = collapsed ? "Expand sidebar" : "Collapse sidebar";
    return (
        <aside className={"desk-sidebar" + (collapsed ? " collapsed" : "")}>
            <div className="desk-sidebar-top">
                <Link className="desk-brand" to="/agent" aria-label={BRAND_NAME} onClick={close}>
                    <span><MessageSquareText size={21} strokeWidth={2.4} /></span>
                    {!collapsed && BRAND_NAME}
                </Link>
                {close && <button className="desk-icon" onClick={close} aria-label="Close menu"><X size={20} /></button>}
            </div>
            <nav aria-label="Agent navigation">
                {!collapsed && <small>Workspace</small>}
                <NavLink end to="/agent" onClick={close} title="Dashboard" aria-label="Dashboard">
                    <LayoutDashboard />{!collapsed && "Dashboard"}
                </NavLink>
                <NavLink to="/agent/chat" onClick={close} title="Inbox" aria-label={count ? "Inbox, " + count + " waiting" : "Inbox"}>
                    <MessagesSquare />{!collapsed && "Inbox"}
                    {count > 0 && <b className="desk-count">{count}</b>}
                </NavLink>
                <hr />
                {!collapsed && <small>Account</small>}
                <NavLink to="/agent/profile" onClick={close} title="Profile" aria-label="Profile">
                    <UserRound />{!collapsed && "Profile"}
                </NavLink>
            </nav>
            {!close && <button className="desk-collapse" onClick={toggle} title={action} aria-label={action}>
                {collapsed ? <PanelLeftOpen /> : <><PanelLeftClose />{action}</>}
            </button>}
        </aside>
    );
}
