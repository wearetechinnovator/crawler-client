import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import Cookies from 'js-cookie';
import { checkToken } from "@/api/auth";

const PublicRoute = () => {
    const [loading, setLoading] = useState(true);
    const [isPublic, setIsPublic] = useState(false);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const token = Cookies.get("crawlid");
                if (!token) return setIsPublic(true);
                const { res } = await checkToken();
                setIsPublic(!res.valid);
            } catch {
                setIsPublic(true);
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, []);

    if (loading) {
        return <div>Loading...</div>;
    }

    return isPublic
        ? <Outlet />
        : <Navigate to="/dashboard" replace />;
};



export default PublicRoute;