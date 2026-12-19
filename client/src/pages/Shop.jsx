import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import StoreLayout from '../layouts/StoreLayout';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import Loader from '../components/Loader';
import { SlidersHorizontal, Search } from 'lucide-react';

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minPrice: '',
    maxPrice: '',
    inStock: false,
    sort: 'newest',
    page: 1
  });

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      search: searchParams.get('search') ?? '',
      category: searchParams.get('category') ?? '',
      page: 1
    }));
  }, [searchParams]);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.data || [])).catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.set('search', filters.search);
      if (filters.category) params.set('category', filters.category);
      if (filters.minPrice) params.set('minPrice', filters.minPrice);
      if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
      if (filters.inStock) params.set('inStock', 'true');
      params.set('sort', filters.sort);
      params.set('page', String(filters.page));
      params.set('limit', '12');

      const res = await api.get(`/products?${params.toString()}`);
      setProducts(res.data.data || []);
      setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const resetFilters = () => {
    setFilters({ search: '', category: '', minPrice: '', maxPrice: '', inStock: false, sort: 'newest', page: 1 });
    setSearchParams({});
  };

  return (
    <StoreLayout>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-start">
        <aside className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-sm p-4 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <SlidersHorizontal size={16} className="text-[#2874f0] dark:text-blue-400" />
              <span>Filters</span>
            </h2>
            <button type="button" onClick={resetFilters} className="text-xs font-bold text-[#2874f0] dark:text-blue-400 hover:underline uppercase">
              Clear All
            </button>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Search</label>
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                placeholder="Product, brand, SKU..."
                className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-sm pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#2874f0]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Category</label>
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value, page: 1 })}
              className="w-full border border-slate-300 dark:border-slate-700 rounded-sm px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 focus:outline-none focus:border-[#2874f0]"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Price Range (₹)</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={filters.minPrice}
                onChange={(e) => setFilters({ ...filters, minPrice: e.target.value, page: 1 })}
                placeholder="Min"
                className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-sm px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
              />
              <input
                type="number"
                value={filters.maxPrice}
                onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value, page: 1 })}
                placeholder="Max"
                className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-sm px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={filters.inStock}
              onChange={(e) => setFilters({ ...filters, inStock: e.target.checked, page: 1 })}
              className="rounded border-slate-300 text-[#2874f0]"
            />
            <span>Exclude Out of Stock</span>
          </label>
        </aside>

        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-sm px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Showing <strong className="text-slate-900 dark:text-slate-100">{products.length}</strong> of{' '}
              <strong className="text-slate-900 dark:text-slate-100">{pagination.total}</strong> products
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-slate-700 dark:text-slate-300">Sort By:</span>
              {[
                { id: 'newest', label: 'Newest' },
                { id: 'popular', label: 'Popularity' },
                { id: 'price_asc', label: 'Price -- Low to High' },
                { id: 'price_desc', label: 'Price -- High to Low' },
                { id: 'rating', label: 'Top Rated' }
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setFilters({ ...filters, sort: s.id, page: 1 })}
                  className={`px-2 py-1 rounded-sm transition-colors ${
                    filters.sort === s.id
                      ? 'text-[#2874f0] dark:text-blue-400 font-bold border-b-2 border-[#2874f0]'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#2874f0]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm py-20 flex justify-center">
              <Loader size="lg" />
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-12 text-center space-y-3">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Sorry, no results found!</h3>
              <p className="text-xs text-slate-500">Try clearing your filters.</p>
              <button type="button" onClick={resetFilters} className="px-4 py-2 rounded-sm bg-[#2874f0] text-white text-xs font-bold">
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm">
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.totalPages}
                  onPageChange={(page) => setFilters({ ...filters, page })}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </StoreLayout>
  );
};

export default Shop;
