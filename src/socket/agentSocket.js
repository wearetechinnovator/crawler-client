
import { io } from "socket.io-client";
import { useEffect, useCallback, useState } from "react";

const socket = io(import.meta.env.VITE_API_URL, {
    autoConnect: false,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000
});

const useSocket = ({ autoConnect = false } = {}) => {
    const [connected, setConnected] = useState(socket.connected);

    useEffect(() => {
        const handleConnect = () => {
            setConnected(true);
            console.log("Socket connected:", socket.id);
        };

        const handleDisconnect = (reason) => {
            setConnected(false);
            console.log("Socket disconnected:", reason);
        };

        const handleError = (error) => {
            console.error("Socket error:", error.message);
        };

        socket.on("connect", handleConnect);
        socket.on("disconnect", handleDisconnect);
        socket.on("connect_error", handleError);

        if (autoConnect && !socket.connected) {
            socket.connect();
        }

        return () => {
            socket.off("connect", handleConnect);
            socket.off("disconnect", handleDisconnect);
            socket.off("connect_error", handleError);
        };
    }, [autoConnect]);

    const connect = useCallback(() => {
        if (!socket.connected) socket.connect();
    }, []);

    const disconnect = useCallback(() => {
        socket.disconnect();
    }, []);

    const emit = useCallback((event, data, callback) => {
        if (!socket.connected) {
            console.warn("Socket is not connected:", event);
            return false;
        }

        socket.emit(event, data, callback);
        return true;
    }, []);

    const on = useCallback((event, callback) => {
        socket.on(event, callback);
        return () => socket.off(event, callback);
    }, []);

    const off = useCallback((event, callback) => {
        socket.off(event, callback);
    }, []);

    return {
        socket,
        connected,
        connect,
        disconnect,
        emit,
        on,
        off
    };
};

export default useSocket;
