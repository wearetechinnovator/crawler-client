import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import PropertiesList from './PropertiesList';
import ThemeSelect from './ThemeSelect';
import { FaCircleUser } from "react-icons/fa6";
import Toast from './Toast';
import useToast from '../hooks/useToast';
import { useDispatch, useSelector } from 'react-redux';
import { add } from '../store/profileSlice'
import NavbarSearch from './NavbarSearch';




const Navbar = () => {
    const dispatch = useDispatch();
    const token = Cookies.get("crawlid");
    const navigate = useNavigate();
    const userData = useSelector(state => state.profile);
    const { toast, showToast, hideToast } = useToast();


    // Get Profile data;
    useEffect(() => {
        (async () => {
            try {
                const URL = `${import.meta.env.VITE_API_URL}/api/v1/users/get-user`;
                const req = await fetch(URL, { headers: { "x-crawler": token } })
                const res = await req.json();
                if (req.status !== 200) {
                    return showToast({ message: res.err, type: 'error' });
                }

                const data = res.data;
                dispatch(add(data));

            } catch {
                return showToast({ message: 'Something went wrong', type: 'error' });
            }
        })()
    }, [dispatch, showToast, token])


    const logout = () => {
        Cookies.remove("crawlid");

        window.localStorage.removeItem('current-prop'); // Clear current property id;
        window.sessionStorage.clear(); // Clear current chats;

        return navigate("/");
    }



    return (
        <nav className="navbar @container">
            <PropertiesList />
            <div className='nav__actions'>
                <NavbarSearch/>
                <ThemeSelect />

                {/* Profile Dropdown Container */}
                <div className="relative group py-2 border-l px-2">
                    {/* Circular Profile Avatar */}
                    <div className='flex items-center gap-3 cursor-pointer'>
                        <div className="hidden @min-[32rem]:block">
                            <p className='max-w-36 truncate text-xs font-semibold'>{userData?.name}</p>
                            <p className='text-[9px] text-gray-500 text-end'>Admin</p>
                        </div>
                        {
                            userData?.profile_img ? (
                                <img
                                    src={`${import.meta.env.VITE_API_URL}/public/${userData.profile_img}`}
                                    className='h-10.5 w-10.5 rounded-full border-2 border-blue-200'
                                />
                            ) : (
                                <FaCircleUser size={30} className='text-gray-400' />
                            )
                        }
                    </div>

                    {/* Dropdown Menu */}
                    <div className="absolute right-0 top-full w-36 bg-white border 
                        border-outline-variant rounded-lg shadow-xl py-1 opacity-0 pointer-events-none 
                        group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-200 
                        z-50 transform origin-top-right scale-95 group-hover:scale-100"
                    >
                        <button onClick={() => navigate("/profile")}
                            className="w-full px-3 py-2 text-left text-xs font-semibold text-on-surface 
                            hover:bg-surface-container-high hover:text-blue-500 flex items-center 
                            gap-2 cursor-pointer transition-colors"
                        >
                            <span className="material-symbols-outlined text-[15px]">person</span>
                            Profile
                        </button>
                        <div className="h-px bg-outline-variant/60 my-1"></div>
                        <button
                            onClick={logout}
                            className="w-full px-3 py-2 text-left text-xs font-semibold text-error hover:bg-error/10 flex items-center gap-2 cursor-pointer transition-colors"
                        >
                            <span className="material-symbols-outlined text-[15px]">logout</span>
                            Logout
                        </button>
                    </div>
                </div>
            </div>
            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.isVisible}
                onClose={hideToast}
            />
        </nav>
    );
};

export default Navbar;
