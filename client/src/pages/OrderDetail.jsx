import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ArrowLeft, CheckCircle2, Truck, RotateCcw, XCircle } from 'lucide-react';
import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Textarea from '../components/Textarea';
import Loader from '../components/Loader';
import { formatCurrency, formatDateTime, ORDER_STATUS_VARIANTS, getStatusLabel } from '../utils/formatters';

const STEPS = ['placed', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered'];

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [returnModal, setReturnModal] = useState(false);
  const [returnReason, setReturnReason] = useState('');

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/orders/${id}`);
      setOrder(res.data.data);
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const handleCancel = async () => {
    try {
      const res = await api.put(`/orders/${id}/cancel`, { reason: 'Cancelled by customer' });
      setOrder(res.data.data);
      toast.info('Order cancelled and stock restored');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Cannot cancel order');
    }
  };

  const handleRequestReturn = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/orders/${id}/return`, { reason: returnReason });
      setOrder(res.data.data);
      setReturnModal(false);
      setReturnReason('');
      toast.success('Return request submitted');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not request return');
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-20 flex justify-center">
          <Loader size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  if (!order) {
    return (
      <DashboardLayout>
        <div className="py-16 text-center space-y-3">
          <p className="text-slate-400">Order not found.</p>
          <Link to="/orders"><Button>Back to Orders</Button></Link>
        </div>
      </DashboardLayout>
    );
  }

  const currentStepIdx = STEPS.indexOf(order.status);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Link to="/orders" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-indigo-400">
          <ArrowLeft size={16} />
          <span>Back to My Orders</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 font-mono">{order.orderNumber}</h1>
              <Badge variant={ORDER_STATUS_VARIANTS[order.status] || 'info'}>
                {getStatusLabel(order.status)}
              </Badge>
            </div>
            <p className="text-xs text-slate-400 mt-1">Placed on {formatDateTime(order.createdAt)}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {['placed', 'confirmed', 'packed'].includes(order.status) && (
              <Button variant="danger" size="sm" onClick={handleCancel} className="flex items-center gap-1.5">
                <XCircle size={14} />
                <span>Cancel Order</span>
              </Button>
            )}
            {order.status === 'delivered' && (
              <Button variant="outline" size="sm" onClick={() => setReturnModal(true)} className="flex items-center gap-1.5">
                <RotateCcw size={14} />
                <span>Request Return</span>
              </Button>
            )}
          </div>
        </div>

        {/* Visual Stepper */}
        {!['cancelled', 'return_requested', 'return_approved', 'returned'].includes(order.status) && (
          <Card title="Live Delivery Tracker">
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
              {STEPS.map((step, idx) => {
                const done = currentStepIdx >= idx;
                return (
                  <div
                    key={step}
                    className={`p-3 rounded-lg border text-center ${
                      done
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-500'
                    }`}
                  >
                    <CheckCircle2 size={18} className="mx-auto mb-1.5" />
                    <div className="text-xs font-semibold">{getStatusLabel(step)}</div>
                  </div>
                );
              })}
            </div>

            {order.deliveryVerificationCode && order.status !== 'delivered' && (
              <div className="mt-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-amber-800 dark:text-amber-300">Delivery Verification PIN</p>
                  <p className="text-xs text-amber-700 dark:text-amber-200/80">
                    Share this 6-digit PIN with your delivery partner upon receiving the package.
                  </p>
                </div>
                <span className="font-mono text-2xl font-extrabold tracking-widest text-amber-900 dark:text-amber-200">
                  {order.deliveryVerificationCode}
                </span>
              </div>
            )}
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card title="Order Items" className="lg:col-span-2">
            <div className="space-y-3">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80 pb-3 last:border-0">
                  <div>
                    <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">{item.name}</p>
                    <p className="text-xs text-slate-400">
                      SKU: {item.variantSku || item.sku} {item.variantLabel ? `• ${item.variantLabel}` : ''}
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatCurrency(item.price)} × {item.quantity}
                    </p>
                  </div>
                  <div className="font-bold text-slate-900 dark:text-slate-100">{formatCurrency(item.subtotal)}</div>
                </div>
              ))}
            </div>
          </Card>

          <div className="space-y-6">
            <Card title="Payment & Totals">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal</span>
                  <span>{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Tax</span>
                  <span>{formatCurrency(order.tax)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Shipping</span>
                  <span>{order.shippingFee === 0 ? 'FREE' : formatCurrency(order.shippingFee)}</span>
                </div>
                <div className="border-t border-slate-200 dark:border-slate-800 pt-2 flex justify-between font-extrabold text-slate-900 dark:text-white">
                  <span>Total</span>
                  <span>{formatCurrency(order.totalAmount)}</span>
                </div>
              </div>
            </Card>

            <Card title="Shipping & Partner">
              <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
                <p className="font-bold text-sm text-slate-900 dark:text-slate-100">{order.shippingAddress?.fullName}</p>
                <p>{order.shippingAddress?.street}</p>
                <p>
                  {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.postalCode}
                </p>
                <p className="text-slate-400">Phone: {order.shippingAddress?.phone}</p>
                {order.deliveryPartner && (
                  <div className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                    <Truck size={15} />
                    <span>Delivery Partner: {order.deliveryPartner.name} ({order.deliveryPartner.phone})</span>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>

        <Card title="Activity Timeline">
          <div className="space-y-3">
            {(order.statusHistory || []).map((entry, idx) => (
              <div key={idx} className="flex items-start justify-between text-xs border-l-2 border-indigo-500/40 pl-3 py-1">
                <div>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{getStatusLabel(entry.status)}</span>
                  <p className="text-slate-400 mt-0.5">{entry.note}</p>
                </div>
                <span className="text-slate-500 shrink-0">{formatDateTime(entry.timestamp)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Modal isOpen={returnModal} onClose={() => setReturnModal(false)} title="Request Order Return">
        <form onSubmit={handleRequestReturn} className="space-y-4">
          <Textarea
            label="Reason for Return"
            value={returnReason}
            onChange={(e) => setReturnReason(e.target.value)}
            placeholder="Describe the issue (e.g., damaged item, wrong size, defective)..."
            required
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setReturnModal(false)}>Cancel</Button>
            <Button type="submit">Submit Return Request</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default OrderDetail;
