import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Loader from '../../components/Loader';
import { formatCurrency } from '../../utils/formatters';

const AdminCatalog = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [catForm, setCatForm] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(true);

  const loadCatalog = async () => {
    setLoading(true);
    try {
      const [catRes, prodRes] = await Promise.all([
        api.get('/categories?all=true'),
        api.get('/products?includeInactive=true&limit=50')
      ]);
      setCategories(catRes.data.data || []);
      setProducts(prodRes.data.data || []);
    } catch {
      toast.error('Failed to load catalog');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/categories', catForm);
      setCatForm({ name: '', description: '' });
      toast.success('Category added');
      loadCatalog();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add category');
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await api.delete(`/categories/${id}`);
      toast.info('Category deleted');
      loadCatalog();
    } catch {
      toast.error('Could not delete category');
    }
  };

  const toggleProductFlag = async (p, field) => {
    try {
      await api.put(`/products/${p._id}`, { [field]: !p[field] });
      toast.success('Product updated');
      loadCatalog();
    } catch {
      toast.error('Update failed');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">Catalog &amp; Categories</h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage marketplace categories, featured products, and listing visibility
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card title="Add Category">
            <form onSubmit={handleCreateCategory} className="space-y-3">
              <Input
                label="Category Name"
                value={catForm.name}
                onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                placeholder="e.g., Smart Home"
                required
              />
              <Input
                label="Description"
                value={catForm.description}
                onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                placeholder="Short category summary"
              />
              <Button type="submit" size="sm" className="flex items-center gap-1.5">
                <Plus size={14} />
                <span>Create Category</span>
              </Button>
            </form>
          </Card>

          <Card title="Categories" className="lg:col-span-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {categories.map((c) => (
                <div key={c._id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm text-slate-900 dark:text-slate-100">{c.name}</p>
                    <p className="text-xs text-slate-400">{c.description || c.slug}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(c._id)}
                    className="p-1.5 text-slate-400 hover:text-red-400"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card title="All Marketplace Products">
          {loading ? (
            <div className="py-12 flex justify-center"><Loader /></div>
          ) : (
            <Table
              headers={['Product', 'Seller', 'Category', 'Price', 'Stock', 'Visibility', 'Featured']}
              data={products}
              renderRow={(p) => (
                <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 text-sm">
                  <td className="px-6 py-3.5 font-semibold text-slate-900 dark:text-slate-100">{p.name}</td>
                  <td className="px-6 py-3.5 text-xs text-slate-400">
                    {p.seller?.sellerProfile?.storeName || p.seller?.name}
                  </td>
                  <td className="px-6 py-3.5 text-xs text-slate-700 dark:text-slate-300">{p.category?.name}</td>
                  <td className="px-6 py-3.5 font-bold text-slate-900 dark:text-slate-100">{formatCurrency(p.price)}</td>
                  <td className="px-6 py-3.5">
                    <Badge variant={p.stock <= p.reorderPoint ? 'warning' : 'success'}>{p.stock}</Badge>
                  </td>
                  <td className="px-6 py-3.5">
                    <Button size="sm" variant={p.isActive ? 'success' : 'secondary'} onClick={() => toggleProductFlag(p, 'isActive')}>
                      {p.isActive ? 'Active' : 'Hidden'}
                    </Button>
                  </td>
                  <td className="px-6 py-3.5">
                    <Button size="sm" variant={p.isFeatured ? 'primary' : 'outline'} onClick={() => toggleProductFlag(p, 'isFeatured')}>
                      {p.isFeatured ? 'Featured' : 'Standard'}
                    </Button>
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

export default AdminCatalog;
