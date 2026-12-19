import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Truck, CheckCircle2, ShieldCheck, RotateCcw, MapPin } from 'lucide-react';
import api from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import { formatCurrency, formatDateTime, ORDER_STATUS_VARIANTS, getStatusLabel } from '../../utils/formatters';

const DeliveryDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifyModal, setVerifyModal] = useState(null);
  const [pin, setPin] = useState('');

  const loadDeliveries = async () => {
    setLoading(true);
    try {
      const res = await api.get('/orders/delivery');
      setOrders(res.data.data || []);
    } catch {
      toast.error('Failed to load assigned deliveries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeliveries();
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      toast.success(`Delivery updated to ${getStatusLabel(status)}`);
      loadDeliveries();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  const handleVerifyDelivery = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/orders/${verifyModal._id}/status`, {
        status: 'delivered',
        verificationCode: pin,
        note: 'Verified with customer PIN'
      });
      toast.success('Delivery verified and completed!');
      setVerifyModal(null);
      setPin('');
      loadDeliveries();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid verification PIN');
    }
  };

  const handleReturnWorkflow = async (orderId, decision) => {
    try {
      await api.put(`/orders/${orderId}/return`, { decision });
      toast.success(`Return marked ${decision.replace(/_/g, ' ')}`);
      loadDeliveries();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Return update failed');
    }
  };

  const activeCount = orders.filter((o) => !['delivered', 'cancelled', 'returned'].includes(o.status)).length;
  const deliveredCount = orders.filter((o) => o.status === 'delivered').length;
  const returnCount = orders.filter((o) => ['return_approved', 'returned'].includes(o.status)).length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">Delivery Partner Portal</h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage assigned deliveries, complete OTP verification, and process return pickups
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Active Queue</p>
                <p className="text-2xl font-extrabold text-amber-400 mt-1">{activeCount}</p>
              </div>
              <Truck size={20} className="text-amber-400" />
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Completed Deliveries</p>
                <p className="text-2xl font-extrabold text-emerald-400 mt-1">{deliveredCount}</p>
              </div>
              <CheckCircle2 size={20} className="text-emerald-400" />
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Return Tasks</p>
                <p className="text-2xl font-extrabold text-indigo-400 mt-1">{returnCount}</p>
              </div>
              <RotateCcw size={20} className="text-indigo-400" />
            </div>
          </Card>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center"><Loader size="lg" /></div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={Truck}
            title="No deliveries assigned yet"
            description="When an administrator assigns shipments or return pickups to you, they will appear here."
          />
        ) : (
          <div className="space-y-4">
            {orders.map((o) => (
              <Card key={o._id}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-indigo-400">{o.orderNumber}</span>
                      <Badge variant={ORDER_STATUS_VARIANTS[o.status] || 'info'}>
                        {getStatusLabel(o.status)}
                      </Badge>
                      <Badge variant="secondary">{o.paymentMethod.toUpperCase()} ({o.paymentStatus})</Badge>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Customer: {o.shippingAddress?.fullName} • {o.shippingAddress?.phone}
                    </p>
                    <p className="text-xs text-slate-400 flex items-center gap-1">
                      <MapPin size={13} className="text-indigo-400" />
                      <span>
                        {o.shippingAddress?.street}, {o.shippingAddress?.city}, {o.shippingAddress?.state} - {o.shippingAddress?.postalCode}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">
                      Total: {formatCurrency(o.totalAmount)} • Updated: {formatDateTime(o.updatedAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {['placed', 'confirmed', 'packed', 'shipped'].includes(o.status) && (
                      <Button size="sm" onClick={() => updateStatus(o._id, 'out_for_delivery')}>
                        Mark Out for Delivery
                      </Button>
                    )}
                    {['shipped', 'out_for_delivery'].includes(o.status) && (
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() => {
                          setVerifyModal(o);
                          setPin('');
                        }}
                        className="flex items-center gap-1.5"
                      >
                        <ShieldCheck size={14} />
                        <span>Verify &amp; Deliver</span>
                      </Button>
                    )}
                    {o.status === 'return_approved' && o.returnStatus !== 'picked_up' && (
                      <Button size="sm" variant="outline" onClick={() => handleReturnWorkflow(o._id, 'picked_up')}>
                        Confirm Return Pickup
                      </Button>
                    )}
                    {o.status === 'return_approved' && o.returnStatus === 'picked_up' && (
                      <Button size="sm" variant="success" onClick={() => handleReturnWorkflow(o._id, 'completed')}>
                        Complete Return Drop-off
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(verifyModal)}
        onClose={() => setVerifyModal(null)}
        title={`Delivery Verification: ${verifyModal?.orderNumber || ''}`}
      >
        <form onSubmit={handleVerifyDelivery} className="space-y-4">
          <p className="text-xs text-slate-400">
            Ask the customer ({verifyModal?.shippingAddress?.fullName}) for their 6-digit Delivery PIN to confirm handover.
          </p>
          <Input
            label="6-Digit Customer Delivery PIN"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Enter 6-digit PIN"
            required
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setVerifyModal(null)}>Cancel</Button>
            <Button type="submit" variant="success">Complete Delivery</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default DeliveryDashboard;
