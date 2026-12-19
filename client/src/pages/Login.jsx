import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ShieldCheck, ShoppingBag, Store, Truck, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StoreLayout from '../layouts/StoreLayout';
import { getRoleHomePath } from '../utils/formatters';

const DEMO_ACCOUNTS = [
  { label: 'Customer', mode: 'customer', email: 'customer@shopez.com', password: 'password123', icon: ShoppingBag },
  { label: 'Admin', mode: 'admin', email: 'admin@shopez.com', password: 'password123', icon: ShieldCheck },
  { label: 'Seller', mode: 'admin', email: 'seller@shopez.com', password: 'password123', icon: Store },
  { label: 'Delivery', mode: 'admin', email: 'delivery@shopez.com', password: 'password123', icon: Truck }
];

const Login = () => {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'admin' || searchParams.get('mode') === 'delivery' ? 'admin' : 'customer';

  const [loginMode, setLoginMode] = useState(initialMode);
  const [authAction, setAuthAction] = useState('login'); // 'login' | 'register'
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const modeParam = searchParams.get('mode');
    if (modeParam === 'admin' || modeParam === 'delivery') {
      setLoginMode('admin');
    } else if (modeParam === 'customer') {
      setLoginMode('customer');
    }
  }, [searchParams]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError('Please enter your email and password.');
      return;
    }

    setIsSubmitting(true);

    if (authAction === 'register') {
      if (!formData.name.trim()) {
        setIsSubmitting(false);
        setError('Please enter your full name.');
        return;
      }
      const res = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: loginMode === 'admin' ? 'admin' : 'customer'
      });
      setIsSubmitting(false);
      if (res.success) {
        toast.success(`Account created! Opening ${res.user.role} portal...`);
        navigate(getRoleHomePath(res.user.role));
      } else {
        setError(res.message || 'Account creation failed.');
      }
      return;
    }

    const result = await login(formData.email, formData.password);
    setIsSubmitting(false);

    if (result.success) {
      toast.success(`Welcome back, ${result.user.name}!`);
      navigate(getRoleHomePath(result.user.role));
    } else {
      setError(result.message || 'Invalid email or password.');
    }
  };

  return (
    <StoreLayout>
      <div className="py-6 sm:py-10 flex items-center justify-center">
        <div className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-sm shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-5 border border-slate-200 dark:border-slate-800">
          {/* Left Blue Flipkart Panel */}
          <div className="md:col-span-2 bg-[#2874f0] dark:bg-blue-900 text-white p-8 flex flex-col justify-between min-h-[250px] md:min-h-[480px]">
            <div className="space-y-4">
              <span className="inline-block px-2.5 py-1 rounded-sm bg-white/15 text-[11px] font-bold uppercase tracking-wider">
                {loginMode === 'customer' ? 'Customer Portal' : 'Admin & Partner Portal'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold leading-snug">
                {authAction === 'register'
                  ? `Create ${loginMode === 'admin' ? 'Admin' : 'Customer'} Login`
                  : loginMode === 'customer'
                  ? 'Customer Login'
                  : 'Admin & Partner Login'}
              </h1>
              <p className="text-sm text-blue-100 leading-relaxed">
                {loginMode === 'customer'
                  ? 'Sign in to access your Orders, Wishlist, Saved Addresses and Checkout.'
                  : 'Enter your Admin, Seller, or Delivery credentials to open the management portal immediately.'}
              </p>
            </div>

            <div className="pt-8 hidden md:block">
              <div className="p-4 rounded-sm bg-white/10 border border-white/15 space-y-2 text-xs text-blue-50">
                <div className="font-bold text-[#ffe500]">Auto-Redirect to Portal</div>
                <p>Entering Admin credentials opens the Admin Command Center; Customer credentials open the Storefront.</p>
              </div>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="md:col-span-3 p-6 sm:p-10 flex flex-col justify-between bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
            <div className="space-y-5">
              {/* Role Mode Switcher Tabs */}
              <div className="grid grid-cols-2 border border-slate-200 dark:border-slate-700 rounded-sm overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMode('customer');
                    setError('');
                  }}
                  className={`py-2.5 text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-1.5 transition-colors ${
                    loginMode === 'customer'
                      ? 'bg-[#2874f0] text-white'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <ShoppingBag size={14} />
                  <span>Customer</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginMode('admin');
                    setError('');
                  }}
                  className={`py-2.5 text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-1.5 transition-colors ${
                    loginMode === 'admin'
                      ? 'bg-[#2874f0] text-white'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <ShieldCheck size={14} />
                  <span>Admin / Partner</span>
                </button>
              </div>

              {error && (
                <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs px-4 py-2.5 rounded-sm font-medium">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {authAction === 'register' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder={loginMode === 'admin' ? 'Admin Name' : 'Customer Name'}
                      className="w-full border-b-2 border-slate-200 dark:border-slate-700 bg-transparent focus:border-[#2874f0] py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none"
                      required
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Enter Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder={loginMode === 'customer' ? 'customer@shopez.com' : 'admin@shopez.com'}
                    className="w-full border-b-2 border-slate-200 dark:border-slate-700 bg-transparent focus:border-[#2874f0] py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Enter Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full border-b-2 border-slate-200 dark:border-slate-700 bg-transparent focus:border-[#2874f0] py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-sm bg-[#fb641b] hover:bg-[#e85a16] text-white font-bold text-sm shadow-sm transition-colors disabled:opacity-60"
                >
                  {isSubmitting
                    ? 'Please wait...'
                    : authAction === 'register'
                    ? `Create ${loginMode === 'admin' ? 'Admin' : 'Customer'} Account & Open Portal`
                    : `Sign In & Open ${loginMode === 'admin' ? 'Portal' : 'Storefront'}`}
                </button>
              </form>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthAction(authAction === 'login' ? 'register' : 'login');
                    setError('');
                  }}
                  className="inline-flex items-center gap-1 font-bold text-[#2874f0] dark:text-blue-400 hover:underline"
                >
                  <UserPlus size={13} />
                  <span>
                    {authAction === 'login'
                      ? `Create new ${loginMode === 'admin' ? 'Admin' : 'Customer'} login`
                      : 'Back to existing account login'}
                  </span>
                </button>
                <Link to="/register" className="text-slate-500 hover:text-[#2874f0]">
                  Seller / Delivery Signup →
                </Link>
              </div>

              {/* Quick Demo Autofill */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Quick Demo Credentials (One-Click Fill)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {DEMO_ACCOUNTS.map((acc) => {
                    const Icon = acc.icon;
                    return (
                      <button
                        key={acc.label}
                        type="button"
                        onClick={() => {
                          setAuthAction('login');
                          setLoginMode(acc.mode);
                          setFormData({ name: '', email: acc.email, password: acc.password });
                          setError('');
                        }}
                        className="flex flex-col items-start p-2 rounded-sm border border-slate-200 dark:border-slate-700 hover:border-[#2874f0] text-left transition-colors"
                      >
                        <div className="flex items-center gap-1 text-xs font-bold text-[#2874f0] dark:text-blue-400">
                          <Icon size={12} />
                          <span>{acc.label}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 truncate w-full mt-0.5">
                          {acc.email}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </StoreLayout>
  );
};

export default Login;
