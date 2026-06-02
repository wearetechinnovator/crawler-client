import React, { useState } from 'react';

const TopNavBar = ({ onGetStartedClick, darkMode, onToggleDarkMode, navigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const navLinks = [
    { label: 'Documentation', href: '#documentation' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Features', href: '#features' },
    { label: 'Company', href: '#company' },
  ];

  return (
    <nav className="bg-surface text-primary font-body-md text-body-md w-full top-0 sticky border-b border-outline-variant z-50 transition-all duration-200">
      <div className="flex justify-between items-center h-16 px-gutter max-w-7xl mx-auto">
        {/* Logo */}
        <div 
          onClick={() => navigate('/')}
          className="font-headline-md text-headline-md font-bold text-on-surface dark:text-on-surface tracking-tight cursor-pointer select-none"
        >
          VulneraScan
        </div>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex gap-column-gap items-center h-full">
          {navLinks.map((link) => (
            <a
              key={link.label}
              className="h-full px-2 flex items-center text-on-surface-variant hover:text-tertiary transition-colors duration-200 border-b-2 border-transparent hover:border-tertiary relative group"
              href={link.href}
            >
              {link.label}
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-tertiary transition-all duration-200 group-hover:w-full"></span>
            </a>
          ))}
        </div>

        {/* Actions */}
        <div className="hidden sm:flex gap-column-gap items-center">
          {/* Dark Mode Toggle */}
          <button
            onClick={onToggleDarkMode}
            className="text-on-surface-variant hover:text-on-surface p-2 rounded-full hover:bg-surface-container transition-colors cursor-pointer flex items-center justify-center mr-1"
            aria-label="Toggle Theme"
          >
            <span className="material-symbols-outlined text-[20px] select-none">
              {darkMode ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          <button 
            onClick={() => navigate('/signin')}
            className="text-on-surface-variant hover:text-on-surface transition-colors font-label-md text-label-md cursor-pointer hover:underline underline-offset-4"
          >
            Sign In
          </button>
          <button 
            onClick={onGetStartedClick}
            className="bg-secondary-container text-on-secondary-container hover:bg-secondary hover:text-on-secondary transition-all duration-300 px-4 py-2 rounded font-label-md text-label-md cursor-pointer glow-accent transform hover:-translate-y-0.5 active:translate-y-0"
          >
            Get Started
          </button>
        </div>

        {/* Mobile Menu Icon */}
        <button
          onClick={toggleMobileMenu}
          className="md:hidden text-on-surface hover:text-tertiary transition-colors p-2 focus:outline-none cursor-pointer"
          aria-label="Toggle Menu"
        >
          <span className="material-symbols-outlined text-[28px]">
            {mobileMenuOpen ? 'close' : 'menu'}
          </span>
        </button>
      </div>

      {/* Mobile Nav Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-surface-container-high border-b border-outline-variant px-gutter py-6 flex flex-col gap-4 animate-in fade-in slide-in-from-top duration-200">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.label}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 px-4 text-on-surface-variant hover:text-tertiary hover:bg-surface-container rounded-lg transition-colors font-body-md"
                href={link.href}
              >
                {link.label}
              </a>
            ))}
          </div>
          <hr className="border-outline-variant my-2" />
          <div className="flex items-center justify-between px-4">
            {/* Mobile Dark Mode Toggle */}
            <button
              onClick={onToggleDarkMode}
              className="text-on-surface-variant hover:text-on-surface p-2 rounded-full hover:bg-surface-container transition-colors cursor-pointer flex items-center justify-center"
              aria-label="Toggle Theme"
            >
              <span className="material-symbols-outlined text-[20px] select-none">
                {darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            <div className="flex gap-4 items-center">
              <button 
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/signin');
                }}
                className="text-on-surface-variant hover:text-on-surface transition-colors font-label-md text-label-md cursor-pointer"
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onGetStartedClick) onGetStartedClick();
                }}
                className="bg-secondary-container text-on-secondary-container hover:bg-secondary hover:text-on-secondary transition-all px-4 py-2 rounded font-label-md text-label-md cursor-pointer"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default TopNavBar;
