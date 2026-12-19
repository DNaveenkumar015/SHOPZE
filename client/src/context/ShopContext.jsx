import { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from './AuthContext';

const ShopContext = createContext(null);

export const ShopProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [wishlist, setWishlist] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [settings, setSettings] = useState({
    platformName: 'ShopEZ',
    taxRate: 8,
    shippingFee: 49,
    freeShippingThreshold: 999
  });

  const fetchSettings = useCallback(async () => {
    try {
      const res = await api.get('/admin/settings/public');
      if (res.data?.data) setSettings(res.data.data);
    } catch {
      // Keep defaults
    }
  }, []);

  const fetchCart = useCallback(async () => {
    if (!user) {
      setCart({ items: [] });
      return;
    }
    try {
      const res = await api.get('/cart');
      setCart(res.data.data || { items: [] });
    } catch {
      setCart({ items: [] });
    }
  }, [user]);

  const fetchWishlist = useCallback(async () => {
    if (!user) {
      setWishlist([]);
      return;
    }
    try {
      const res = await api.get('/auth/wishlist');
      setWishlist(res.data.data || []);
    } catch {
      setWishlist([]);
    }
  }, [user]);

  const fetchNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch {
      // Ignore
    }
  }, [user]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  useEffect(() => {
    if (user) {
      fetchCart();
      fetchWishlist();
      fetchNotifications();
    } else {
      setCart({ items: [] });
      setWishlist([]);
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [user, fetchCart, fetchWishlist, fetchNotifications]);

  const addToCart = async (productId, quantity = 1, variantSku = '') => {
    if (!user) {
      toast.info('Please sign in to add items to your cart');
      return false;
    }
    try {
      const res = await api.post('/cart/items', { productId, quantity, variantSku });
      setCart(res.data.data);
      toast.success('Added to shopping cart');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not add to cart');
      return false;
    }
  };

  const updateCartQty = async (itemId, quantity) => {
    try {
      const res = await api.put(`/cart/items/${itemId}`, { quantity });
      setCart(res.data.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update cart');
    }
  };

  const removeCartItem = async (itemId) => {
    try {
      const res = await api.delete(`/cart/items/${itemId}`);
      setCart(res.data.data);
      toast.info('Item removed from cart');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not remove item');
    }
  };

  const clearCart = async () => {
    try {
      await api.delete('/cart');
      setCart({ items: [] });
    } catch {
      // Ignore
    }
  };

  const toggleWishlist = async (productId) => {
    if (!user) {
      toast.info('Please sign in to save items to your wishlist');
      return;
    }
    try {
      const res = await api.post(`/auth/wishlist/${productId}`);
      setWishlist(res.data.data || []);
      toast.success(res.data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update wishlist');
    }
  };

  const isInWishlist = (productId) => wishlist.some((p) => (p._id || p) === productId);

  const markNotificationRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // Ignore
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // Ignore
    }
  };

  const cartCount = (cart?.items || []).reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = (cart?.items || []).reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <ShopContext.Provider
      value={{
        cart,
        cartCount,
        cartSubtotal,
        wishlist,
        notifications,
        unreadCount,
        settings,
        fetchCart,
        addToCart,
        updateCartQty,
        removeCartItem,
        clearCart,
        toggleWishlist,
        isInWishlist,
        fetchNotifications,
        markNotificationRead,
        markAllNotificationsRead
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used within a ShopProvider');
  return ctx;
};
