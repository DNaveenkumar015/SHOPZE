import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import SearchBar from '../../components/SearchBar';
import Select from '../../components/Select';
import Loader from '../../components/Loader';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (roleFilter) params.set('role', roleFilter);
      if (search) params.set('search', search);
      const res = await api.get(`/admin/users?${params.toString()}`);
      setUsers(res.data.data || []);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const toggleActive = async (u) => {
    try {
      await api.put(`/admin/users/${u._id}`, { isActive: !u.isActive });
      toast.success(`User ${u.isActive ? 'deactivated' : 'activated'}`);
      loadUsers();
    } catch {
      toast.error('Action failed');
    }
  };

  const updateSeller = async (sellerId, approvalStatus, commissionRate) => {
    try {
      await api.put(`/admin/sellers/${sellerId}`, { approvalStatus, commissionRate });
      toast.success(`Seller ${approvalStatus}`);
      loadUsers();
    } catch {
      toast.error('Failed to update seller');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">Users &amp; Seller Approvals</h1>
            <p className="text-sm text-slate-400 mt-1">
              Manage customers, approve sellers, set commission rates, and monitor delivery partners
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Select
              value={roleFilter}
              placeholder="All Roles"
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-40"
              options={[
                { value: 'customer', label: 'Customers' },
                { value: 'seller', label: 'Sellers' },
                { value: 'delivery', label: 'Delivery' },
                { value: 'admin', label: 'Admins' }
              ]}
            />
            <SearchBar
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email..."
              className="w-60"
            />
          </div>
        </div>

        <Card>
          {loading ? (
            <div className="py-12 flex justify-center"><Loader /></div>
          ) : (
            <Table
              headers={['User', 'Role', 'Store / Zone', 'Status', 'Actions']}
              data={users}
              renderRow={(u) => (
                <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 text-sm">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">{u.name}</div>
                    <div className="text-xs text-slate-400">{u.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant="primary" className="capitalize">{u.role}</Badge>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-700 dark:text-slate-300">
                    {u.role === 'seller' ? (
                      <div>
                        <div className="font-semibold">{u.sellerProfile?.storeName || '—'}</div>
                        <div className="text-slate-400">
                          Approval: <span className="uppercase font-bold">{u.sellerProfile?.approvalStatus}</span> • Comm: {u.sellerProfile?.commissionRate ?? 10}%
                        </div>
                      </div>
                    ) : u.role === 'delivery' ? (
                      <div>{u.deliveryProfile?.vehicleType} • {u.deliveryProfile?.zone}</div>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={u.isActive ? 'success' : 'danger'}>
                      {u.isActive ? 'Active' : 'Suspended'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {u.role === 'seller' && u.sellerProfile?.approvalStatus !== 'approved' && (
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() => updateSeller(u._id, 'approved', u.sellerProfile?.commissionRate ?? 10)}
                        >
                          Approve
                        </Button>
                      )}
                      {u.role === 'seller' && u.sellerProfile?.approvalStatus === 'pending' && (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => updateSeller(u._id, 'rejected')}
                        >
                          Reject
                        </Button>
                      )}
                      {u.role !== 'admin' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleActive(u)}
                        >
                          {u.isActive ? 'Suspend' : 'Activate'}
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
    </DashboardLayout>
  );
};

export default AdminUsers;
