import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { MapPin, CheckCircle2, Plus } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import StoreLayout from '../layouts/StoreLayout';
import { formatCurrency } from '../utils/formatters';

const Checkout = () => {
  const { user, refreshUser } = useAuth();
  const { cart, cartSubtotal, settings, fetchCart, fetchNotifications } = useShop();
  const navigate = useNavigate();

  const addresses = user?.addresses || [];
  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];

  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddr?._id || 'new');
  const [addressInitialized, setAddressInitialized] = useState(Boolean(defaultAddr?._id));
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India'
  });
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (!addressInitialized && defaultAddr?._id) {
      setSelectedAddressId(defaultAddr._id);
      setAddressInitialized(true);
    }
  }, [defaultAddr, addressInitialized]);

  const items = cart?.items || [];
  const tax = Math.round((cartSubtotal * (settings.taxRate || 8)) / 100);
  const shippingFee =
    cartSubtotal === 0 || cartSubtotal >= (settings.freeShippingThreshold || 999)
      ? 0
      : (settings.shippingFee || 49);
  const total = cartSubtotal + tax + shippingFee;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    let shippingAddress;
    if (selectedAddressId === 'new') {
      if (
        !newAddress.fullName ||
        !newAddress.phone ||
        !newAddress.street ||
        !newAddress.city ||
        !newAddress.state ||
        !newAddress.postalCode
      ) {
        toast.error('Please fill in all shipping address fields');
        return;
      }
      shippingAddress = newAddress;
      try {
        await api.post('/auth/addresses', { ...newAddress, isDefault: addresses.length === 0 });
        await refreshUser();
      } catch {
        // Non-blocking
      }
    } else {
      const found = addresses.find((a) => a._id === selectedAddressId);
      if (!found) {
        toast.error('Please select a shipping address');
        return;
      }
      shippingAddress = found;
    }

    setPlacing(true);
    try {
      const res = await api.post('/orders', { shippingAddress, paymentMethod });
      await fetchCart();
      await fetchNotifications();
      toast.success(`Order ${res.data.data.orderNumber} placed successfully!`);
      navigate(`/orders/${res.data.data._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <StoreLayout>
      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        <div className="lg:col-span-2 space-y-4">
          {/* Step 1: Delivery Address */}
          <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden">
            <div className="bg-[#2874f0] text-white px-5 py-3 text-sm font-bold uppercase tracking-wide flex items-center gap-2">
              <span className="px-2 py-0.5 bg-white text-[#2874f0] rounded-sm text-xs font-extrabold">1</span>
              <span>Delivery Address</span>
            </div>

            <div className="p-5 space-y-4">
              {addresses.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {addresses.map((addr) => (
                    <button
                      key={addr._id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr._id)}
                      className={`text-left p-4 rounded-sm border transition-all ${
                        selectedAddressId === addr._id
                          ? 'bg-blue-50/70 border-[#2874f0]'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold uppercase text-[#2874f0] flex items-center gap-1">
                          <MapPin size={12} /> {addr.label}
                        </span>
                        {selectedAddressId === addr._id && (
                          <CheckCircle2 size={16} className="text-[#2874f0]" />
                        )}
                      </div>
                      <p className="font-bold text-sm text-slate-900">{addr.fullName}</p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {addr.street}, {addr.city}, {addr.state} - {addr.postalCode}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">Phone: {addr.phone}</p>
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => setSelectedAddressId('new')}
                className={`inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-sm border ${
                  selectedAddressId === 'new'
                    ? 'bg-blue-50 border-[#2874f0] text-[#2874f0]'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Plus size={14} />
                <span>Add a New Delivery Address</span>
              </button>

              {selectedAddressId === 'new' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                  <input
                    placeholder="Full Name *"
                    value={newAddress.fullName}
                    onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                    className="border border-slate-300 rounded-sm px-3 py-2 text-slate-900"
                    required
                  />
                  <input
                    placeholder="10-digit Phone *"
                    value={newAddress.phone}
                    onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                    className="border border-slate-300 rounded-sm px-3 py-2 text-slate-900"
                    required
                  />
                  <input
                    placeholder="Street Address *"
                    value={newAddress.street}
                    onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                    className="sm:col-span-2 border border-slate-300 rounded-sm px-3 py-2 text-slate-900"
                    required
                  />
                  <input
                    placeholder="City *"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                    className="border border-slate-300 rounded-sm px-3 py-2 text-slate-900"
                    required
                  />
                  <input
                    placeholder="State *"
                    value={newAddress.state}
                    onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                    className="border border-slate-300 rounded-sm px-3 py-2 text-slate-900"
                    required
                  />
                  <input
                    placeholder="Postal Code *"
                    value={newAddress.postalCode}
                    onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                    className="border border-slate-300 rounded-sm px-3 py-2 text-slate-900"
                    required
                  />
                  <input
                    placeholder="Label (Home / Work)"
                    value={newAddress.label}
                    onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                    className="border border-slate-300 rounded-sm px-3 py-2 text-slate-900"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Payment Options */}
          <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden">
            <div className="bg-[#2874f0] text-white px-5 py-3 text-sm font-bold uppercase tracking-wide flex items-center gap-2">
              <span className="px-2 py-0.5 bg-white text-[#2874f0] rounded-sm text-xs font-extrabold">2</span>
              <span>Payment Options</span>
            </div>

            <div className="p-5 space-y-2.5 text-sm">
              {[
                { value: 'upi', label: 'UPI (PhonePe, GPay, Paytm)' },
                { value: 'card', label: 'Credit / Debit / ATM Card' },
                { value: 'cod', label: 'Cash on Delivery' }
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-center gap-3 p-3 rounded-sm border cursor-pointer ${
                    paymentMethod === opt.value ? 'border-[#2874f0] bg-blue-50/60' : 'border-slate-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={opt.value}
                    checked={paymentMethod === opt.value}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="text-[#2874f0]"
                  />
                  <span className="font-semibold text-slate-800">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right Price Details */}
        <div className="bg-white border border-slate-200 rounded-sm shadow-sm p-5 space-y-4">
          <h2 className="text-xs font-bold uppercase text-slate-500 border-b border-slate-100 pb-3">
            Price Details
          </h2>
          <div className="space-y-2 max-h-48 overflow-y-auto text-xs text-slate-600">
            {items.map((item) => (
              <div key={item._id} className="flex justify-between">
                <span className="truncate pr-2">{item.name} × {item.quantity}</span>
                <span className="font-bold text-slate-900 shrink-0">{formatCurrency(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-slate-700">
              <span>Subtotal</span>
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
            <div className="border-t border-dashed border-slate-200 pt-3 flex justify-between font-extrabold text-base text-slate-900">
              <span>Total Payable</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={placing || items.length === 0}
            className="w-full py-3.5 rounded-sm bg-[#fb641b] hover:bg-[#e85a16] text-white font-bold text-sm uppercase shadow-sm disabled:opacity-50"
          >
            {placing ? 'Confirming Order...' : 'Confirm & Place Order'}
          </button>
        </div>
      </form>
    </StoreLayout>
  );
};

export default Checkout;
