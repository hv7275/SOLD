// Bottom navigation for mobile (visible on screens < md)
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, ShoppingBag, User, Search } from 'lucide-react';

export const BottomNav = () => {
  const location = useLocation();
  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/shop', label: 'Shop', icon: Search },
    { to: '/cart', label: 'Cart', icon: ShoppingBag },
    { to: '/profile', label: 'Account', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 flex md:hidden justify-around items-center h-[56px] bg-midnight border-t border-ocean/40 text-white">
      {navItems.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] ${location.pathname === to ? 'text-champagne' : 'text-slate-300'} hover:text-champagne`}
        >
          <Icon className="w-5 h-5" />
          <span className="text-xs mt-0.5">{label}</span>
        </Link>
      ))}
    </nav>
  );
};
