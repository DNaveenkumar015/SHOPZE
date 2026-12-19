import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import DashboardLayout from '../layouts/DashboardLayout';
import ProductCard from '../components/ProductCard';
import EmptyState from '../components/EmptyState';

const Wishlist = () => {
  const { wishlist } = useShop();
  const navigate = useNavigate();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">My Wishlist</h1>
          <p className="text-sm text-slate-400 mt-1">
            {wishlist.length} saved product(s)
          </p>
        </div>

        {wishlist.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Tap the heart icon on any product in the catalog to save it for later."
            actionText="Browse Catalog"
            onAction={() => navigate('/shop')}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {wishlist.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Wishlist;
