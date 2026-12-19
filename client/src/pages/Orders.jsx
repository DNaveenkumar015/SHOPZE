import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Eye, Truck } from 'lucide-react';
import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { formatCurrency, formatDate, ORDER_STATUS_VARIANTS, getStatusLabel } from '../utils/formatters';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/my')
      .then((res) => setOrders(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">My Orders</h1>
            <p className="text-sm text-slate-400 mt-1">
              Track shipments, verify delivery PINs, and manage returns
            </p>
          </div>
          <Link to="/shop">
            <Button size="sm">Continue Shopping</Button>
          </Link>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center">
            <Loader size="lg" />
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No orders yet"
            description="Once you place an order, you can track its live status and delivery PIN here."
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order._id}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 mb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-indigo-400">{order.orderNumber}</span>
                      <Badge variant={ORDER_STATUS_VARIANTS[order.status] || 'info'}>
                        {getStatusLabel(order.status)}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-400">
                      Placed on {formatDate(order.createdAt)} • Payment: {order.paymentMethod.toUpperCase()} ({order.paymentStatus})
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    {order.deliveryVerificationCode && !['delivered', 'cancelled', 'returned'].includes(order.status) && (
                      <div className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs">
                        <span className="text-amber-700 dark:text-amber-300">Delivery PIN: </span>
                        <span className="font-mono font-extrabold text-amber-800 dark:text-amber-200">{order.deliveryVerificationCode}</span>
                      </div>
                    )}
                    <div className="text-right">
                      <div className="text-xs text-slate-400">Total</div>
                      <div className="font-extrabold text-slate-900 dark:text-slate-100">{formatCurrency(order.totalAmount)}</div>
                    </div>
                    <Link to={`/orders/${order._id}`}>
                      <Button variant="outline" size="sm" className="flex items-center gap-1.5">
                        <Eye size={14} />
                        <span>Track</span>
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700 dark:text-slate-300">
                  <div className="flex flex-wrap gap-3">
                    {order.items.map((item, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        {item.name} × {item.quantity}
                      </span>
                    ))}
                  </div>
                  {order.deliveryPartner && (
                    <span className="flex items-center gap-1.5 text-emerald-400">
                      <Truck size={14} />
                      <span>Partner: {order.deliveryPartner.name}</span>
                    </span>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Orders;
