import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  ShoppingBag,
  Package,
  Boxes,
  ClipboardList,
  Wallet,
  Users,
  Tags,
  Settings,
  Truck,
  Heart,
  Bell,
  Store
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  const roleMenus = {
    customer: [
      { name: 'Storefront Home', path: '/', icon: Store },
      { name: 'Browse Catalog', path: '/shop', icon: ShoppingBag },
      { name: 'My Orders', path: '/orders', icon: ClipboardList },
      { name: 'Wishlist', path: '/wishlist', icon: Heart },
      { name: 'Notifications', path: '/notifications', icon: Bell },
      { name: 'My Account', path: '/profile', icon: User }
    ],
    seller: [
      { name: 'Seller Dashboard', path: '/seller/dashboard', icon: LayoutDashboard },
      { name: 'My Products', path: '/seller/products', icon: Package },
      { name: 'Inventory & Logs', path: '/seller/inventory', icon: Boxes },
      { name: 'Orders & Returns', path: '/seller/orders', icon: ClipboardList },
      { name: 'Earnings & Payouts', path: '/seller/payouts', icon: Wallet },
      { name: 'Notifications', path: '/notifications', icon: Bell },
      { name: 'Storefront', path: '/shop', icon: Store },
      { name: 'My Account', path: '/profile', icon: User }
    ],
    admin: [
      { name: 'Admin Overview', path: '/admin/dashboard', icon: LayoutDashboard },
      { name: 'Users & Sellers', path: '/admin/users', icon: Users },
      { name: 'Catalog & Categories', path: '/admin/catalog', icon: Tags },
      { name: 'Global Inventory', path: '/admin/inventory', icon: Boxes },
      { name: 'All Orders', path: '/admin/orders', icon: ClipboardList },
      { name: 'Finance & Settings', path: '/admin/finance', icon: Settings },
      { name: 'Notifications', path: '/notifications', icon: Bell },
      { name: 'My Account', path: '/profile', icon: User }
    ],
    delivery: [
      { name: 'Assigned Deliveries', path: '/delivery/dashboard', icon: Truck },
      { name: 'Notifications', path: '/notifications', icon: Bell },
      { name: 'My Account', path: '/profile', icon: User }
    ]
  };

  const links = roleMenus[user?.role] || roleMenus.customer;

  return (
    <aside
      className={`fixed md:sticky top-[56px] left-0 h-[calc(100vh-56px)] w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform duration-300 z-30 md:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="p-4 flex flex-col h-full justify-between overflow-y-auto">
        <div>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest px-3 block mb-2.5">
            {user?.role || 'Menu'} Portal
          </span>
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.path === '/'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3 py-2.5 rounded-sm text-sm font-semibold transition-all duration-150 ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-950/60 text-[#2874f0] dark:text-blue-400 border-l-4 border-[#2874f0]'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                    }`
                  }
                >
                  <Icon size={17} />
                  <span>{link.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {user && (
          <div className="border-t border-slate-200 dark:border-slate-800 pt-3 px-2 space-y-0.5">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{user.name}</p>
            <p className="text-xs text-slate-500 truncate">{user.email}</p>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
