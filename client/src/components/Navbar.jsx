import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import { useTheme } from '../context/ThemeContext';
import {
  LogOut,
  User as UserIcon,
  Menu,
  ShoppingCart,
  Heart,
  Bell,
  Search,
  Store,
  LayoutDashboard,
  ChevronDown,
  ShieldCheck,
  Sun,
  Moon
} from 'lucide-react';
import { getRoleHomePath } from '../utils/formatters';

const Navbar = ({ onToggleSidebar, showMenuButton = true }) => {
  const { user, logout } = useAuth();
  const { cartCount, wishlist, unreadCount } = useShop();
  const { theme, toggleTheme } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <nav className="bg-[#2874f0] dark:bg-slate-900 border-b border-transparent dark:border-slate-800 text-white sticky top-0 z-40 shadow-md transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 sm:gap-5">
        <div className="flex items-center gap-3 shrink-0">
          {user && showMenuButton && onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="md:hidden text-white/90 hover:text-white p-1.5 rounded-sm hover:bg-white/10 transition-colors"
              aria-label="Toggle Menu"
            >
              <Menu size={20} />
            </button>
          )}
          <Link to="/" className="flex flex-col leading-none">
            <span className="text-xl sm:text-2xl font-extrabold italic tracking-tight text-white">
              ShopEZ
            </span>
            <span className="text-[10px] italic text-blue-100 flex items-center gap-0.5 mt-0.5">
              Explore <span className="text-[#ffe500] font-bold">Plus ✦</span>
            </span>
          </Link>
        </div>

        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search for products, brands and more"
            className="w-full bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 text-sm rounded-sm pl-4 pr-11 py-2 shadow-sm focus:outline-none"
          />
          <button
            type="submit"
            className="absolute right-0 top-0 bottom-0 px-3.5 text-[#2874f0] dark:text-blue-400 flex items-center justify-center"
            aria-label="Search"
          >
            <Search size={18} />
          </button>
        </form>

        <div className="flex items-center space-x-2.5 sm:space-x-4 shrink-0">
          {/* Dark / Light Mode Switch */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-sm bg-white/15 hover:bg-white/25 text-white flex items-center gap-1.5 text-xs font-semibold transition-colors"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={15} className="text-[#ffe500]" /> : <Moon size={15} />}
            <span className="hidden lg:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          {user ? (
            <>
              {user.role !== 'customer' && (
                <Link
                  to={getRoleHomePath(user.role)}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-white/15 hover:bg-white/25 text-xs font-bold text-white transition-colors"
                >
                  <LayoutDashboard size={14} />
                  <span className="capitalize">{user.role} Portal</span>
                </Link>
              )}

              <Link to="/orders" className="hidden lg:inline-flex text-sm font-semibold text-white hover:text-blue-100">
                Orders
              </Link>

              <Link to="/wishlist" className="relative p-1.5 text-white hover:text-[#ffe500]" title="Wishlist">
                <Heart size={19} />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1.5 h-4 min-w-[16px] px-1 rounded-full bg-[#ff6161] text-white text-[10px] font-bold flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <Link to="/notifications" className="relative p-1.5 text-white hover:text-[#ffe500]" title="Notifications">
                <Bell size={19} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1.5 h-4 min-w-[16px] px-1 rounded-full bg-[#ffe500] text-slate-900 text-[10px] font-extrabold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>

              <Link to="/cart" className="relative flex items-center gap-1.5 font-bold text-sm text-white hover:text-blue-100">
                <div className="relative">
                  <ShoppingCart size={19} />
                  {cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 h-4 min-w-[16px] px-1 rounded-full bg-[#ff6161] text-white text-[10px] font-bold flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </div>
                <span className="hidden sm:inline">Cart</span>
              </Link>

              <Link to="/profile" className="flex items-center gap-1 text-xs sm:text-sm font-semibold text-white hover:text-blue-100">
                <UserIcon size={16} />
                <span className="hidden sm:inline max-w-[90px] truncate">{user.name.split(' ')[0]}</span>
                <ChevronDown size={14} className="hidden sm:inline opacity-80" />
              </Link>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition-colors"
                title="Logout"
              >
                <LogOut size={14} />
                <span className="hidden md:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="bg-white text-[#2874f0] hover:bg-blue-50 font-bold text-xs sm:text-sm px-4 sm:px-6 py-1.5 rounded-sm shadow-sm transition-colors"
              >
                Login
              </Link>
              <Link
                to="/login?mode=admin"
                className="hidden sm:flex items-center gap-1 text-xs sm:text-sm font-semibold text-white hover:text-[#ffe500]"
              >
                <ShieldCheck size={15} />
                <span>Admin Portal</span>
              </Link>
              <Link
                to="/register"
                className="hidden md:flex items-center gap-1 text-sm font-semibold text-white hover:text-blue-100"
              >
                <Store size={15} />
                <span>Become a Seller</span>
              </Link>
              <Link to="/cart" className="flex items-center gap-1.5 text-sm font-semibold text-white hover:text-blue-100">
                <ShoppingCart size={18} />
                <span className="hidden sm:inline">Cart</span>
              </Link>
            </>
          )}
        </div>
      </div>

      <form onSubmit={handleSearch} className="md:hidden px-4 pb-2.5">
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search for products, brands and more"
            className="w-full bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-500 text-xs rounded-sm pl-3 pr-9 py-2 focus:outline-none"
          />
          <button type="submit" className="absolute right-0 top-0 bottom-0 px-3 text-[#2874f0] flex items-center" aria-label="Search">
            <Search size={16} />
          </button>
        </div>
      </form>
    </nav>
  );
};

export default Navbar;
