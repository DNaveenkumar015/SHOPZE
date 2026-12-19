import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import StoreLayout from '../layouts/StoreLayout';
import { getRoleHomePath } from '../utils/formatters';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'customer',
    storeName: '',
    vehicleType: 'Bike',
    zone: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, password, confirmPassword, role } = formData;

    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all required fields.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (role === 'seller' && !formData.storeName.trim()) {
      setError('Store name is required for seller accounts.');
      return;
    }

    setIsSubmitting(true);
    const result = await register({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      role: formData.role,
      storeName: formData.storeName,
      vehicleType: formData.vehicleType,
      zone: formData.zone
    });
    setIsSubmitting(false);

    if (result.success) {
      toast.success('Account created successfully!');
      navigate(getRoleHomePath(result.user.role));
    } else {
      setError(result.message || 'Registration failed.');
    }
  };

  return (
    <StoreLayout>
      <div className="py-6 sm:py-10 flex items-center justify-center">
        <div className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-sm shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-5 border border-slate-200 dark:border-slate-800">
          <div className="md:col-span-2 bg-[#2874f0] dark:bg-blue-900 text-white p-8 flex flex-col justify-between">
            <div className="space-y-4">
              <h1 className="text-2xl sm:text-3xl font-bold leading-snug">
                Create your ShopEZ account
              </h1>
              <p className="text-sm text-blue-100 leading-relaxed">
                Register as a Customer, Admin, Seller, or Delivery Partner and jump straight into your workspace.
              </p>
            </div>
            <div className="pt-8 hidden md:block text-xs text-blue-100 space-y-1.5">
              <div className="font-bold text-[#ffe500]">Why ShopEZ?</div>
              <p>✓ Real-time stock &amp; instant order tracking</p>
              <p>✓ Role-based Admin &amp; Seller portals</p>
            </div>
          </div>

          <div className="md:col-span-3 p-6 sm:p-8 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs px-4 py-2.5 rounded-sm">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Account Role</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full border border-slate-300 dark:border-slate-700 rounded-sm px-3 py-2 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 focus:outline-none focus:border-[#2874f0]"
                >
                  <option value="customer">Customer (Shop &amp; Track Orders)</option>
                  <option value="admin">Admin (Platform Command Center)</option>
                  <option value="seller">Seller (Manage Products &amp; Inventory)</option>
                  <option value="delivery">Delivery Partner (Deliveries &amp; Returns)</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Full Name *</label>
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Ananya Gupta"
                    className="w-full border-b-2 border-slate-200 dark:border-slate-700 bg-transparent focus:border-[#2874f0] py-1.5 text-sm focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Phone</label>
                  <input
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 9876543210"
                    className="w-full border-b-2 border-slate-200 dark:border-slate-700 bg-transparent focus:border-[#2874f0] py-1.5 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full border-b-2 border-slate-200 dark:border-slate-700 bg-transparent focus:border-[#2874f0] py-1.5 text-sm focus:outline-none"
                  required
                />
              </div>

              {formData.role === 'seller' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Store Name *</label>
                  <input
                    name="storeName"
                    value={formData.storeName}
                    onChange={handleChange}
                    placeholder="TechHub Electronics"
                    className="w-full border-b-2 border-slate-200 dark:border-slate-700 bg-transparent focus:border-[#2874f0] py-1.5 text-sm focus:outline-none"
                    required
                  />
                </div>
              )}

              {formData.role === 'delivery' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Vehicle Type</label>
                    <input
                      name="vehicleType"
                      value={formData.vehicleType}
                      onChange={handleChange}
                      className="w-full border-b-2 border-slate-200 dark:border-slate-700 bg-transparent focus:border-[#2874f0] py-1.5 text-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Delivery Zone</label>
                    <input
                      name="zone"
                      value={formData.zone}
                      onChange={handleChange}
                      placeholder="Bengaluru Central"
                      className="w-full border-b-2 border-slate-200 dark:border-slate-700 bg-transparent focus:border-[#2874f0] py-1.5 text-sm focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Password *</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min 6 characters"
                    className="w-full border-b-2 border-slate-200 dark:border-slate-700 bg-transparent focus:border-[#2874f0] py-1.5 text-sm focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Confirm Password *</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Repeat password"
                    className="w-full border-b-2 border-slate-200 dark:border-slate-700 bg-transparent focus:border-[#2874f0] py-1.5 text-sm focus:outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-sm bg-[#fb641b] hover:bg-[#e85a16] text-white font-bold text-sm shadow-sm transition-colors disabled:opacity-60"
              >
                {isSubmitting ? 'Creating Account...' : 'Create Account & Open Portal'}
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 text-center">
              <Link to="/login" className="text-xs sm:text-sm font-bold text-[#2874f0] dark:text-blue-400 hover:underline">
                Existing User? Log in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </StoreLayout>
  );
};

export default Register;
