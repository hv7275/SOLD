import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Search, Menu, X, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { totalItemCount, setIsCartOpen } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchTerm('');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {/* Top Announcement Bar */}
      <div className="bg-slate-900 text-slate-100 text-xs py-2 px-4 text-center font-medium">
        ⚡ FLAT ₹100 OFF on orders above ₹999 with code <span className="text-amber-300 font-bold">FIRST100</span> | Free shipping over ₹799
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
            <img
              src="/logo-round.png"
              alt="SOLDOUT - The Ultimate E-Commerce"
              className="w-10 h-10 object-contain drop-shadow-sm group-hover:scale-105 transition"
            />
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-wider text-slate-900 leading-none">
                SOLD<span className="text-amber-600">OUT</span>
              </span>
              <span className="text-[9px] uppercase tracking-widest text-slate-400 font-bold">
                Exclusively Yours
              </span>
            </div>
            <span className="hidden sm:inline-block ml-1 text-[10px] uppercase font-bold bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-full">
              ₹299–₹1,499
            </span>
          </Link>

          {/* Nav Links (Desktop) */}
          <nav className="hidden md:flex items-center space-x-6 text-sm font-semibold text-slate-700">
            <Link to="/shop" className="hover:text-sky-600 transition">All Clothing</Link>
            <Link to="/shop?category=t-shirts" className="hover:text-sky-600 transition">T-Shirts</Link>
            <Link to="/shop?category=shirts" className="hover:text-sky-600 transition">Shirts</Link>
            <Link to="/shop?category=hoodies" className="hover:text-sky-600 transition">Hoodies</Link>
            <Link to="/shop?category=trousers" className="hover:text-sky-600 transition">Chinos & Bottoms</Link>
          </nav>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden sm:flex items-center flex-1 max-w-xs relative">
            <input
              type="text"
              placeholder="Search t-shirts, shirts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs bg-slate-100 border border-slate-200 rounded-full pl-9 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3" />
          </form>

          {/* User & Cart Actions */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <div 
                className="relative"
                onMouseEnter={() => setUserMenuOpen(true)}
                onMouseLeave={() => setUserMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-1.5 py-2 text-sm font-bold text-slate-800 hover:text-rose-600 transition focus:outline-none"
                >
                  <User className="w-5 h-5 text-sky-600" />
                  <span className="hidden sm:inline">{user?.first_name || 'My Account'}</span>
                </button>

                {/* Dropdown Menu with hover bridge and click persistence */}
                {userMenuOpen && (
                  <div 
                    className="absolute right-0 top-full pt-1 w-52 z-50 animate-in fade-in slide-in-from-top-1 duration-150"
                  >
                    <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xl py-2 divide-y divide-slate-100">
                      <div className="px-4 py-2">
                        <p className="text-xs font-bold text-slate-900 truncate">{user?.first_name} {user?.last_name}</p>
                        <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                      </div>

                      <div className="py-1">
                        <Link 
                          to="/profile" 
                          onClick={() => setUserMenuOpen(false)}
                          className="block px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-sky-600 transition"
                        >
                          Profile & Addresses
                        </Link>
                        <Link 
                          to="/profile#orders" 
                          onClick={() => setUserMenuOpen(false)}
                          className="block px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-sky-600 transition"
                        >
                          My Orders
                        </Link>
                        {(user?.is_staff || user?.role === 'STAFF' || user?.role === 'DELIVERY' || user?.role === 'ADMIN') && (
                          <Link 
                            to="/delivery-portal" 
                            onClick={() => setUserMenuOpen(false)}
                            className="block px-4 py-2 text-xs text-sky-700 hover:bg-sky-50 font-bold"
                          >
                            🚚 Delivery & Staff Hub
                          </Link>
                        )}
                        {(user?.is_staff || user?.role === 'ADMIN' || user?.is_superuser) && (
                          <Link 
                            to="/admin-financials" 
                            onClick={() => setUserMenuOpen(false)}
                            className="block px-4 py-2 text-xs text-emerald-700 hover:bg-emerald-50 font-bold"
                          >
                            📊 Financial & Cost Charts
                          </Link>
                        )}
                        {(user?.is_staff || user?.is_superuser) && (
                          <a 
                            href="http://localhost:8000/admin/" 
                            target="_blank" 
                            rel="noreferrer" 
                            className="block px-4 py-2 text-xs text-amber-700 hover:bg-amber-50 font-semibold"
                          >
                            Store Admin Portal ↗
                          </a>
                        )}
                      </div>

                      <div className="pt-1">
                        <button 
                          onClick={() => { setUserMenuOpen(false); logout(); }} 
                          className="w-full text-left px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                        >
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="text-xs font-semibold text-slate-700 hover:text-sky-600">
                Sign In
              </Link>
            )}

            {/* Cart Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-slate-700 hover:text-sky-600"
              aria-label="View Cart"
            >
              <ShoppingBag className="w-6 h-6" />
              {totalItemCount > 0 && (
                <span className="absolute top-0 right-0 bg-sky-600 text-white text-[11px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {totalItemCount}
                </span>
              )}
            </button>

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-700"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-slate-100 space-y-3">
            <form onSubmit={handleSearch} className="flex items-center relative mb-3">
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-sm bg-slate-100 rounded-lg pl-9 pr-4 py-2"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3" />
            </form>
            <Link to="/shop" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-semibold text-slate-700 py-1">All Products</Link>
            <Link to="/shop?category=t-shirts" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-semibold text-slate-700 py-1">T-Shirts (Under ₹499)</Link>
            <Link to="/shop?category=shirts" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-semibold text-slate-700 py-1">Shirts</Link>
            <Link to="/shop?category=hoodies" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-semibold text-slate-700 py-1">Hoodies</Link>
            <Link to="/shop?category=trousers" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-semibold text-slate-700 py-1">Chinos & Trousers</Link>
            <Link to="/track" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-semibold text-sky-600 py-1">Track Order</Link>
          </div>
        )}
      </div>
    </header>
  );
};

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <img
              src="/logo-round.png"
              alt="Soldout Logo"
              className="w-10 h-10 object-contain drop-shadow"
            />
            <div>
              <h3 className="text-xl font-black text-white tracking-tight leading-none">SOLD<span className="text-amber-500">OUT</span></h3>
              <p className="text-[9px] uppercase tracking-widest text-slate-400 font-bold mt-0.5">The Ultimate E-Commerce</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-400 leading-relaxed">
            Honest, premium everyday apparel priced transparently between ₹299 and ₹1,499. No middlemen markup.
          </p>
          <div className="mt-4 text-xs text-slate-400">
            📍 Bengaluru, Karnataka, India<br />
            📧 support@soldout.in
          </div>
        </div>
        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Shop Collections</h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/shop?category=t-shirts" className="hover:text-white transition">Supima & Oversized Tees</Link></li>
            <li><Link to="/shop?category=shirts" className="hover:text-white transition">Linen & Oxford Shirts</Link></li>
            <li><Link to="/shop?category=hoodies" className="hover:text-white transition">Brushed Fleece Hoodies</Link></li>
            <li><Link to="/shop?category=trousers" className="hover:text-white transition">4-Way Stretch Chinos</Link></li>
            <li><Link to="/shop?category=jeans" className="hover:text-white transition">Washed Denim Jeans</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Customer Care</h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/track" className="hover:text-white transition">Track Your Order</Link></li>
            <li><Link to="/profile" className="hover:text-white transition">My Account & History</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Value Guarantee</h4>
          <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/60 text-xs space-y-2">
            <p className="font-semibold text-white">💰 100% Value Guarantee</p>
            <p className="text-slate-400">Target price cap at ₹1,499 with cotton & linen textiles tested for 50+ wash durability.</p>
            <p className="text-emerald-400 font-medium">⚡ Free Shipping on orders over ₹799</p>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 mt-8 pt-6 border-t border-slate-800 text-center text-xs text-slate-500">
        © 2026 Soldout Apparel. All rights reserved.
      </div>
    </footer>
  );
};
