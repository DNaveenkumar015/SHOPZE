import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ShopProvider } from './context/ShopContext';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Wishlist from './pages/Wishlist';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';

import SellerDashboard from './pages/seller/SellerDashboard';
import SellerProducts from './pages/seller/SellerProducts';
import InventoryMonitor from './pages/seller/InventoryMonitor';
import SellerOrders from './pages/seller/SellerOrders';
import SellerPayouts from './pages/seller/SellerPayouts';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminCatalog from './pages/admin/AdminCatalog';
import AdminOrders from './pages/admin/AdminOrders';
import AdminFinance from './pages/admin/AdminFinance';

import DeliveryDashboard from './pages/delivery/DeliveryDashboard';

const AppRoutes = () => {
  const { theme } = useTheme();
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
        <Route path="/orders/:id" element={<ProtectedRoute><OrderDetail /></ProtectedRoute>} />
        <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/dashboard" element={<Navigate to="/shop" replace />} />

        <Route
          path="/seller/dashboard"
          element={<ProtectedRoute roles={['seller', 'admin']}><SellerDashboard /></ProtectedRoute>}
        />
        <Route
          path="/seller/products"
          element={<ProtectedRoute roles={['seller', 'admin']}><SellerProducts /></ProtectedRoute>}
        />
        <Route
          path="/seller/inventory"
          element={<ProtectedRoute roles={['seller', 'admin']}><InventoryMonitor /></ProtectedRoute>}
        />
        <Route
          path="/seller/orders"
          element={<ProtectedRoute roles={['seller', 'admin']}><SellerOrders /></ProtectedRoute>}
        />
        <Route
          path="/seller/payouts"
          element={<ProtectedRoute roles={['seller', 'admin']}><SellerPayouts /></ProtectedRoute>}
        />

        <Route
          path="/admin/dashboard"
          element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>}
        />
        <Route
          path="/admin/users"
          element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>}
        />
        <Route
          path="/admin/catalog"
          element={<ProtectedRoute roles={['admin']}><AdminCatalog /></ProtectedRoute>}
        />
        <Route
          path="/admin/inventory"
          element={<ProtectedRoute roles={['admin']}><InventoryMonitor /></ProtectedRoute>}
        />
        <Route
          path="/admin/orders"
          element={<ProtectedRoute roles={['admin']}><AdminOrders /></ProtectedRoute>}
        />
        <Route
          path="/admin/finance"
          element={<ProtectedRoute roles={['admin']}><AdminFinance /></ProtectedRoute>}
        />

        <Route
          path="/delivery/dashboard"
          element={<ProtectedRoute roles={['delivery', 'admin']}><DeliveryDashboard /></ProtectedRoute>}
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
      <ToastContainer position="bottom-right" theme={theme === 'dark' ? 'dark' : 'light'} autoClose={3000} />
    </>
  );
};

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <ShopProvider>
            <AppRoutes />
          </ShopProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
