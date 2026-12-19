import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Package, ShieldCheck } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { formatCurrency } from '../utils/formatters';

const ProductCard = ({ product }) => {
  const { addToCart, toggleWishlist, isInWishlist } = useShop();
  const wished = isInWishlist(product._id);

  const discount =
    product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  const isOut = product.stock <= 0;
  const isLow = product.stock > 0 && product.stock <= product.reorderPoint;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm overflow-hidden flex flex-col group hover:shadow-xl transition-all duration-200">
      <Link to={`/products/${product._id}`} className="relative h-52 bg-slate-50 dark:bg-slate-800 overflow-hidden block p-3">
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover rounded-sm group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400">
            <Package size={44} />
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product._id);
          }}
          className={`absolute top-4 right-4 p-1.5 rounded-full bg-white/90 dark:bg-slate-900/90 shadow-sm border border-slate-200 dark:border-slate-700 transition-colors ${
            wished ? 'text-[#ff6161]' : 'text-slate-400 hover:text-[#ff6161]'
          }`}
          title={wished ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart size={15} fill={wished ? 'currentColor' : 'none'} />
        </button>

        {isOut && (
          <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded-sm bg-red-600 text-white text-[10px] font-bold uppercase">
            Out of Stock
          </span>
        )}
        {isLow && (
          <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded-sm bg-amber-500 text-white text-[10px] font-bold uppercase">
            Only {product.stock} left
          </span>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5 text-slate-900 dark:text-slate-100">
        <div>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
            {product.brand || product.category?.name}
          </p>
          <Link
            to={`/products/${product._id}`}
            className="text-sm font-semibold text-slate-800 dark:text-slate-100 hover:text-[#2874f0] dark:hover:text-blue-400 transition-colors line-clamp-2 mt-0.5"
          >
            {product.name}
          </Link>

          <div className="flex items-center gap-2 mt-1.5">
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-sm bg-[#388e3c] text-white text-[11px] font-bold">
              {product.ratingsAverage ? product.ratingsAverage.toFixed(1) : '4.5'}
              <Star size={10} fill="currentColor" />
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">({product.ratingsCount || 12})</span>
            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#2874f0] dark:text-blue-400 ml-auto">
              <ShieldCheck size={12} /> Assured
            </span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
          <div className="flex items-baseline flex-wrap gap-2">
            <span className="text-lg font-extrabold text-slate-900 dark:text-white">
              {formatCurrency(product.price)}
            </span>
            {product.compareAtPrice > product.price && (
              <span className="text-xs text-slate-500 line-through">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
            {discount > 0 && (
              <span className="text-xs font-bold text-[#388e3c] dark:text-emerald-400">{discount}% off</span>
            )}
          </div>

          <button
            type="button"
            disabled={isOut}
            onClick={() =>
              addToCart(
                product._id,
                1,
                product.variants?.length > 0 ? product.variants[0].sku : ''
              )
            }
            className="w-full py-2 rounded-sm bg-[#ff9f00] hover:bg-[#f39700] disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-1.5 transition-colors"
          >
            <ShoppingCart size={14} />
            <span>{isOut ? 'Out of Stock' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
