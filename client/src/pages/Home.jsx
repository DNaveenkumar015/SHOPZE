import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  Shirt,
  Home as HomeIcon,
  Dumbbell,
  Briefcase,
  Sparkles,
  Tag,
  ShieldCheck,
  Truck,
  BarChart3
} from 'lucide-react';
import api from '../services/api';
import StoreLayout from '../layouts/StoreLayout';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';

const CATEGORY_ICONS = {
  electronics: Cpu,
  fashion: Shirt,
  'home-living': HomeIcon,
  'fitness-sports': Dumbbell,
  accessories: Briefcase
};

const Home = () => {
  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHome = async () => {
      try {
        const [banRes, catRes, featRes, allRes] = await Promise.all([
          api.get('/admin/banners/public'),
          api.get('/categories'),
          api.get('/products?featured=true&limit=4'),
          api.get('/products?limit=8&sort=popular')
        ]);
        setBanners(banRes.data.data || []);
        setCategories(catRes.data.data || []);
        setFeatured(featRes.data.data || []);
        setAllProducts(allRes.data.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHome();
  }, []);

  const heroBanner = banners.find((b) => b.position === 'hero') || banners[0];
  const promoBanner = banners.find((b) => b.position === 'promo');

  return (
    <StoreLayout>
      {loading ? (
        <div className="py-24 flex justify-center">
          <Loader size="lg" />
        </div>
      ) : (
        <div className="space-y-4 sm:space-y-5">
          {categories.length > 0 && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-sm px-4 py-3.5 overflow-x-auto">
              <div className="flex items-center justify-between gap-6 min-w-max sm:min-w-0">
                <Link to="/shop" className="flex flex-col items-center gap-1.5 group min-w-[78px]">
                  <div className="h-12 w-12 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#2874f0] dark:text-blue-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Sparkles size={22} />
                  </div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-[#2874f0]">
                    Top Offers
                  </span>
                </Link>

                {categories.map((cat) => {
                  const Icon = CATEGORY_ICONS[cat.slug] || Tag;
                  return (
                    <Link
                      key={cat._id}
                      to={`/shop?category=${cat._id}`}
                      className="flex flex-col items-center gap-1.5 group min-w-[84px]"
                    >
                      <div className="h-12 w-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:bg-blue-50 dark:group-hover:bg-blue-950/60 group-hover:text-[#2874f0] flex items-center justify-center group-hover:scale-105 transition-all">
                        <Icon size={22} />
                      </div>
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 group-hover:text-[#2874f0] text-center">
                        {cat.name}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          <section className="relative rounded-sm overflow-hidden bg-gradient-to-r from-[#2874f0] via-[#1c5ed6] to-[#1346a8] dark:from-blue-900 dark:via-slate-900 dark:to-indigo-950 text-white shadow-sm">
            {heroBanner?.image && (
              <img src={heroBanner.image} alt={heroBanner.title} className="absolute inset-0 w-full h-full object-cover opacity-20" />
            )}
            <div className="relative z-10 px-6 sm:px-12 py-10 sm:py-14 max-w-3xl space-y-4">
              <span className="inline-block px-2.5 py-1 rounded-sm bg-[#ffe500] text-slate-900 text-[11px] font-extrabold uppercase tracking-wider">
                Big Savings • Live Inventory
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                {heroBanner?.title || 'Next-Gen Tech, Fashion & Everyday Essentials'}
              </h1>
              <p className="text-blue-100 text-xs sm:text-sm max-w-xl leading-relaxed">
                {heroBanner?.subtitle || 'Shop directly from verified sellers with real-time stock visibility, instant order tracking, and OTP-secured delivery.'}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to={heroBanner?.ctaLink || '/shop'}
                  className="px-6 py-2.5 rounded-sm bg-[#fb641b] hover:bg-[#e85a16] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-sm"
                >
                  <span>{heroBanner?.ctaText || 'Shop Now'}</span>
                  <ArrowRight size={16} />
                </Link>
                <Link
                  to="/login?mode=admin"
                  className="px-5 py-2.5 rounded-sm bg-white text-[#2874f0] hover:bg-blue-50 text-xs sm:text-sm font-bold shadow-sm"
                >
                  Admin / Seller Login
                </Link>
              </div>
            </div>
          </section>

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-sm p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">Top Deals &amp; Featured</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Handpicked products with live seller stock</p>
              </div>
              <Link to="/shop" className="px-4 py-1.5 rounded-sm bg-[#2874f0] hover:bg-blue-700 text-white text-xs font-bold uppercase">
                View All
              </Link>
            </div>

            {featured.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {featured.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 py-6 text-center">No featured products yet.</p>
            )}
          </section>

          {promoBanner && (
            <section className="bg-gradient-to-r from-[#ff9f00] to-[#fb641b] text-white rounded-sm p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
              <div>
                <h3 className="text-lg font-extrabold">{promoBanner.title}</h3>
                <p className="text-xs sm:text-sm text-orange-50 mt-0.5">{promoBanner.subtitle}</p>
              </div>
              <Link to={promoBanner.ctaLink || '/shop'} className="px-5 py-2 rounded-sm bg-white text-[#fb641b] font-bold text-xs uppercase shrink-0">
                {promoBanner.ctaText || 'Explore Offers'}
              </Link>
            </section>
          )}

          {allProducts.length > 0 && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-sm p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">Best Sellers on ShopEZ</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Most ordered items across all categories</p>
                </div>
                <Link to="/shop" className="text-xs font-bold text-[#2874f0] dark:text-blue-400 hover:underline">
                  See full catalog →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {allProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            </section>
          )}

          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-5 flex items-start gap-3">
              <div className="p-2.5 rounded-sm bg-blue-50 dark:bg-blue-950/60 text-[#2874f0] dark:text-blue-400 shrink-0"><BarChart3 size={20} /></div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Live Inventory Sync</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Automated stock deductions, reorder point alerts &amp; audit logs.</p>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-5 flex items-start gap-3">
              <div className="p-2.5 rounded-sm bg-emerald-50 dark:bg-emerald-950/60 text-[#388e3c] dark:text-emerald-400 shrink-0"><Truck size={20} /></div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">OTP-Verified Delivery</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">6-digit PIN confirmation between customers and delivery partners.</p>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-5 flex items-start gap-3">
              <div className="p-2.5 rounded-sm bg-amber-50 dark:bg-amber-950/60 text-[#fb641b] shrink-0"><ShieldCheck size={20} /></div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Role-Based Portals</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Dedicated workflows for Customers, Sellers, Admins &amp; Delivery.</p>
              </div>
            </div>
          </section>
        </div>
      )}
    </StoreLayout>
  );
};

export default Home;
