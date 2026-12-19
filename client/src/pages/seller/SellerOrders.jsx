import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { formatCurrency, formatDate, ORDER_STATUS_VARIANTS, getStatusLabel } from '../../utils/formatters';

const SellerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/orders/seller');
      setOrders(res.data.data || []);
    } catch {
      toast.error('Failed to load seller orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      toast.success(`Order marked as ${getStatusLabel(status)}`);
      loadOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Status update failed');
    }
  };

  const decideReturn = async (orderId, decision) => {
    try {
      await api.put(`/orders/${orderId}/return`, { decision });
      toast.success(`Return ${decision}`);
      loadOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Return decision failed');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">Orders &amp; Fulfillment</h1>
          <p className="text-sm text-slate-400 mt-1">
            Confirm, pack, ship customer orders, and review return requests
          </p>
        </div>

        <Card>
          {loading ? (
            <div className="py-12 flex justify-center"><Loader /></div>
          ) : (
            <Table
              headers={['Order #', 'Customer', 'Items', 'Amount', 'Status', 'Fulfillment Actions']}
              data={orders}
              emptyMessage="No orders received yet."
              renderRow={(o) => (
                <tr key={o._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 text-sm">
                  <td className="px-6 py-4">
                    <div className="font-mono font-bold text-indigo-400">{o.orderNumber}</div>
                    <div className="text-xs text-slate-500">{formatDate(o.createdAt)}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-800 dark:text-slate-200">{o.customer?.name}</div>
                    <div className="text-xs text-slate-400">{o.shippingAddress?.city}</div>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-700 dark:text-slate-300">
                    {o.items.map((i, idx) => (
                      <div key={idx}>{i.name} × {i.quantity}</div>
                    ))}
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-900 dark:text-slate-100">{formatCurrency(o.subtotal)}</td>
                  <td className="px-6 py-4">
                    <Badge variant={ORDER_STATUS_VARIANTS[o.status] || 'info'}>
                      {getStatusLabel(o.status)}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {o.status === 'placed' && (
                        <Button size="sm" onClick={() => updateStatus(o._id, 'confirmed')}>Confirm</Button>
                      )}
                      {o.status === 'confirmed' && (
                        <Button size="sm" onClick={() => updateStatus(o._id, 'packed')}>Pack</Button>
                      )}
                      {o.status === 'packed' && (
                        <Button size="sm" variant="success" onClick={() => updateStatus(o._id, 'shipped')}>Ship</Button>
                      )}
                      {o.status === 'return_requested' && (
                        <>
                          <Button size="sm" variant="success" onClick={() => decideReturn(o._id, 'approved')}>
                            Approve Return
                          </Button>
                          <Button size="sm" variant="danger" onClick={() => decideReturn(o._id, 'rejected')}>
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            />
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default SellerOrders;
