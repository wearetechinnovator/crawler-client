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
                if (!token) {
                    setIsPublic(true);
                }

                // const {res, status} = await checkToken();
                const URL = `${import.meta.env.VITE_API_URL}/api/v1/users/check-token`;
                const req = await fetch(URL, {
                    method: 'POST',
                    headers: {
                        "Content-Type": 'application/json'
                    },
                    body: JSON.stringify({ token })
                })
                const res = await req.json();

                if (res.valid) {
                    setIsPublic(false);
                } else {
                    setIsPublic(true);
                }
            } catch (error) {
                setIsPublic(false);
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