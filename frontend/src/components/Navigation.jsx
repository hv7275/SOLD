import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, User, Search, Menu, X, ArrowRight, Home, Compass } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { totalItemCount, setIsCartOpen } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchTerm('');
      setMobileMenuOpen(false);
    }
  };

  const navLinks = [
    { label: 'All Clothing', path: '/shop' },
    { label: 'T-Shirts', path: '/shop?category=t-shirts' },
    { label: 'Linen Shirts', path: '/shop?category=shirts' },
    { label: 'Hoodies', path: '/shop?category=hoodies' },
    { label: 'Chinos & Bottoms', path: '/shop?category=trousers' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-midnight/95 backdrop-blur-md border-b border-ocean/40 text-white w-full">
        {/* Top Announcement Bar */}
        <div className="bg-[#0b121e] text-slate-300 text-[11px] sm:text-xs py-2 px-3 sm:px-4 text-center font-medium border-b border-ocean/20 truncate">
          ⚡ FLAT ₹100 OFF above ₹999 with code <span className="text-champagne font-bold">FIRST100</span> | Free shipping over ₹799
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            
            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-200 hover:text-champagne -ml-2"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
              <img
                src="/logo-round.png"
                alt="SOLDOUT - Men's Apparel"
                className="w-8 h-8 sm:w-10 sm:h-10 object-contain drop-shadow-md group-hover:scale-105 transition"
              />
              <div className="flex flex-col">
                <span className="text-lg sm:text-xl font-black tracking-widest text-white leading-none font-sans">
                  SOLD<span className="text-champagne">OUT</span>
                </span>
                <span className="text-[8px] sm:text-[9px] uppercase tracking-widest text-champagne/80 font-bold font-serif italic">
                  Exclusively Yours
                </span>
              </div>
              <span className="hidden xl:inline-block ml-1 text-[10px] uppercase font-bold bg-ocean/40 text-electric border border-ocean px-2 py-0.5 rounded-full">
                ₹299–₹1,499
              </span>
            </Link>

            {/* Nav Links (Desktop) */}
            <nav className="hidden md:flex items-center space-x-5 lg:space-x-6 text-xs lg:text-sm font-semibold text-slate-300">
              {navLinks.map((link) => (
                <Link 
                  key={link.path} 
                  to={link.path} 
                  className="hover:text-champagne transition whitespace-nowrap"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Search Bar (Desktop) */}
            <form onSubmit={handleSearch} className="hidden lg:flex items-center flex-1 max-w-xs relative ml-4">
              <input
                type="text"
                placeholder="Search t-shirts, shirts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs bg-midnight-surface text-white placeholder-slate-400 border border-ocean/40 rounded-full pl-9 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-champagne focus:border-transparent transition"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3" />
            </form>

            {/* User & Cart Actions */}
            <div className="flex items-center space-x-1 sm:space-x-3">
              {isAuthenticated ? (
                <div 
                  className="relative hidden sm:block"
                  onMouseEnter={() => setUserMenuOpen(true)}
                  onMouseLeave={() => setUserMenuOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="min-h-[44px] px-2 flex items-center gap-1.5 text-xs font-bold text-white hover:text-champagne transition focus:outline-none"
                  >
                    <User className="w-5 h-5 text-champagne" />
                    <span className="hidden md:inline truncate max-w-[100px]">{user?.first_name || 'My Account'}</span>
                  </button>

                  {/* Dropdown Menu */}
                  {userMenuOpen && (
                    <div className="absolute right-0 top-full pt-1 w-52 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                      <div className="bg-midnight-surface border border-ocean/50 rounded-2xl shadow-2xl py-2 divide-y divide-ocean/30 text-white">
                        <div className="px-4 py-2">
                          <p className="text-xs font-bold text-white truncate">{user?.first_name} {user?.last_name}</p>
                          <p className="text-[11px] text-muted-slate truncate">{user?.email}</p>
                        </div>

                        <div className="py-1">
                          <Link 
                            to="/profile" 
                            onClick={() => setUserMenuOpen(false)}
                            className="block px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-ocean/30 hover:text-champagne transition"
                          >
                            Profile & Addresses
                          </Link>
                          <Link 
                            to="/profile#orders" 
                            onClick={() => setUserMenuOpen(false)}
                            className="block px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-ocean/30 hover:text-champagne transition"
                          >
                            My Orders
                          </Link>
                          {(user?.is_staff || user?.role === 'STAFF' || user?.role === 'DELIVERY' || user?.role === 'ADMIN') && (
                            <Link 
                              to="/delivery-portal" 
                              onClick={() => setUserMenuOpen(false)}
                              className="block px-4 py-2.5 text-xs text-electric hover:bg-ocean/40 font-bold"
                            >
                              🚚 Delivery & Staff Hub
                            </Link>
                          )}
                          {(user?.is_staff || user?.role === 'ADMIN' || user?.is_superuser) && (
                            <Link 
                              to="/admin-financials" 
                              onClick={() => setUserMenuOpen(false)}
                              className="block px-4 py-2.5 text-xs text-champagne hover:bg-ocean/40 font-bold"
                            >
                              📊 Financial & Cost Charts
                            </Link>
                          )}
                        </div>

                        <div className="pt-1">
                          <button 
                            onClick={() => { setUserMenuOpen(false); logout(); }} 
                            className="w-full text-left px-4 py-2.5 text-xs font-semibold text-rose-400 hover:bg-rose-950/40 transition"
                          >
                            Sign Out
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link 
                  to="/login" 
                  className="hidden sm:inline-flex min-h-[44px] items-center px-3 text-xs font-bold text-white hover:text-champagne transition"
                >
                  Sign In
                </Link>
              )}

              {/* Cart Trigger */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative min-h-[44px] min-w-[44px] flex items-center justify-center p-2 text-white hover:text-champagne transition"
                aria-label="View Cart"
              >
                <ShoppingBag className="w-6 h-6" />
                {totalItemCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 bg-champagne text-midnight text-[11px] font-black rounded-full w-5 h-5 flex items-center justify-center shadow-md">
                    {totalItemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Slide-Out Sheet / Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 top-[90px] z-50 md:hidden flex">
            {/* Backdrop */}
            <div 
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Menu Container */}
            <div className="relative w-full max-w-xs bg-midnight border-r border-ocean/40 h-full p-5 space-y-4 overflow-y-auto">
              {/* Mobile Search */}
              <form onSubmit={handleSearch} className="flex items-center relative">
                <input
                  type="text"
                  placeholder="Search menswear..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full min-h-[44px] text-xs bg-midnight-surface text-white placeholder-slate-400 rounded-xl pl-9 pr-4 py-2 border border-ocean/50 focus:outline-none focus:ring-2 focus:ring-champagne"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3" />
              </form>

              {/* Mobile Navigation Links */}
              <div className="space-y-1 pt-2">
                <p className="text-[10px] uppercase font-bold tracking-widest text-muted-slate px-3 pb-1">Categories</p>
                {navLinks.map((link) => (
                  <Link 
                    key={link.path}
                    to={link.path} 
                    onClick={() => setMobileMenuOpen(false)} 
                    className="flex items-center justify-between min-h-[44px] px-3 text-sm font-semibold text-slate-200 rounded-xl hover:bg-ocean/30 hover:text-champagne transition"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-4 h-4 text-slate-500" />
                  </Link>
                ))}
              </div>

              {/* Mobile Account / Staff Links */}
              <div className="pt-3 border-t border-ocean/30 space-y-1">
                <p className="text-[10px] uppercase font-bold tracking-widest text-muted-slate px-3 pb-1">Account & Support</p>
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/profile"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center min-h-[44px] px-3 text-xs font-semibold text-slate-200 rounded-xl hover:bg-ocean/30 hover:text-champagne transition"
                    >
                      My Profile & Orders
                    </Link>
                    {(user?.is_staff || user?.role === 'STAFF' || user?.role === 'DELIVERY' || user?.role === 'ADMIN') && (
                      <Link
                        to="/delivery-portal"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center min-h-[44px] px-3 text-xs font-semibold text-electric rounded-xl hover:bg-ocean/30 transition"
                      >
                        🚚 Delivery Portal
                      </Link>
                    )}
                    <button
                      onClick={() => { setMobileMenuOpen(false); logout(); }}
                      className="w-full text-left min-h-[44px] px-3 text-xs font-semibold text-rose-400 rounded-xl hover:bg-rose-950/30 transition"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn-primary-white w-full min-h-[44px] text-xs font-bold"
                  >
                    Sign In / Register
                  </Link>
                )}
                <Link
                  to="/track"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center min-h-[44px] px-3 text-xs font-semibold text-electric rounded-xl hover:bg-ocean/30 transition"
                >
                  Track Order Status
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation Bar (md:hidden) for Seamless Thumb Access */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-midnight/95 backdrop-blur-md border-t border-ocean/40 md:hidden safe-bottom">
        <div className="grid grid-cols-4 h-16">
          <Link
            to="/"
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-bold transition ${
              location.pathname === '/' ? 'text-champagne' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>Home</span>
          </Link>

          <Link
            to="/shop"
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-bold transition ${
              location.pathname.startsWith('/shop') ? 'text-champagne' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Compass className="w-5 h-5" />
            <span>Shop</span>
          </Link>

          <button
            onClick={() => setIsCartOpen(true)}
            className="relative flex flex-col items-center justify-center gap-1 text-[10px] font-bold text-slate-400 hover:text-slate-200 transition"
            aria-label="Open Shopping Bag"
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5" />
              {totalItemCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-champagne text-midnight text-[9px] font-black rounded-full w-4 h-4 flex items-center justify-center">
                  {totalItemCount}
                </span>
              )}
            </div>
            <span>Bag</span>
          </button>

          <Link
            to={isAuthenticated ? '/profile' : '/login'}
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-bold transition ${
              location.pathname.startsWith('/profile') || location.pathname.startsWith('/login') ? 'text-champagne' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <User className="w-5 h-5" />
            <span>{isAuthenticated ? 'Profile' : 'Sign In'}</span>
          </Link>
        </div>
      </nav>
    </>
  );
};

export const Footer = () => {
  return (
    <footer className="bg-[#0b121e] text-slate-300 pt-12 pb-24 md:pb-10 border-t border-ocean/40 w-full overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        <div className="sm:col-span-2 md:col-span-1">
          <div className="flex items-center gap-3 mb-3">
            <img
              src="/logo-round.png"
              alt="Soldout Logo"
              className="w-10 h-10 object-contain drop-shadow"
            />
            <div>
              <h3 className="text-xl font-black text-white tracking-widest leading-none font-sans">
                SOLD<span className="text-champagne">OUT</span>
              </h3>
              <p className="text-[9px] uppercase tracking-widest text-champagne/80 font-bold font-serif italic mt-0.5">
                Exclusively Yours
              </p>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted-slate leading-relaxed">
            Honest, premium everyday apparel priced transparently between ₹299 and ₹1,499. No middlemen markups.
          </p>
          <div className="mt-4 text-xs text-muted-slate">
            📍 Bengaluru, Karnataka, India<br />
            📧 support@soldout.in
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">Shop Collections</h4>
          <ul className="space-y-2.5 text-xs">
            <li><Link to="/shop?category=t-shirts" className="text-muted-slate hover:text-champagne transition block py-0.5">Supima & Oversized Tees</Link></li>
            <li><Link to="/shop?category=shirts" className="text-muted-slate hover:text-champagne transition block py-0.5">Linen & Oxford Shirts</Link></li>
            <li><Link to="/shop?category=hoodies" className="text-muted-slate hover:text-champagne transition block py-0.5">Brushed Fleece Hoodies</Link></li>
            <li><Link to="/shop?category=trousers" className="text-muted-slate hover:text-champagne transition block py-0.5">4-Way Stretch Chinos</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">Customer Care</h4>
          <ul className="space-y-2.5 text-xs">
            <li><Link to="/track" className="text-muted-slate hover:text-champagne transition block py-0.5">Track Your Order</Link></li>
            <li><Link to="/profile" className="text-muted-slate hover:text-champagne transition block py-0.5">My Account & History</Link></li>
            <li><Link to="/delivery-portal" className="text-muted-slate hover:text-electric transition block py-0.5">Staff & Delivery Portal</Link></li>
          </ul>
        </div>

        <div className="sm:col-span-2 md:col-span-1">
          <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4">Value Guarantee</h4>
          <div className="bg-midnight-surface p-4 rounded-2xl border border-ocean/40 text-xs space-y-2">
            <p className="font-semibold text-white">💰 100% Value Guarantee</p>
            <p className="text-muted-slate">Target price cap at ₹1,499 with cotton & linen textiles tested for 50+ wash durability.</p>
            <p className="text-champagne font-medium">⚡ Free Shipping on orders over ₹799</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-10 pt-6 border-t border-ocean/30 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-slate gap-2">
        <p>© 2026 Soldout Apparel. All rights reserved.</p>
        <p className="text-[11px] font-serif italic text-champagne">Premium Essentials, Honest Pricing.</p>
      </div>
    </footer>
  );
};
