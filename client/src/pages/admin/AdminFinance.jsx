import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Trash2 } from 'lucide-react';
import api from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Loader from '../../components/Loader';
import { formatCurrency } from '../../utils/formatters';

const AdminFinance = () => {
  const [payouts, setPayouts] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [banners, setBanners] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const [payoutForm, setPayoutForm] = useState({ sellerId: '', grossAmount: '', periodLabel: 'Dec 2026 - Cycle 2', note: '' });
  const [bannerForm, setBannerForm] = useState({ title: '', subtitle: '', image: '', ctaText: 'Shop Now', ctaLink: '/shop', position: 'hero' });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [payRes, userRes, banRes, setRes] = await Promise.all([
        api.get('/admin/payouts'),
        api.get('/admin/users?role=seller'),
        api.get('/admin/banners'),
        api.get('/admin/settings')
      ]);
      const sellerList = userRes.data.data || [];
      setPayouts(payRes.data.data || []);
      setSellers(sellerList);
      setBanners(banRes.data.data || []);
      setSettings(setRes.data.data);
      if (sellerList[0]) {
        setPayoutForm((prev) => ({ ...prev, sellerId: prev.sellerId || sellerList[0]._id }));
      }
    } catch {
      toast.error('Failed to load finance & settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreatePayout = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/payouts', payoutForm);
      toast.success('Payout scheduled');
      setPayoutForm((prev) => ({ ...prev, grossAmount: '', note: '' }));
      loadAll();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not create payout');
    }
  };

  const handlePayoutStatus = async (id, status) => {
    try {
      await api.put(`/admin/payouts/${id}`, {
        status,
        referenceCode: status === 'paid' ? `PAY-${Date.now().toString().slice(-6)}` : ''
      });
      toast.success(`Payout marked ${status}`);
      loadAll();
    } catch {
      toast.error('Failed to update payout');
    }
  };

  const handleCreateBanner = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/banners', bannerForm);
      setBannerForm({ title: '', subtitle: '', image: '', ctaText: 'Shop Now', ctaLink: '/shop', position: 'hero' });
      toast.success('Banner created');
      loadAll();
    } catch {
      toast.error('Failed to create banner');
    }
  };

  const handleDeleteBanner = async (id) => {
    try {
      await api.delete(`/admin/banners/${id}`);
      toast.info('Banner removed');
      loadAll();
    } catch {
      toast.error('Failed to delete banner');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.put('/admin/settings', settings);
      toast.success('Platform settings saved');
    } catch {
      toast.error('Failed to save settings');
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-20 flex justify-center"><Loader size="lg" /></div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
            Commissions, Payouts, Banners &amp; Settings
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage seller settlements, storefront promotional banners, and global tax/commission rules
          </p>
        </div>

        {/* Payouts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card title="Generate Seller Payout">
            <form onSubmit={handleCreatePayout} className="space-y-3">
              <Select
                label="Seller"
                value={payoutForm.sellerId}
                onChange={(e) => setPayoutForm({ ...payoutForm, sellerId: e.target.value })}
                options={sellers.map((s) => ({
                  value: s._id,
                  label: s.sellerProfile?.storeName || s.name
                }))}
                required
              />
              <Input
                label="Gross Amount (₹) (Leave blank to auto-sum delivered)"
                type="number"
                value={payoutForm.grossAmount}
                onChange={(e) => setPayoutForm({ ...payoutForm, grossAmount: e.target.value })}
              />
              <Input
                label="Period Label"
                value={payoutForm.periodLabel}
                onChange={(e) => setPayoutForm({ ...payoutForm, periodLabel: e.target.value })}
                required
              />
              <Button type="submit" size="sm">Queue Payout</Button>
            </form>
          </Card>

          <Card title="Payout Ledger" className="lg:col-span-2">
            <Table
              headers={['Seller', 'Period', 'Gross', 'Comm', 'Net', 'Status', 'Action']}
              data={payouts}
              renderRow={(p) => (
                <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 text-xs">
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                    {p.seller?.sellerProfile?.storeName || p.seller?.name}
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{p.periodLabel}</td>
                  <td className="px-4 py-3">{formatCurrency(p.grossAmount)}</td>
                  <td className="px-4 py-3 text-rose-400">-{formatCurrency(p.commissionDeducted)}</td>
                  <td className="px-4 py-3 font-bold text-emerald-400">{formatCurrency(p.netAmount)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={p.status === 'paid' ? 'success' : p.status === 'rejected' ? 'danger' : 'warning'}>
                      {p.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {p.status === 'pending' && (
                      <div className="flex gap-1.5">
                        <Button size="sm" variant="success" onClick={() => handlePayoutStatus(p._id, 'paid')}>
                          Mark Paid
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => handlePayoutStatus(p._id, 'rejected')}>
                          Reject
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              )}
            />
          </Card>
        </div>

        {/* Banners & Platform Settings */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Storefront Banners">
            <form onSubmit={handleCreateBanner} className="space-y-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <Input
                label="Banner Title"
                value={bannerForm.title}
                onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                required
              />
              <Input
                label="Subtitle"
                value={bannerForm.subtitle}
                onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Image URL"
                  value={bannerForm.image}
                  onChange={(e) => setBannerForm({ ...bannerForm, image: e.target.value })}
                />
                <Select
                  label="Position"
                  value={bannerForm.position}
                  onChange={(e) => setBannerForm({ ...bannerForm, position: e.target.value })}
                  options={[
                    { value: 'hero', label: 'Hero' },
                    { value: 'promo', label: 'Promo' }
                  ]}
                />
              </div>
              <Button type="submit" size="sm">Add Banner</Button>
            </form>

            <div className="space-y-2 mt-4">
              {banners.map((b) => (
                <div key={b._id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{b.title}</span>
                    <span className="ml-2 text-indigo-400 uppercase">[{b.position}]</span>
                  </div>
                  <button type="button" onClick={() => handleDeleteBanner(b._id)} className="text-slate-400 hover:text-red-400">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </Card>

          {settings && (
            <Card title="Platform Settings">
              <form onSubmit={handleSaveSettings} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Platform Name"
                    value={settings.platformName}
                    onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                  />
                  <Input
                    label="Support Email"
                    value={settings.supportEmail}
                    onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                  />
                  <Input
                    label="Default Commission (%)"
                    type="number"
                    value={settings.defaultCommissionRate}
                    onChange={(e) => setSettings({ ...settings, defaultCommissionRate: Number(e.target.value) })}
                  />
                  <Input
                    label="Tax Rate (%)"
                    type="number"
                    value={settings.taxRate}
                    onChange={(e) => setSettings({ ...settings, taxRate: Number(e.target.value) })}
                  />
                  <Input
                    label="Shipping Fee (₹)"
                    type="number"
                    value={settings.shippingFee}
                    onChange={(e) => setSettings({ ...settings, shippingFee: Number(e.target.value) })}
                  />
                  <Input
                    label="Free Shipping Above (₹)"
                    type="number"
                    value={settings.freeShippingThreshold}
                    onChange={(e) => setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })}
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 pt-1">
                  <input
                    type="checkbox"
                    checked={Boolean(settings.allowSellerAutoApprove)}
                    onChange={(e) => setSettings({ ...settings, allowSellerAutoApprove: e.target.checked })}
                  />
                  Auto-approve new seller registrations
                </label>
                <Button type="submit" size="sm">Save Settings</Button>
              </form>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminFinance;
