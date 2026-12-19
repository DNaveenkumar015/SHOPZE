import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Badge from '../../components/Badge';
import Loader from '../../components/Loader';
import { formatCurrency, formatDate } from '../../utils/formatters';

const SellerPayouts = () => {
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/payouts')
      .then((res) => setPayouts(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalPaid = payouts.filter((p) => p.status === 'paid').reduce((s, p) => s + p.netAmount, 0);
  const totalPending = payouts.filter((p) => p.status !== 'paid' && p.status !== 'rejected').reduce((s, p) => s + p.netAmount, 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">Earnings &amp; Payouts</h1>
          <p className="text-sm text-slate-400 mt-1">Track platform commissions and settlement payouts</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card>
            <p className="text-xs text-slate-400">Total Settled Payouts</p>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1">{formatCurrency(totalPaid)}</p>
          </Card>
          <Card>
            <p className="text-xs text-slate-400">Pending Settlement</p>
            <p className="text-2xl font-extrabold text-amber-400 mt-1">{formatCurrency(totalPending)}</p>
          </Card>
        </div>

        <Card title="Payout History">
          {loading ? (
            <div className="py-12 flex justify-center"><Loader /></div>
          ) : (
            <Table
              headers={['Cycle', 'Gross Sales', 'Commission', 'Net Payout', 'Status', 'Reference', 'Date']}
              data={payouts}
              emptyMessage="No payouts recorded yet."
              renderRow={(p) => (
                <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 text-sm">
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-slate-100">{p.periodLabel}</td>
                  <td className="px-6 py-4 text-slate-700 dark:text-slate-300">{formatCurrency(p.grossAmount)}</td>
                  <td className="px-6 py-4 text-rose-400">-{formatCurrency(p.commissionDeducted)}</td>
                  <td className="px-6 py-4 font-bold text-emerald-400">{formatCurrency(p.netAmount)}</td>
                  <td className="px-6 py-4">
                    <Badge variant={p.status === 'paid' ? 'success' : p.status === 'rejected' ? 'danger' : 'warning'}>
                      {p.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-400">{p.referenceCode || '—'}</td>
                  <td className="px-6 py-4 text-xs text-slate-400">{formatDate(p.createdAt)}</td>
                </tr>
              )}
            />
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default SellerPayouts;
