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

                if (!token) return;
                const { res } = await checkToken();

                // A new user can receive an invitation before owning a property.
                const canOpenWithoutProperty = ["/create-property", "/properties"].includes(location.pathname);
                if (res.valid && res.property_count === 0 && !canOpenWithoutProperty) {
                    navigate("/create-property", { replace: true });
                }

                setIsAuthenticated(res.valid);
            } catch {
                setIsAuthenticated(false);
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, [token, location.pathname, navigate]);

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
