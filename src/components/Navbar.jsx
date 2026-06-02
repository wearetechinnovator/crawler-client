import React from 'react';

const Navbar = ({ navigate, darkMode, onToggleDarkMode }) => {
    return (
        <header className="h-14 border-b border-outline-variant/50 flex items-center justify-end gap-7 px-6 bg-surface-container/30 shrink-0 select-none">
            {/* Profile Dropdown Container */}
            <div className="relative group select-none py-2">
                {/* Circular Profile Avatar */}
                <div className="w-8 h-8 rounded-full bg-blue-400 text-black flex items-center justify-center text-[11px] font-bold font-mono shadow-[0_0_10px_rgba(0,68,235,0.3)] cursor-pointer transition-transform duration-200 hover:scale-105">
                    <span className="material-symbols-outlined text-[7px]">person</span>
                </div>

                {/* Dropdown Menu */}
                <div className="absolute right-0 top-full mt-1 w-36 bg-surface-container border border-outline-variant rounded-lg shadow-xl py-1 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-200 z-50 transform origin-top-right scale-95 group-hover:scale-100">
                    <button
                        onClick={() => navigate?.('/profile')}
                        className="w-full px-3 py-2 text-left text-xs font-semibold text-on-surface hover:bg-surface-container-high hover:text-secondary flex items-center gap-2 cursor-pointer transition-colors"
                    >
                        <span className="material-symbols-outlined text-[15px]">person</span>
                        Profile
                    </button>
                    <div className="h-px bg-outline-variant/60 my-1"></div>
                    <button
                        onClick={() => navigate?.('/signin')}
                        className="w-full px-3 py-2 text-left text-xs font-semibold text-error hover:bg-error/10 flex items-center gap-2 cursor-pointer transition-colors"
                    >
                        <span className="material-symbols-outlined text-[15px]">logout</span>
                        Logout
                    </button>
                </div>
            </div>

            {/* Theme Toggle Button */}
            <button
                onClick={onToggleDarkMode}
                className="text-on-surface-variant hover:text-on-surface p-1.5 rounded-lg hover:bg-surface-container-high/60 transition-all cursor-pointer flex items-center justify-center border border-outline-variant/35 bg-surface-container/50 shadow-sm"
                title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
                <span className="material-symbols-outlined text-[18px]">
                    {darkMode ? 'light_mode' : 'dark_mode'}
                </span>
            </button>
        </header>
    );
};

export default Navbar;