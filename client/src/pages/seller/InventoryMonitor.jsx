import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import { Boxes, AlertTriangle, PackageX, IndianRupee, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import Select from '../../components/Select';
import SearchBar from '../../components/SearchBar';
import Pagination from '../../components/Pagination';
import Loader from '../../components/Loader';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

const InventoryMonitor = () => {
  const [overview, setOverview] = useState(null);
  const [logs, setLogs] = useState([]);
  const [logsPage, setLogsPage] = useState(1);
  const [logsTotalPages, setLogsTotalPages] = useState(1);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [adjustModal, setAdjustModal] = useState(null);
  const [adjustForm, setAdjustForm] = useState({
    quantityChange: '10',
    type: 'restock',
    reorderPoint: '10',
    note: ''
  });

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (lowStockOnly) params.set('lowStockOnly', 'true');
      if (search) params.set('search', search);
      const res = await api.get(`/inventory?${params.toString()}`);
      setOverview(res.data.data);
    } catch {
      toast.error('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  }, [lowStockOnly, search]);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await api.get(`/inventory/logs?page=${logsPage}&limit=10`);
      setLogs(res.data.data || []);
      setLogsTotalPages(res.data.pagination?.totalPages || 1);
    } catch {
      // Ignore
    }
  }, [logsPage]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const openAdjust = (product) => {
    setAdjustModal(product);
    setAdjustForm({
      quantityChange: '10',
      type: 'restock',
      reorderPoint: String(product.reorderPoint ?? 10),
      note: ''
    });
  };

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/inventory/${adjustModal._id}/adjust`, {
        quantityChange: Number(adjustForm.quantityChange),
        type: adjustForm.type,
        reorderPoint: Number(adjustForm.reorderPoint),
        note: adjustForm.note
      });
      toast.success('Stock updated and logged');
      setAdjustModal(null);
      fetchInventory();
      fetchLogs();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Stock adjustment failed');
    }
  };

  const summary = overview?.summary || {};

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              Inventory Monitoring &amp; Stock Logs
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Track stock quantities, reorder thresholds, category valuation, and audit trail
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 px-3 py-2 rounded-lg cursor-pointer">
              <input
                type="checkbox"
                checked={lowStockOnly}
                onChange={(e) => setLowStockOnly(e.target.checked)}
              />
              Low Stock Only
            </label>
            <SearchBar
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU or name..."
              className="w-56"
            />
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <p className="text-xs text-slate-400">Total SKUs</p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{summary.totalSkus || 0}</p>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Total Units</p>
                <p className="text-2xl font-extrabold text-indigo-400 mt-1">{summary.totalUnits || 0}</p>
              </div>
              <Boxes size={20} className="text-indigo-400" />
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Inventory Value</p>
                <p className="text-2xl font-extrabold text-emerald-400 mt-1">
                  {formatCurrency(summary.inventoryValue)}
                </p>
              </div>
              <IndianRupee size={20} className="text-emerald-400" />
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Low Stock</p>
                <p className="text-2xl font-extrabold text-amber-400 mt-1">{summary.lowStockCount || 0}</p>
              </div>
              <AlertTriangle size={20} className="text-amber-400" />
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Out of Stock</p>
                <p className="text-2xl font-extrabold text-red-400 mt-1">{summary.outOfStockCount || 0}</p>
              </div>
              <PackageX size={20} className="text-red-400" />
            </div>
          </Card>
        </div>

        {/* Stock Levels Table */}
        <Card title="Stock Levels & Reorder Points">
          {loading ? (
            <div className="py-12 flex justify-center"><Loader /></div>
          ) : (
            <Table
              headers={['Product', 'SKU', 'Seller', 'Stock', 'Reorder Point', 'Valuation', 'Action']}
              data={overview?.products || []}
              emptyMessage="No inventory items match your filter."
              renderRow={(p) => (
                <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 text-sm">
                  <td className="px-6 py-3.5 font-semibold text-slate-900 dark:text-slate-100">{p.name}</td>
                  <td className="px-6 py-3.5 font-mono text-xs text-slate-400">{p.sku}</td>
                  <td className="px-6 py-3.5 text-xs text-slate-700 dark:text-slate-300">
                    {p.seller?.sellerProfile?.storeName || p.seller?.name || '—'}
                  </td>
                  <td className="px-6 py-3.5">
                    <Badge variant={p.stock === 0 ? 'danger' : p.stock <= p.reorderPoint ? 'warning' : 'success'}>
                      {p.stock} units
                    </Badge>
                  </td>
                  <td className="px-6 py-3.5 text-slate-400">{p.reorderPoint}</td>
                  <td className="px-6 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                    {formatCurrency(p.stock * p.price)}
                  </td>
                  <td className="px-6 py-3.5">
                    <Button size="sm" variant="outline" onClick={() => openAdjust(p)} className="flex items-center gap-1">
                      <RefreshCw size={13} />
                      <span>Adjust</span>
                    </Button>
                  </td>
                </tr>
              )}
            />
          )}
        </Card>

        {/* Category Valuation Report + Stock Logs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card title="Category Valuation Report">
            <div className="space-y-3">
              {(overview?.categoryReport || []).map((c, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                  <div className="flex justify-between font-bold text-slate-900 dark:text-slate-100">
                    <span>{c._id || 'Uncategorized'}</span>
                    <span className="text-emerald-400">{formatCurrency(c.totalValue)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>{c.skuCount} SKUs • {c.totalUnits} units</span>
                    {c.lowStockItems > 0 && (
                      <span className="text-amber-400">{c.lowStockItems} low stock</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Stock Movement Audit Logs" className="lg:col-span-2">
            <Table
              headers={['Date', 'Product', 'Type', 'Change', 'Stock', 'Note']}
              data={logs}
              emptyMessage="No stock logs recorded yet."
              renderRow={(log) => (
                <tr key={log._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 text-xs">
                  <td className="px-4 py-3 text-slate-400 whitespace-nowrap">{formatDateTime(log.createdAt)}</td>
                  <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">{log.product?.name || '—'}</td>
                  <td className="px-4 py-3">
                    <Badge variant={log.type === 'sale' ? 'info' : log.type === 'restock' ? 'success' : 'secondary'}>
                      {log.type}
                    </Badge>
                  </td>
                  <td className={`px-4 py-3 font-bold ${log.quantityChange >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {log.quantityChange >= 0 ? `+${log.quantityChange}` : log.quantityChange}
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                    {log.previousStock} → {log.newStock}
                  </td>
                  <td className="px-4 py-3 text-slate-400">{log.note || log.referenceId || '—'}</td>
                </tr>
              )}
            />
            <Pagination currentPage={logsPage} totalPages={logsTotalPages} onPageChange={setLogsPage} />
          </Card>
        </div>
      </div>

      <Modal
        isOpen={Boolean(adjustModal)}
        onClose={() => setAdjustModal(null)}
        title={`Adjust Stock: ${adjustModal?.name || ''}`}
      >
        <form onSubmit={handleAdjustSubmit} className="space-y-4">
          <p className="text-xs text-slate-400">
            Current stock: <strong className="text-slate-900 dark:text-slate-100">{adjustModal?.stock}</strong> units
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Movement Type"
              value={adjustForm.type}
              onChange={(e) => setAdjustForm({ ...adjustForm, type: e.target.value })}
              options={[
                { value: 'restock', label: 'Restock (+)' },
                { value: 'adjustment', label: 'Inventory Adjustment (+/-)' }
              ]}
            />
            <Input
              label="Quantity Change (+/-)"
              type="number"
              value={adjustForm.quantityChange}
              onChange={(e) => setAdjustForm({ ...adjustForm, quantityChange: e.target.value })}
            />
          </div>
          <Input
            label="Reorder Point Threshold"
            type="number"
            value={adjustForm.reorderPoint}
            onChange={(e) => setAdjustForm({ ...adjustForm, reorderPoint: e.target.value })}
          />
          <Input
            label="Audit Note"
            value={adjustForm.note}
            onChange={(e) => setAdjustForm({ ...adjustForm, note: e.target.value })}
            placeholder="e.g., Supplier batch #402 received"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAdjustModal(null)}>Cancel</Button>
            <Button type="submit">Apply Adjustment</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default InventoryMonitor;
