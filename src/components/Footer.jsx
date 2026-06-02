import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-surface-container dark:bg-surface-container-low text-secondary dark:text-secondary-fixed font-body-sm text-body-sm w-full py-12 border-t border-outline-variant dark:border-outline-variant mt-auto">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-column-gap px-gutter max-w-7xl mx-auto opacity-80 hover:opacity-100 transition-opacity">
        <div className="col-span-1 md:col-span-2">
          <div className="font-headline-sm text-headline-sm font-bold text-on-surface mb-4">
            VulneraScan
          </div>
          <div className="text-on-surface-variant mb-4">
            © 2024 VulneraScan Security. All rights reserved.
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <a className="text-on-surface-variant dark:text-on-surface-variant hover:text-on-surface dark:hover:text-on-surface transition-colors" href="#">Privacy Policy</a>
          <a className="text-on-surface-variant dark:text-on-surface-variant hover:text-on-surface dark:hover:text-on-surface transition-colors" href="#">Terms of Service</a>
        </div>
        <div className="flex flex-col gap-2">
          <a className="text-on-surface-variant dark:text-on-surface-variant hover:text-on-surface dark:hover:text-on-surface transition-colors" href="#">Security Disclosure</a>
          <a className="text-on-surface-variant dark:text-on-surface-variant hover:text-on-surface dark:hover:text-on-surface transition-colors" href="#">Status</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
