import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar
} from 'recharts';
import { IndianRupee, ShoppingBag, Users, AlertTriangle, Percent, Package } from 'lucide-react';
import api from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { formatCurrency } from '../../utils/formatters';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics/admin')
      .then((res) => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const kpis = data?.kpis || {};

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">Admin Command Center</h1>
            <p className="text-sm text-slate-400 mt-1">
              Platform-wide GMV, commissions, seller approvals, inventory alerts, and operations
            </p>
          </div>
          <div className="flex gap-2">
            <Link to="/admin/users"><Button size="sm">Users &amp; Sellers</Button></Link>
            <Link to="/admin/orders"><Button variant="outline" size="sm">All Orders</Button></Link>
          </div>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center"><Loader size="lg" /></div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">Platform GMV</p>
                    <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">{formatCurrency(kpis.gmv)}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-indigo-500/15 text-indigo-400"><IndianRupee size={18} /></div>
                </div>
              </Card>
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">Commissions</p>
                    <p className="text-xl font-extrabold text-emerald-400 mt-1">{formatCurrency(kpis.commissionEarned)}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-emerald-500/15 text-emerald-400"><Percent size={18} /></div>
                </div>
              </Card>
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">Total Orders</p>
                    <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">{kpis.totalOrders || 0}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-sky-500/15 text-sky-400"><ShoppingBag size={18} /></div>
                </div>
              </Card>
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">Catalog SKUs</p>
                    <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">{kpis.totalProducts || 0}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-violet-500/15 text-violet-400"><Package size={18} /></div>
                </div>
              </Card>
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">Pending Sellers</p>
                    <p className="text-xl font-extrabold text-amber-400 mt-1">{kpis.pendingSellersCount || 0}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-amber-500/15 text-amber-400"><Users size={18} /></div>
                </div>
              </Card>
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">Low Stock</p>
                    <p className="text-xl font-extrabold text-rose-400 mt-1">{kpis.lowStockAlerts || 0}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-rose-500/15 text-rose-400"><AlertTriangle size={18} /></div>
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card title="GMV & Commission Trend">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data?.dailySales || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                      <Area type="monotone" dataKey="gmv" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} name="GMV" />
                      <Area type="monotone" dataKey="commission" stroke="#10b981" fill="#10b981" fillOpacity={0.2} name="Commission" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card title="Revenue by Category">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data?.categoryRevenue || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                      <Bar dataKey="revenue" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card title="Top Performing Sellers">
                <div className="space-y-3">
                  {(data?.topSellers || []).map((s) => (
                    <div key={s._id} className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80 pb-2.5 last:border-0 text-sm">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{s.storeName || s.name}</p>
                        <p className="text-xs text-slate-400">{s.unitsSold} units sold</p>
                      </div>
                      <span className="font-bold text-emerald-400">{formatCurrency(s.revenue)}</span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card
                title="Global Low-Stock Alerts"
                action={<Link to="/admin/inventory"><Button size="sm" variant="outline">View Inventory</Button></Link>}
              >
                <div className="space-y-3">
                  {(data?.lowStockProducts || []).map((p) => (
                    <div key={p._id} className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80 pb-2.5 last:border-0 text-sm">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{p.name}</p>
                        <p className="text-xs text-slate-400">
                          {p.seller?.sellerProfile?.storeName || p.seller?.name} • SKU: {p.sku}
                        </p>
                      </div>
                      <Badge variant={p.stock === 0 ? 'danger' : 'warning'}>
                        {p.stock === 0 ? 'Out of Stock' : `${p.stock} left`}
                      </Badge>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
