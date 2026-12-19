import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Plus, Edit2, Trash2, Upload } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Textarea from '../../components/Textarea';
import ConfirmDialog from '../../components/ConfirmDialog';
import Loader from '../../components/Loader';
import { formatCurrency } from '../../utils/formatters';

const EMPTY_FORM = {
  name: '',
  sku: '',
  description: '',
  brand: '',
  category: '',
  price: '',
  compareAtPrice: '',
  stock: '0',
  reorderPoint: '10',
  imageUrl: '',
  isFeatured: false,
  variants: []
};

const SellerProducts = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteId, setDeleteId] = useState(null);
  const [uploading, setUploading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get(`/products?seller=${user._id}&includeInactive=true&limit=50`),
        api.get('/categories')
      ]);
      setProducts(prodRes.data.data || []);
      setCategories(catRes.data.data || []);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) loadData();
  }, [user]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      sku: p.sku,
      description: p.description,
      brand: p.brand || '',
      category: p.category?._id || p.category || '',
      price: String(p.price),
      compareAtPrice: String(p.compareAtPrice || ''),
      stock: String(p.stock),
      reorderPoint: String(p.reorderPoint ?? 10),
      imageUrl: p.images?.[0] || '',
      isFeatured: Boolean(p.isFeatured),
      variants: p.variants || []
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    setUploading(true);
    try {
      const res = await api.post('/products/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setForm((prev) => ({ ...prev, imageUrl: res.data.url }));
      toast.success('Image uploaded');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const addVariantRow = () => {
    setForm((prev) => ({
      ...prev,
      variants: [...prev.variants, { name: 'Option', value: '', sku: `${prev.sku}-V${prev.variants.length + 1}`, price: Number(prev.price || 0), stock: 5 }]
    }));
  };

  const updateVariant = (idx, key, value) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === idx ? { ...v, [key]: value } : v))
    }));
  };

  const removeVariant = (idx) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== idx)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      sku: form.sku,
      description: form.description,
      brand: form.brand || user?.sellerProfile?.storeName || 'ShopEZ',
      category: form.category,
      price: Number(form.price),
      compareAtPrice: Number(form.compareAtPrice || 0),
      stock: Number(form.stock),
      reorderPoint: Number(form.reorderPoint),
      images: form.imageUrl ? [form.imageUrl] : [],
      isFeatured: form.isFeatured,
      variants: form.variants.map((v) => ({
        name: v.name,
        value: v.value,
        sku: v.sku,
        price: Number(v.price),
        stock: Number(v.stock)
      }))
    };

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/products', payload);
        toast.success('Product created');
      }
      setModalOpen(false);
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save product');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/products/${deleteId}`);
      toast.info('Product deleted');
      setDeleteId(null);
      loadData();
    } catch {
      toast.error('Failed to delete product');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">My Products</h1>
            <p className="text-sm text-slate-400 mt-1">
              Manage pricing, SKUs, product variants, and reorder thresholds
            </p>
          </div>
          <Button onClick={openCreate} className="flex items-center gap-2">
            <Plus size={16} />
            <span>Add Product</span>
          </Button>
        </div>

        <Card>
          {loading ? (
            <div className="py-12 flex justify-center"><Loader /></div>
          ) : (
            <Table
              headers={['Product', 'SKU', 'Category', 'Price', 'Stock', 'Status', 'Actions']}
              data={products}
              emptyMessage="No products listed yet. Click Add Product to get started."
              renderRow={(p) => (
                <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 text-sm">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">{p.name}</div>
                    <div className="text-xs text-slate-500">{p.variants?.length || 0} variant(s)</div>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-700 dark:text-slate-300">{p.sku}</td>
                  <td className="px-6 py-4 text-slate-700 dark:text-slate-300">{p.category?.name || '—'}</td>
                  <td className="px-6 py-4 font-bold text-slate-900 dark:text-slate-100">{formatCurrency(p.price)}</td>
                  <td className="px-6 py-4">
                    <Badge variant={p.stock === 0 ? 'danger' : p.stock <= p.reorderPoint ? 'warning' : 'success'}>
                      {p.stock} units
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={p.isActive ? 'primary' : 'secondary'}>
                      {p.isActive ? 'Active' : 'Hidden'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(p._id)}
                        className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-red-600 dark:hover:text-red-400"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            />
          )}
        </Card>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Product' : 'Add New Product'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Product Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <Input
              label="SKU"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
              disabled={Boolean(editingId)}
              required
            />
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              options={categories.map((c) => ({ value: c._id, label: c.name }))}
              required
            />
            <Input
              label="Brand"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
            />
            <Input
              label="Price (₹)"
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
            />
            <Input
              label="Compare-At Price (₹)"
              type="number"
              value={form.compareAtPrice}
              onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
            />
            <Input
              label="Stock Quantity"
              type="number"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              required
            />
            <Input
              label="Reorder Point"
              type="number"
              value={form.reorderPoint}
              onChange={(e) => setForm({ ...form, reorderPoint: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <Input
              label="Product Image URL"
              className="sm:col-span-2"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://... or upload an image"
            />
            <label className="cursor-pointer inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <Upload size={14} />
              <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
          </div>

          <Textarea
            label="Description"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />

          {/* Variants */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Product Variants (Optional)
              </span>
              <Button type="button" size="sm" variant="outline" onClick={addVariantRow}>
                + Add Variant
              </Button>
            </div>
            {form.variants.map((v, idx) => (
              <div key={idx} className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-center">
                <Input
                  placeholder="Type (Color/Size)"
                  value={v.name}
                  onChange={(e) => updateVariant(idx, 'name', e.target.value)}
                />
                <Input
                  placeholder="Value (Black/L)"
                  value={v.value}
                  onChange={(e) => updateVariant(idx, 'value', e.target.value)}
                />
                <Input
                  placeholder="Variant SKU"
                  value={v.sku}
                  onChange={(e) => updateVariant(idx, 'sku', e.target.value)}
                />
                <Input
                  type="number"
                  placeholder="Price"
                  value={v.price}
                  onChange={(e) => updateVariant(idx, 'price', e.target.value)}
                />
                <div className="flex items-center gap-1">
                  <Input
                    type="number"
                    placeholder="Stock"
                    value={v.stock}
                    onChange={(e) => updateVariant(idx, 'stock', e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeVariant(idx)}
                    className="p-2 text-red-400 hover:text-red-300"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editingId ? 'Save Changes' : 'Create Product'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        title="Delete Product"
        message="Are you sure you want to permanently remove this product from the catalog?"
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </DashboardLayout>
  );
};

export default SellerProducts;
