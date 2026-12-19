import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { MapPin, Trash2, Plus, KeyRound } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Input from '../components/Input';
import Textarea from '../components/Textarea';
import Button from '../components/Button';
import Badge from '../components/Badge';

const Profile = () => {
  const { user, refreshUser } = useAuth();
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    storeName: user?.sellerProfile?.storeName || '',
    description: user?.sellerProfile?.description || '',
    gstNumber: user?.sellerProfile?.gstNumber || '',
    vehicleType: user?.deliveryProfile?.vehicleType || '',
    vehicleNumber: user?.deliveryProfile?.vehicleNumber || '',
    zone: user?.deliveryProfile?.zone || ''
  });

  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    postalCode: ''
  });

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', {
        name: profileForm.name,
        phone: profileForm.phone,
        sellerProfile:
          user?.role === 'seller'
            ? {
                storeName: profileForm.storeName,
                description: profileForm.description,
                gstNumber: profileForm.gstNumber
              }
            : undefined,
        deliveryProfile:
          user?.role === 'delivery'
            ? {
                vehicleType: profileForm.vehicleType,
                vehicleNumber: profileForm.vehicleNumber,
                zone: profileForm.zone
              }
            : undefined
      });
      await refreshUser();
      toast.success('Profile updated!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/password', pwdForm);
      setPwdForm({ currentPassword: '', newPassword: '' });
      toast.success('Password updated!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update password');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/addresses', addrForm);
      await refreshUser();
      setAddrForm({
        label: 'Home',
        fullName: user?.name || '',
        phone: user?.phone || '',
        street: '',
        city: '',
        state: '',
        postalCode: ''
      });
      toast.success('Address added');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add address');
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      await api.delete(`/auth/addresses/${addressId}`);
      await refreshUser();
      toast.info('Address deleted');
    } catch {
      toast.error('Failed to delete address');
    }
  };

  const handleSetDefault = async (addressId) => {
    try {
      await api.put(`/auth/addresses/${addressId}/default`);
      await refreshUser();
      toast.success('Default address updated');
    } catch {
      toast.error('Failed to update default address');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">My Account</h1>
            <p className="text-sm text-slate-400 mt-1">
              Manage profile, role details, addresses, and security
            </p>
          </div>
          <Badge variant="primary" className="capitalize">{user?.role}</Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Profile Details">
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <Input
                label="Full Name"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                required
              />
              <Input
                label="Phone Number"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              />

              {user?.role === 'seller' && (
                <>
                  <Input
                    label="Store Name"
                    value={profileForm.storeName}
                    onChange={(e) => setProfileForm({ ...profileForm, storeName: e.target.value })}
                  />
                  <Input
                    label="GST Number"
                    value={profileForm.gstNumber}
                    onChange={(e) => setProfileForm({ ...profileForm, gstNumber: e.target.value })}
                  />
                  <Textarea
                    label="Store Description"
                    rows={2}
                    value={profileForm.description}
                    onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })}
                  />
                </>
              )}

              {user?.role === 'delivery' && (
                <>
                  <Input
                    label="Vehicle Type"
                    value={profileForm.vehicleType}
                    onChange={(e) => setProfileForm({ ...profileForm, vehicleType: e.target.value })}
                  />
                  <Input
                    label="Vehicle Number"
                    value={profileForm.vehicleNumber}
                    onChange={(e) => setProfileForm({ ...profileForm, vehicleNumber: e.target.value })}
                  />
                  <Input
                    label="Assigned Zone"
                    value={profileForm.zone}
                    onChange={(e) => setProfileForm({ ...profileForm, zone: e.target.value })}
                  />
                </>
              )}

              <Button type="submit">Save Profile</Button>
            </form>
          </Card>

          <Card title="Security & Password">
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <Input
                label="Current Password"
                type="password"
                value={pwdForm.currentPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                required
              />
              <Input
                label="New Password (min 6 chars)"
                type="password"
                value={pwdForm.newPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                required
              />
              <Button type="submit" variant="secondary" className="flex items-center gap-2">
                <KeyRound size={15} />
                <span>Update Password</span>
              </Button>
            </form>
          </Card>
        </div>

        <Card title="Saved Shipping Addresses">
          <div className="space-y-6">
            {(user?.addresses || []).length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {user.addresses.map((addr) => (
                  <div
                    key={addr._id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-indigo-400 uppercase flex items-center gap-1">
                          <MapPin size={12} /> {addr.label}
                        </span>
                        {addr.isDefault && <Badge variant="success">Default</Badge>}
                      </div>
                      <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">{addr.fullName}</p>
                      <p className="text-xs text-slate-400">
                        {addr.street}, {addr.city}, {addr.state} - {addr.postalCode}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">{addr.phone}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                      {!addr.isDefault ? (
                        <button
                          type="button"
                          onClick={() => handleSetDefault(addr._id)}
                          className="text-xs text-indigo-400 hover:underline"
                        >
                          Set as Default
                        </button>
                      ) : (
                        <span className="text-xs text-slate-500">Primary</span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr._id)}
                        className="text-slate-400 hover:text-red-400"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddAddress} className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-3">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Plus size={15} /> Add New Address
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  label="Label"
                  value={addrForm.label}
                  onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                />
                <Input
                  label="Full Name"
                  value={addrForm.fullName}
                  onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                  required
                />
                <Input
                  label="Phone"
                  value={addrForm.phone}
                  onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                  required
                />
                <Input
                  label="Street"
                  className="sm:col-span-3"
                  value={addrForm.street}
                  onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
                  required
                />
                <Input
                  label="City"
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  required
                />
                <Input
                  label="State"
                  value={addrForm.state}
                  onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                  required
                />
                <Input
                  label="Postal Code"
                  value={addrForm.postalCode}
                  onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                  required
                />
              </div>
              <Button type="submit" size="sm">Add Address</Button>
            </form>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
