import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Select from '../../components/Select';
import SearchBar from '../../components/SearchBar';
import Loader from '../../components/Loader';
import { formatCurrency, formatDate, ORDER_STATUS_VARIANTS, getStatusLabel } from '../../utils/formatters';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [partners, setPartners] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [assignModal, setAssignModal] = useState(null);
  const [selectedPartner, setSelectedPartner] = useState('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      if (search) params.set('search', search);
      const [ordRes, partRes] = await Promise.all([
        api.get(`/orders/admin?${params.toString()}`),
        api.get('/admin/delivery-partners')
      ]);
      setOrders(ordRes.data.data || []);
      setPartners(partRes.data.data || []);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleAssignPartner = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/orders/${assignModal._id}/assign-delivery`, {
        deliveryPartnerId: selectedPartner
      });
      toast.success('Delivery partner assigned');
      setAssignModal(null);
      loadOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Assignment failed');
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      toast.success('Order updated');
      loadOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">All Platform Orders</h1>
            <p className="text-sm text-slate-400 mt-1">
              Monitor orders, assign delivery partners, and manage returns
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Select
              value={statusFilter}
              placeholder="All Statuses"
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-44"
              options={[
                { value: 'placed', label: 'Placed' },
                { value: 'confirmed', label: 'Confirmed' },
                { value: 'packed', label: 'Packed' },
                { value: 'shipped', label: 'Shipped' },
                { value: 'out_for_delivery', label: 'Out for Delivery' },
                { value: 'delivered', label: 'Delivered' },
                { value: 'return_requested', label: 'Return Requested' },
                { value: 'returned', label: 'Returned' }
              ]}
            />
            <SearchBar
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Order #..."
              className="w-48"
            />
          </div>
        </div>

        <Card>
          {loading ? (
            <div className="py-12 flex justify-center"><Loader /></div>
          ) : (
            <Table
              headers={['Order #', 'Customer', 'Total / Comm', 'Delivery Partner', 'Status', 'Actions']}
              data={orders}
              renderRow={(o) => (
                <tr key={o._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 text-sm">
                  <td className="px-6 py-4">
                    <div className="font-mono font-bold text-indigo-400">{o.orderNumber}</div>
                    <div className="text-xs text-slate-500">{formatDate(o.createdAt)}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900 dark:text-slate-100">{o.customer?.name}</div>
                    <div className="text-xs text-slate-400">{o.shippingAddress?.city}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900 dark:text-slate-100">{formatCurrency(o.totalAmount)}</div>
                    <div className="text-xs text-emerald-400">Comm: {formatCurrency(o.commissionAmount)}</div>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-700 dark:text-slate-300">
                    {o.deliveryPartner ? o.deliveryPartner.name : <span className="text-amber-400">Unassigned</span>}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={ORDER_STATUS_VARIANTS[o.status] || 'info'}>
                      {getStatusLabel(o.status)}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setAssignModal(o);
                          setSelectedPartner(o.deliveryPartner?._id || partners[0]?._id || '');
                        }}
                      >
                        Assign Delivery
                      </Button>
                      {o.status === 'return_approved' && (
                        <Button size="sm" variant="success" onClick={() => handleStatusChange(o._id, 'returned')}>
                          Complete Return
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            />
          )}
        </Card>
      </div>

      <Modal
        isOpen={Boolean(assignModal)}
        onClose={() => setAssignModal(null)}
        title={`Assign Delivery Partner: ${assignModal?.orderNumber || ''}`}
      >
        <form onSubmit={handleAssignPartner} className="space-y-4">
          <Select
            label="Delivery Partner"
            value={selectedPartner}
            onChange={(e) => setSelectedPartner(e.target.value)}
            options={partners.map((p) => ({
              value: p._id,
              label: `${p.name} (${p.deliveryProfile?.zone || 'City'})`
            }))}
            required
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAssignModal(null)}>Cancel</Button>
            <Button type="submit">Assign Partner</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default AdminOrders;
