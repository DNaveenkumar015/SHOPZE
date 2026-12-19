import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ArrowLeft, Heart, ShoppingCart, Zap, Star, Package, ShieldCheck, Store } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import StoreLayout from '../layouts/StoreLayout';
import Loader from '../components/Loader';
import { formatCurrency, formatDate } from '../utils/formatters';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, toggleWishlist, isInWishlist } = useShop();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [qty, setQty] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: '5', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setLoading(true);
    setSelectedVariant('');
    setQty(1);
    api
      .get(`/products/${id}`)
      .then((res) => {
        const p = res.data.data;
        setProduct(p);
        if (p?.variants?.length > 0) setSelectedVariant(p.variants[0].sku);
        else setSelectedVariant('');
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <StoreLayout>
        <div className="bg-white rounded-sm py-24 flex justify-center">
          <Loader size="lg" />
        </div>
      </StoreLayout>
    );
  }

  if (!product) {
    return (
      <StoreLayout>
        <div className="bg-white rounded-sm p-12 text-center space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Product not found</h2>
          <Link to="/shop" className="inline-block px-5 py-2 bg-[#2874f0] text-white rounded-sm text-sm font-bold">
            Back to Catalog
          </Link>
        </div>
      </StoreLayout>
    );
  }

  const activeVariant = product.variants?.find((v) => v.sku === selectedVariant);
  const displayPrice = activeVariant ? activeVariant.price : product.price;
  const availableStock = activeVariant ? activeVariant.stock : product.stock;
  const wished = isInWishlist(product._id);
  const discount =
    product.compareAtPrice > displayPrice
      ? Math.round(((product.compareAtPrice - displayPrice) / product.compareAtPrice) * 100)
      : 0;

  const handleBuyNow = async () => {
    const ok = await addToCart(product._id, qty, selectedVariant);
    if (ok) navigate('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await api.post(`/products/${product._id}/reviews`, {
        rating: Number(reviewForm.rating),
        comment: reviewForm.comment
      });
      setProduct(res.data.data);
      setReviewForm({ rating: '5', comment: '' });
      toast.success('Review submitted!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <StoreLayout>
      <div className="space-y-4">
        <Link to="/shop" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2874f0] hover:underline">
          <ArrowLeft size={14} />
          <span>Back to Products</span>
        </Link>

        <div className="bg-white border border-slate-200 rounded-sm shadow-sm p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Image + Buy Buttons */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative border border-slate-200 rounded-sm h-80 sm:h-96 bg-slate-50 flex items-center justify-center overflow-hidden p-4">
              {product.images?.[0] ? (
                <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover rounded-sm" />
              ) : (
                <Package size={64} className="text-slate-400" />
              )}
              <button
                type="button"
                onClick={() => toggleWishlist(product._id)}
                className={`absolute top-3 right-3 p-2 rounded-full bg-white shadow border border-slate-200 ${
                  wished ? 'text-[#ff6161]' : 'text-slate-400 hover:text-[#ff6161]'
                }`}
              >
                <Heart size={18} fill={wished ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={availableStock <= 0}
                onClick={() => addToCart(product._id, qty, selectedVariant)}
                className="py-3.5 rounded-sm bg-[#ff9f00] hover:bg-[#f39700] disabled:bg-slate-200 disabled:text-slate-500 text-white font-bold text-sm uppercase flex items-center justify-center gap-2 shadow-sm"
              >
                <ShoppingCart size={18} />
                <span>Add to Cart</span>
              </button>
              <button
                type="button"
                disabled={availableStock <= 0}
                onClick={handleBuyNow}
                className="py-3.5 rounded-sm bg-[#fb641b] hover:bg-[#e85a16] disabled:bg-slate-200 disabled:text-slate-500 text-white font-bold text-sm uppercase flex items-center justify-center gap-2 shadow-sm"
              >
                <Zap size={18} />
                <span>Buy Now</span>
              </button>
            </div>
          </div>

          {/* Right Product Details */}
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs text-slate-500">
              {product.category?.name} › {product.brand} › SKU: {activeVariant?.sku || product.sku}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{product.name}</h1>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-[#388e3c] text-white font-bold">
                {product.ratingsAverage ? product.ratingsAverage.toFixed(1) : '4.5'}
                <Star size={11} fill="currentColor" />
              </span>
              <span className="text-slate-500 font-semibold">{product.ratingsCount} Ratings &amp; Reviews</span>
              <span className="inline-flex items-center gap-1 text-[#2874f0] font-bold">
                <ShieldCheck size={14} /> ShopEZ Assured
              </span>
            </div>

            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-3xl font-extrabold text-slate-900">{formatCurrency(displayPrice)}</span>
              {product.compareAtPrice > displayPrice && (
                <span className="text-base text-slate-500 line-through">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              )}
              {discount > 0 && <span className="text-sm font-bold text-[#388e3c]">{discount}% off</span>}
            </div>

            <div className="text-xs font-semibold">
              {availableStock > product.reorderPoint ? (
                <span className="text-[#388e3c]">In Stock ({availableStock} units ready to ship)</span>
              ) : availableStock > 0 ? (
                <span className="text-amber-600">Hurry, only {availableStock} left in stock!</span>
              ) : (
                <span className="text-red-600">Currently Out of Stock</span>
              )}
            </div>

            {product.variants?.length > 0 && (
              <div className="space-y-2 pt-2">
                <span className="text-xs font-bold uppercase text-slate-500">
                  {product.variants[0].name}
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.sku}
                      type="button"
                      onClick={() => setSelectedVariant(v.sku)}
                      className={`px-3.5 py-1.5 rounded-sm text-xs font-bold border ${
                        selectedVariant === v.sku
                          ? 'border-[#2874f0] bg-blue-50 text-[#2874f0]'
                          : 'border-slate-300 text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {v.value} ({v.stock > 0 ? `${v.stock} left` : 'Out'})
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 pt-1">
              <span className="text-xs font-bold text-slate-500 uppercase">Quantity:</span>
              <div className="flex items-center border border-slate-300 rounded-sm">
                <button
                  type="button"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="px-3 py-1 text-slate-700 hover:bg-slate-100 font-bold"
                >
                  -
                </button>
                <span className="px-4 text-sm font-bold text-slate-900">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty(Math.min(Math.max(1, availableStock), qty + 1))}
                  className="px-3 py-1 text-slate-700 hover:bg-slate-100 font-bold"
                >
                  +
                </button>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-2">
              <h3 className="text-xs font-bold uppercase text-slate-500">Description</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{product.description}</p>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600 pt-2">
              <Store size={15} className="text-[#2874f0]" />
              <span>Sold by <strong className="text-[#2874f0]">{product.seller?.sellerProfile?.storeName || product.brand}</strong></span>
            </div>

            {product.specifications?.length > 0 && (
              <div className="border border-slate-200 rounded-sm overflow-hidden mt-3">
                <div className="bg-slate-50 px-4 py-2 text-xs font-bold uppercase text-slate-600 border-b border-slate-200">
                  Specifications
                </div>
                <div className="divide-y divide-slate-100 text-xs">
                  {product.specifications.map((s, idx) => (
                    <div key={idx} className="grid grid-cols-3 px-4 py-2.5">
                      <span className="text-slate-500">{s.key}</span>
                      <span className="col-span-2 font-semibold text-slate-800">{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Reviews Section */}
        <div className="bg-white border border-slate-200 rounded-sm shadow-sm p-5 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Ratings &amp; Reviews</h2>

          {user && user.role === 'customer' && (
            <form onSubmit={handleReviewSubmit} className="p-4 bg-slate-50 border border-slate-200 rounded-sm space-y-3">
              <div className="flex items-center gap-3">
                <label className="text-xs font-bold text-slate-600">Rating:</label>
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
                  className="border border-slate-300 rounded-sm px-2.5 py-1 text-xs bg-white text-slate-900"
                >
                  <option value="5">5 ★ Excellent</option>
                  <option value="4">4 ★ Good</option>
                  <option value="3">3 ★ Average</option>
                  <option value="2">2 ★ Poor</option>
                  <option value="1">1 ★ Very Poor</option>
                </select>
              </div>
              <textarea
                rows={2}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                placeholder="Write your product review..."
                className="w-full border border-slate-300 rounded-sm p-2.5 text-xs bg-white text-slate-900"
                required
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="px-4 py-2 rounded-sm bg-[#2874f0] text-white text-xs font-bold"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}

          {product.reviews?.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {product.reviews.map((rev, idx) => (
                <div key={idx} className="py-3 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-sm bg-[#388e3c] text-white text-[11px] font-bold">
                      {rev.rating} ★
                    </span>
                    <span className="text-xs font-bold text-slate-800">{rev.name}</span>
                    <span className="text-xs text-slate-400 ml-auto">{formatDate(rev.createdAt)}</span>
                  </div>
                  <p className="text-sm text-slate-700">{rev.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No reviews yet.</p>
          )}
        </div>
      </div>
    </StoreLayout>
  );
};

export default ProductDetail;
