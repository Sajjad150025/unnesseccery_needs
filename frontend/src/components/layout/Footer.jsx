import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-100 py-16">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center text-center">
          <img src="/logo.svg" alt="Unnesseccery Needs" className="h-10 w-auto mb-8 grayscale brightness-0" />
          
          <p className="text-gray-400 mb-12 text-[10px] uppercase tracking-[0.2em] max-w-xs mx-auto leading-relaxed">
            Curated baby toys and essentials designed with love and simplicity.
          </p>

          <p className="text-[10px] text-gray-300 uppercase tracking-widest">
            © 2026 Unnesseccery Needs. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
