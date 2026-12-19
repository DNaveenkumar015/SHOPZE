import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const StoreLayout = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen bg-[#f1f3f6] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar showMenuButton={false} />
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
        {children}
      </main>
      <footer className="bg-[#172337] dark:bg-slate-900 text-slate-300 mt-10 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs">
          <div className="space-y-2">
            <h4 className="text-slate-400 font-bold uppercase tracking-wider">About ShopEZ</h4>
            <p className="text-slate-400 leading-relaxed">
              Centralized E-Commerce &amp; Live Inventory Management System built on MERN.
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="text-slate-400 font-bold uppercase tracking-wider">Customer Care</h4>
            <ul className="space-y-1.5">
              <li><Link to="/shop" className="hover:text-white">Browse Catalog</Link></li>
              <li><Link to="/orders" className="hover:text-white">Track My Orders</Link></li>
              <li><Link to="/wishlist" className="hover:text-white">Saved Wishlist</Link></li>
            </ul>
          </div>
          <div className="space-y-2">
            <h4 className="text-slate-400 font-bold uppercase tracking-wider">Partner Portals</h4>
            <ul className="space-y-1.5">
              <li><Link to="/login?mode=admin" className="hover:text-white">Admin Login</Link></li>
              <li><Link to="/register" className="hover:text-white">Sell on ShopEZ</Link></li>
              <li><Link to="/login?mode=delivery" className="hover:text-white">Delivery Partner Login</Link></li>
            </ul>
          </div>
          <div className="space-y-2">
            <h4 className="text-slate-400 font-bold uppercase tracking-wider">Trust &amp; Security</h4>
            <p className="text-slate-400">
              100% OTP-verified doorstep delivery &amp; real-time stock control.
            </p>
          </div>
        </div>
        <div className="border-t border-slate-700/60 py-4 text-center text-xs text-slate-400">
          © 2026 ShopEZ Marketplace &amp; Inventory Ecosystem
        </div>
      </footer>
    </div>
  );
};

export default StoreLayout;
