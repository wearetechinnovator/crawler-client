import { useEffect, useRef, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import Cookies from "js-cookie";
import { AlertCircle, LoaderCircle } from "lucide-react";
import useAgentWorkspace from "@/socket/agentSocket";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import "./workspace.css";

export default function Workspace() {
    const token = Cookies.get("agent_token");
    const workspace = useAgentWorkspace(token);
    const { data, error, refresh } = workspace;
    const [collapsed, setCollapsed] = useState(() => localStorage.getItem("agent-sidebar") === "collapsed");
    const drawer = useRef(null);
    const location = useLocation();

    useEffect(() => {
        drawer.current?.close();
    }, [location.pathname]);

    useEffect(() => {
        const desktop = window.matchMedia("(min-width: 1025px)");
        const closeMenu = () => drawer.current?.close();
        desktop.addEventListener("change", closeMenu);
        return () => desktop.removeEventListener("change", closeMenu);
    }, []);

    function toggleSidebar() {
        localStorage.setItem("agent-sidebar", collapsed ? "expanded" : "collapsed");
        setCollapsed(!collapsed);
    }

    if (!token) return <Navigate replace to="/" />;
    const count = data?.pending.length || 0;



    return (
        <div className="desk">
            <Sidebar count={count} collapsed={collapsed} toggle={toggleSidebar} />
            <dialog className="desk-drawer" ref={drawer} aria-label="Navigation menu"
                onClick={e => { if (e.target === e.currentTarget) drawer.current.close(); }}>
                <Sidebar count={count} close={() => drawer.current.close()} />
            </dialog>

            <div className="desk-content">
                <Navbar {...workspace} openMenu={() => drawer.current.showModal()} />

                {error && (
                    <div className="desk-error" role="alert">
                        <AlertCircle size={17} /> {error}
                        <button onClick={refresh}>Refresh</button>
                    </div>
                )}

                {data ? <Outlet context={workspace} /> : !error &&
                    <div className="desk-center">
                        <LoaderCircle className="animate-spin" /> Loading your workspace…
                    </div>
                }
            </div>
        </div>
    );
}
