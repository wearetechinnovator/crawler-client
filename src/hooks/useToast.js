import { useState, useCallback } from "react";

export default function useToast() {
    const [toast, setToast] = useState({
        isVisible: false,
        message: "",
        type: "success",
    });

    const showToast = useCallback((msg, t) => {
        let message = msg;
        let type = t || "success";

        // Handle object argument: showToast({ message, type })
        if (msg && typeof msg === "object") {
            message = msg.message;
            type = msg.type || "success";
        }

        setToast({
            isVisible: true,
            message,
            type,
        });
    }, []);

    const hideToast = useCallback(() => {
        setToast(prev => ({
            ...prev,
            isVisible: false,
        }));
    }, []);

    return {
        toast,
        showToast,
        hideToast,
    };
}