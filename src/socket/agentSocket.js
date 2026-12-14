import { io } from "socket.io-client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";

const api = import.meta.env.VITE_API_URL + "/api/v1/agent/";

export default function useAgentWorkspace(token) {
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [connected, setConnected] = useState(false);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const revision = useRef(0);
    const posting = useRef(false);

    const socketRef = useRef(null);

    const clearSession = useCallback(() => {
        if (Cookies.get("agent_token") === token) Cookies.remove("agent_token");
        socketRef.current?.disconnect();
        navigate("/agent/login", { replace: true });
    }, [navigate, token]);

    const logout = useCallback(async () => {
        const socket = socketRef.current;
        try {
            if (socket?.connected) await socket.timeout(2000).emitWithAck("agent_leave");
        } catch {
            // Local sign-out must also work when the connection has dropped.
        } finally {
            clearSession();
        }
    }, [clearSession]);

    const request = useCallback(async (path, body) => {
        const response = await fetch(api + path, {
            headers: { "Content-Type": "application/json", "x-crawler": token },
            method: body ? "POST" : "GET",
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(15000)
        });
        if (response.status === 401 && token === Cookies.get("agent_token")) clearSession();
        const result = await response.json();
        if (!response.ok) throw new Error(result.err || "Request failed. Please retry.");
        return result;
    }, [clearSession, token]);

    const refresh = useCallback(async () => {
        if (!token) return;
        const version = ++revision.current;
        try {
            const result = await request("workspace?offset=" + new Date().getTimezoneOffset());
            if (version !== revision.current) return;
            setData(prev => {
                // A socket delivery may have overtaken this HTTP snapshot.
                if (!result.active || prev?.active?._id !== result.active._id) return result;
                const ids = new Set(result.active.messages.map(m => m._id));
                const extra = prev.active.messages.filter(m => !ids.has(m._id));
                return { ...result, active: { ...result.active, messages: [...result.active.messages, ...extra] } };
            });
            setError("");
        } catch (err) {
            if (version === revision.current) setError(err.message);
        }
    }, [request, token]);

    const receive = useCallback(message => {
        setData(prev => {
            const chat = prev?.active;
            if (!chat || message.queueId !== chat._id || chat.messages.some(m => m._id === message._id)) return prev;
            return { ...prev, active: { ...chat, messages: [...chat.messages, message] } };
        });
    }, []);

    useEffect(() => {
        if (!token) return;
        const socket = io(import.meta.env.VITE_API_URL);
        socketRef.current = socket;
        socket.on("agent:signed_out", clearSession);
        let stopped = false;
        let retry;
        function subscribe() {
            socket.timeout(8000).emit("agent_join", token, (err, result) => {
                if (stopped || !socket.connected) return;
                if (err || !result?.ok) {
                    retry = setTimeout(subscribe, 3000);
                    return;
                }
                setConnected(true);
                refresh();
            });
        }
        socket.on("connect", subscribe);
        socket.on("disconnect", () => {
            clearTimeout(retry);
            setConnected(false);
        });
        socket.on("queue:changed", refresh);
        socket.on("chat:message", receive);
        const initial = setTimeout(refresh, 0);
        const timer = setInterval(refresh, 60000);
        window.addEventListener("focus", refresh);
        return () => {
            clearTimeout(initial);
            clearInterval(timer);
            window.removeEventListener("focus", refresh);
            stopped = true;
            clearTimeout(retry);
            if (socketRef.current === socket) socketRef.current = null;
            socket.removeAllListeners();
            socket.disconnect();
        };
    }, [token, receive, refresh, clearSession]);

    async function perform(action, body) {
        if (posting.current) return false;
        posting.current = true;
        setBusy(true);
        setError("");
        try {
            const result = await request(action, body);
            if (action === "chat-to-customer") receive(result.data);
            else await refresh();
            return true;
        } catch (err) {
            await refresh();
            setError(err.message);
            return false;
        } finally {
            posting.current = false;
            setBusy(false);
        }
    }

    async function saveProfile(fields) {
        const result = await request("profile", fields);
        revision.current++;
        setData(prev => ({ ...prev, agent: result.agent }));
    }

    async function changePassword(fields) {
        const result = await request("change-password", fields);
        Cookies.set("agent_token", result.token);
        // Re-render with the rotated token and subscribe to the inbox again.
        setData(prev => ({ ...prev }));
    }

    return { data, connected, busy, error, refresh, logout, perform, saveProfile, changePassword };
}
