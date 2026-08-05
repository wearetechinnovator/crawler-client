import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { checkToken } from "@/api/auth";
import Cookies from 'js-cookie';

const ProtectedRoute = () => {
    const token = Cookies.get("crawlid");
    const location = useLocation();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const checkAuth = async () => {
            try {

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
                    if (location.pathname !== "/create-property" && res.property_count === 0) {
                        navigate("/create-property");
                    }
                }

                setIsAuthenticated(res.valid);
            } catch (error) {
                setIsAuthenticated(false);
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, []);

    if (loading) {
        return <div className="grid place-items-center w-full min-h-screen">
            <div className="flex flex-row gap-2">
                <div className="w-4 h-4 rounded-full bg-blue-700 animate-bounce"></div>
                <div className="w-4 h-4 rounded-full bg-blue-700 animate-bounce [animation-delay:-.3s]"></div>
                <div className="w-4 h-4 rounded-full bg-blue-700 animate-bounce [animation-delay:-.5s]"></div>
            </div>
        </div>;
    }

    return isAuthenticated
        ? <Outlet />
        : <Navigate to="/signin" replace />;
};



export default ProtectedRoute;