import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Package } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import StoreLayout from '../layouts/StoreLayout';
import { formatCurrency } from '../utils/formatters';

const Cart = () => {
  const { cart, cartSubtotal, settings, updateCartQty, removeCartItem, clearCart } = useShop();
  const navigate = useNavigate();

  const items = cart?.items || [];
  const tax = Math.round((cartSubtotal * (settings.taxRate || 8)) / 100);
  const shippingFee =
    cartSubtotal === 0 || cartSubtotal >= (settings.freeShippingThreshold || 999)
      ? 0
      : (settings.shippingFee || 49);
  const total = cartSubtotal + tax + shippingFee;

  return (
    <StoreLayout>
      {items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-sm shadow-sm p-12 text-center space-y-4">
          <ShoppingBag size={48} className="mx-auto text-[#2874f0]" />
          <h2 className="text-xl font-bold text-slate-900">Your ShopEZ cart is empty!</h2>
          <p className="text-xs text-slate-500">Add items to it now to enjoy real-time stock &amp; fast delivery.</p>
          <Link
            to="/shop"
            className="inline-block px-6 py-2.5 rounded-sm bg-[#2874f0] text-white text-xs font-bold uppercase"
          >
            Shop Now
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-sm shadow-sm">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h1 className="font-bold text-base text-slate-900">My Cart ({items.length})</h1>
              <button type="button" onClick={clearCart} className="text-xs font-bold text-red-600 hover:underline">
                Clear Cart
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {items.map((item) => (
                <div key={item._id} className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="h-20 w-20 rounded-sm bg-slate-50 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <Package size={24} className="text-slate-400" />
                      )}
                    </div>
                    <div>
                      <Link
                        to={`/products/${item.product?._id || item.product}`}
                        className="font-semibold text-sm text-slate-900 hover:text-[#2874f0]"
                      >
                        {item.name}
                      </Link>
                      {item.variantLabel && (
                        <p className="text-xs text-slate-500 mt-0.5">{item.variantLabel}</p>
                      )}
                      <p className="text-base font-extrabold text-slate-900 mt-1">
                        {formatCurrency(item.price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 self-end sm:self-center">
                    <div className="flex items-center border border-slate-300 rounded-sm">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item._id, item.quantity - 1)}
                        className="px-2.5 py-1 text-slate-700 hover:bg-slate-100 font-bold"
                      >
                        -
                      </button>
                      <span className="px-3 text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item._id, item.quantity + 1)}
                        className="px-2.5 py-1 text-slate-700 hover:bg-slate-100 font-bold"
                      >
                        +
                      </button>
                    </div>
                    <div className="w-20 text-right font-extrabold text-sm text-slate-900">
                      {formatCurrency(item.price * item.quantity)}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCartItem(item._id)}
                      className="text-slate-400 hover:text-red-600"
                      title="Remove"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-slate-100 flex justify-end bg-slate-50/50">
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="px-8 py-3 rounded-sm bg-[#fb641b] hover:bg-[#e85a16] text-white font-bold text-sm uppercase shadow-sm"
              >
                Place Order
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-sm shadow-sm p-5 space-y-3 text-sm">
            <h2 className="text-xs font-bold uppercase text-slate-500 border-b border-slate-100 pb-3">
              Price Details
            </h2>
            <div className="flex justify-between text-slate-700">
              <span>Price ({items.length} items)</span>
              <span>{formatCurrency(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-700">
              <span>Tax ({settings.taxRate || 8}%)</span>
              <span>{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between text-slate-700">
              <span>Delivery Charges</span>
              <span className="text-[#388e3c] font-semibold">
                {shippingFee === 0 ? 'FREE' : formatCurrency(shippingFee)}
              </span>
            </div>
            <div className="border-t border-dashed border-slate-200 pt-3 flex justify-between text-base font-extrabold text-slate-900">
              <span>Total Amount</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
        </div>
      )}
    </StoreLayout>
  );
};

export default Cart;
