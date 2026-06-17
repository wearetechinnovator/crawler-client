import React from 'react';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import PropertiesList from './PropertiesList';
import { FaCircleUser } from "react-icons/fa6";




const Navbar = ({ darkMode }) => {
    const navigate = useNavigate();

    const logout = () => {
        Cookies.remove("crawlid");

        window.localStorage.removeItem('current-prop'); // Clear current property id;
        window.sessionStorage.clear(); // Clear current chats;

        return navigate("/");
    }

    return (
        <nav className="navbar">
            <PropertiesList />
            <div className='nav__actions'>
                {/* Profile Dropdown Container */}
                <div className="relative group select-none py-2">
                    {/* Circular Profile Avatar */}
                    <div className='flex items-center gap-3 cursor-pointer '>
                        <div>
                            <p className='text-xs font-semibold'>Sourav Bishai</p>
                            <p className='text-[9px] text-gray-500 text-end'>Admin</p>
                        </div>
                        <FaCircleUser size={30} className='text-gray-400' />
                    </div>


                    {/* Dropdown Menu */}
                    <div className="absolute right-0 top-full mt-1 w-36 bg-surface-container border border-outline-variant rounded-lg shadow-xl py-1 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-200 z-50 transform origin-top-right scale-95 group-hover:scale-100">
                        <button
                            onClick={() => navigate("/profile")}
                            className="w-full px-3 py-2 text-left text-xs font-semibold text-on-surface hover:bg-surface-container-high hover:text-secondary flex items-center gap-2 cursor-pointer transition-colors"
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

                {/* Theme Toggle Button */}
                {/* <button
                    onClick={() => { }}
                    className="theme__btn"
                    title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                >
                    <span className="material-symbols-outlined text-[18px]">
                        {darkMode ? 'light_mode' : 'dark_mode'}
                    </span>
                </button> */}
            </div>
        </nav>
    );
};

export default Navbar;