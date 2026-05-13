import React from 'react';
import { ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';

const Header = () => {
  const { cartCount, setIsCartOpen } = useCart();

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-gray-100">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        {/* Logo/Name */}
        <Link to="/" className="flex items-center cursor-pointer">
          <img src="/logo.svg" alt="Unnesseccery Needs" className="h-10 w-auto" />
        </Link>

        {/* Actions */}
        <div className="flex items-center space-x-8">
          <Link to="/admin" className="text-[10px] opacity-0 cursor-default hover:opacity-5 transition-opacity">admin</Link>
          
          <button 
            onClick={() => setIsCartOpen(true)}
            className="group flex items-center space-x-2 transition-colors"
          >
            <div className="relative p-2 group-hover:bg-gray-50 rounded-full transition-colors">
              <ShoppingCart size={20} strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-black text-white text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] hidden sm:block">Cart</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
