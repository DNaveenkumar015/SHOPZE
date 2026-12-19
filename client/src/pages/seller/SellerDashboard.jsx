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
import { IndianRupee, ShoppingBag, Package, AlertTriangle, Wallet, TrendingUp } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { formatCurrency } from '../../utils/formatters';

const SellerDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics/seller')
      .then((res) => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const kpis = data?.kpis || {};
  const approval = user?.sellerProfile?.approvalStatus;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              {user?.sellerProfile?.storeName || 'Seller Dashboard'}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Monitor sales performance, inventory health, and order fulfillment
            </p>
          </div>
          <div className="flex gap-2">
            <Link to="/seller/products">
              <Button size="sm">Manage Products</Button>
            </Link>
            <Link to="/seller/inventory">
              <Button variant="outline" size="sm">Inventory &amp; Logs</Button>
            </Link>
          </div>
        </div>

        {approval && approval !== 'approved' && (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-sm">
            Seller approval status: <strong className="uppercase">{approval}</strong>. You can list products once an administrator approves your store.
          </div>
        )}

        {loading ? (
          <div className="py-20 flex justify-center">
            <Loader size="lg" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">Gross Revenue</p>
                    <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">{formatCurrency(kpis.grossRevenue)}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-indigo-500/15 text-indigo-400"><IndianRupee size={18} /></div>
                </div>
              </Card>
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">Net Earnings</p>
                    <p className="text-xl font-extrabold text-emerald-400 mt-1">{formatCurrency(kpis.netEarnings)}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-emerald-500/15 text-emerald-400"><TrendingUp size={18} /></div>
                </div>
              </Card>
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">Orders</p>
                    <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">{kpis.totalOrders || 0}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-sky-500/15 text-sky-400"><ShoppingBag size={18} /></div>
                </div>
              </Card>
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">Products</p>
                    <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">{kpis.totalProducts || 0}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-violet-500/15 text-violet-400"><Package size={18} /></div>
                </div>
              </Card>
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">Low Stock</p>
                    <p className="text-xl font-extrabold text-amber-400 mt-1">{kpis.lowStockCount || 0}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-amber-500/15 text-amber-400"><AlertTriangle size={18} /></div>
                </div>
              </Card>
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">Paid Out</p>
                    <p className="text-xl font-extrabold text-slate-800 dark:text-slate-200 mt-1">{formatCurrency(kpis.totalPaidOut)}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-teal-500/15 text-teal-400"><Wallet size={18} /></div>
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card title="Revenue Trend">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data?.revenueTrend || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                      />
                      <Area type="monotone" dataKey="revenue" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card title="Orders by Status">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data?.ordersByStatus || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="status" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                      />
                      <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card title="Top Selling Products">
                <div className="space-y-3">
                  {(data?.topProducts || []).map((p) => (
                    <div key={p._id} className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80 pb-2.5 last:border-0 text-sm">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{p.name}</p>
                        <p className="text-xs text-slate-400">SKU: {p.sku} • {p.totalSold} sold</p>
                      </div>
                      <span className="font-bold text-indigo-400">{formatCurrency(p.price)}</span>
                    </div>
                  ))}
                  {(data?.topProducts || []).length === 0 && (
                    <p className="text-sm text-slate-500">No products yet.</p>
                  )}
                </div>
              </Card>

              <Card
                title="Low-Stock Alerts"
                action={
                  <Link to="/seller/inventory">
                    <Button size="sm" variant="outline">Restock</Button>
                  </Link>
                }
              >
                <div className="space-y-3">
                  {(data?.lowStockProducts || []).map((p) => (
                    <div key={p._id} className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80 pb-2.5 last:border-0 text-sm">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{p.name}</p>
                        <p className="text-xs text-slate-400">Reorder point: {p.reorderPoint}</p>
                      </div>
                      <Badge variant={p.stock === 0 ? 'danger' : 'warning'}>
                        {p.stock === 0 ? 'Out of Stock' : `${p.stock} left`}
                      </Badge>
                    </div>
                  ))}
                  {(data?.lowStockProducts || []).length === 0 && (
                    <p className="text-sm text-emerald-400">All products are adequately stocked.</p>
                  )}
                </div>
              </Card>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default SellerDashboard;
