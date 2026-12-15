import { Link, useLocation } from "react-router-dom";
import { LogOut, Menu } from "lucide-react";
import Avatar from "./Avatar";

export default function Navbar({ data, connected, logout, openMenu }) {
    const agent = data?.agent;
    const { pathname } = useLocation();
    const title = pathname.endsWith("/chat") ? "Inbox" : pathname.endsWith("/profile") ? "Profile" : "Dashboard";



    return (
        <header className="desk-top">
            <div className="desk-top-inner">
                <button className="desk-icon desk-menu" aria-label="Open menu" aria-haspopup="dialog" onClick={openMenu}>
                    <Menu size={21} />
                </button>

                <strong className="desk-title">{title}</strong>

                <div className="desk-profile">
                    <span className={connected ? "desk-status" : "desk-status away"} role="status">
                        {connected ? "Connected" : "Connecting…"}
                    </span>

                    <Link className="desk-account" to="/agent/profile" aria-label="My profile" title={agent?.email}>
                        <Avatar name={agent?.name} photo={agent?.profile_img} />
                        <div className="desk-profile-name">
                            <strong>{agent?.name || "Agent"}</strong><small>Support agent</small>
                        </div>
                    </Link>

                    <button className="desk-icon" onClick={logout} aria-label="Sign out" title="Sign out">
                        <LogOut size={18} />
                    </button>
                </div>
            </div>
        </header>
    );
}
