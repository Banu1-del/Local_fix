'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge, VerifiedBadge } from '@/components/ui/Badge';
import { RatingStars } from '@/components/ui/RatingStars';
import { Modal } from '@/components/ui/Modal';
import { IBooking, IService, IProvider } from '@/lib/types';
import {
  Wrench,
  CheckCircle2,
  XCircle,
  CheckCheck,
  Plus,
  Edit,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  Star,
  DollarSign,
  UserCheck,
  Building,
} from 'lucide-react';

export default function ProviderDashboardPage() {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'requests' | 'services' | 'profile'>('requests');

  const [bookings, setBookings] = useState<IBooking[]>([]);
  const [services, setServices] = useState<IService[]>([]);
  const [providerProfile, setProviderProfile] = useState<IProvider | null>(null);
  const [loading, setLoading] = useState(true);

  // Service Modal state
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<IService | null>(null);
  const [serviceForm, setServiceForm] = useState({
    title: '',
    category: 'Plumbing',
    description: '',
    price: '',
    priceUnit: 'flat rate',
    duration: '1-2 hours',
  });

  // Profile Edit form
  const [profileForm, setProfileForm] = useState({
    businessName: '',
    bio: '',
    responseTime: '~30 mins',
    categoriesServed: 'Plumbing',
    serviceAreas: 'Austin',
    avatarUrl: '',
  });

  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchProviderData = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch current me with provider details
      const meRes = await fetch('/api/auth/me');
      const meData = await meRes.json();
      if (meData.user?.providerProfile) {
        setProviderProfile(meData.user.providerProfile);
        setProfileForm({
          businessName: meData.user.providerProfile.businessName || '',
          bio: meData.user.providerProfile.bio || '',
          responseTime: meData.user.providerProfile.responseTime || '~30 mins',
          categoriesServed: meData.user.providerProfile.categoriesServed?.join(', ') || 'Plumbing',
          serviceAreas: meData.user.providerProfile.serviceAreas?.join(', ') || 'Austin',
          avatarUrl: meData.user.providerProfile.avatarUrl || '',
        });

        // Fetch services for this provider
        const provRes = await fetch(`/api/providers/${meData.user.providerProfile._id}`);
        if (provRes.ok) {
          const provData = await provRes.json();
          setServices(provData.provider.services || []);
        }
      }

      // Fetch bookings for this provider
      const bRes = await fetch('/api/bookings');
      if (bRes.ok) {
        const bData = await bRes.json();
        setBookings(bData.bookings || []);
      }
    } catch (err) {
      console.error('Error loading provider dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchProviderData();
    }
  }, [user, fetchProviderData]);

  if (authLoading) {
    return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-gray-500">Loading auth...</div>;
  }

  if (!user || user.role !== 'PROVIDER') {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-heading font-bold text-2xl text-[#1b2a32]">Provider Account Required</h2>
        <p className="text-xs text-gray-600">You must be logged in as an independent provider to access this hub.</p>
        <Link href="/register?role=PROVIDER">
          <Button variant="primary" size="md">
            Register as Provider
          </Button>
        </Link>
      </div>
    );
  }

  // Action: Update Booking Status
  const handleUpdateStatus = async (bookingId: string, status: 'ACCEPTED' | 'REJECTED' | 'COMPLETED') => {
    setActionLoading(bookingId);
    try {
      const res = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        fetchProviderData();
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setActionLoading(null);
    }
  };

  // Action: Create or Update Service
  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingService ? `/api/services/${editingService._id}` : '/api/services';
      const method = editingService ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...serviceForm,
          price: Number(serviceForm.price),
        }),
      });

      if (res.ok) {
        setIsServiceModalOpen(false);
        setEditingService(null);
        setServiceForm({
          title: '',
          category: 'Plumbing',
          description: '',
          price: '',
          priceUnit: 'flat rate',
          duration: '1-2 hours',
        });
        fetchProviderData();
      }
    } catch (err) {
      console.error('Service save error:', err);
    }
  };

  // Action: Delete Service
  const handleDeleteService = async (serviceId: string) => {
    if (!confirm('Are you sure you want to remove this service listing?')) return;
    try {
      const res = await fetch(`/api/services/${serviceId}`, { method: 'DELETE' });
      if (res.ok) fetchProviderData();
    } catch (err) {
      console.error(err);
    }
  };

  // Action: Save Profile Changes
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!providerProfile) return;
    try {
      const res = await fetch(`/api/providers/${providerProfile._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: profileForm.businessName,
          bio: profileForm.bio,
          responseTime: profileForm.responseTime,
          categoriesServed: profileForm.categoriesServed.split(',').map((s) => s.trim()),
          serviceAreas: profileForm.serviceAreas.split(',').map((s) => s.trim()),
          avatarUrl: profileForm.avatarUrl,
        }),
      });

      if (res.ok) {
        await refreshUser();
        fetchProviderData();
        alert('Profile updated successfully!');
      }
    } catch (err) {
      console.error('Profile update error:', err);
    }
  };

  // Compute metrics
  const requestedCount = bookings.filter((b) => b.status === 'REQUESTED').length;
  const completedCount = bookings.filter((b) => b.status === 'COMPLETED' || b.status === 'REVIEWED').length;
  const totalEarnings = bookings
    .filter((b) => b.status === 'COMPLETED' || b.status === 'REVIEWED')
    .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Provider Hub Header */}
      <div className="bg-[#1b2a32] text-[#f4efe6] rounded-3xl p-6 sm:p-8 border border-[#e8dfd1]/20 flex flex-col md:flex-row items-start justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="font-heading font-black text-2xl sm:text-3xl text-white">
              {providerProfile?.businessName || user.name}
            </h1>
            {providerProfile?.verified && <VerifiedBadge />}
          </div>
          <p className="text-xs text-[#9cb0bc]">
            Manage incoming neighborhood booking requests, listing prices, and business settings.
          </p>
          <div className="flex items-center gap-4 text-xs pt-2">
            <RatingStars rating={providerProfile?.rating || 0} showScore reviewCount={providerProfile?.reviewCount || 0} />
            <span className="text-[#9cb0bc]">Response: {providerProfile?.responseTime || '~30 mins'}</span>
          </div>
        </div>

        {providerProfile && (
          <Link href={`/providers/${providerProfile._id}`}>
            <Button variant="outline" size="sm" className="bg-transparent text-white border-white/20 hover:bg-white/10">
              View Public Profile
            </Button>
          </Link>
        )}
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#e8dfd1] bulletin-border">
          <span className="text-xs text-gray-500 font-semibold block mb-1">New Requests</span>
          <span className="font-heading font-black text-3xl text-[#d9532f]">{requestedCount}</span>
          <span className="text-[10px] text-gray-400 block mt-1">Awaiting your response</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#e8dfd1] bulletin-border">
          <span className="text-xs text-gray-500 font-semibold block mb-1">Jobs Completed</span>
          <span className="font-heading font-black text-3xl text-emerald-600">{completedCount}</span>
          <span className="text-[10px] text-gray-400 block mt-1">Total finished bookings</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#e8dfd1] bulletin-border">
          <span className="text-xs text-gray-500 font-semibold block mb-1">Earnings Snapshot</span>
          <span className="font-heading font-black text-3xl text-[#1b2a32]">₹{totalEarnings}</span>
          <span className="text-[10px] text-gray-400 block mt-1">Direct job revenue</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#e8dfd1] bulletin-border">
          <span className="text-xs text-gray-500 font-semibold block mb-1">Neighborhood Rating</span>
          <span className="font-heading font-black text-3xl text-amber-500">
            {providerProfile?.rating ? providerProfile.rating.toFixed(1) : 'New'} ★
          </span>
          <span className="text-[10px] text-gray-400 block mt-1">{providerProfile?.reviewCount || 0} customer reviews</span>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-[#e8dfd1] pb-3">
        <button
          onClick={() => setActiveTab('requests')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'requests'
              ? 'bg-[#d9532f] text-white shadow-xs'
              : 'bg-[#f4efe6] text-[#1b2a32] hover:bg-[#e8dfd1]'
          }`}
        >
          📋 Incoming Requests ({bookings.length})
        </button>

        <button
          onClick={() => setActiveTab('services')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'services'
              ? 'bg-[#d9532f] text-white shadow-xs'
              : 'bg-[#f4efe6] text-[#1b2a32] hover:bg-[#e8dfd1]'
          }`}
        >
          🛠️ Service Listings ({services.length})
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'profile'
              ? 'bg-[#d9532f] text-white shadow-xs'
              : 'bg-[#f4efe6] text-[#1b2a32] hover:bg-[#e8dfd1]'
          }`}
        >
          ⚙️ Profile & Settings
        </button>
      </div>

      {/* TAB 1: INCOMING REQUESTS */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          {loading ? (
            <div className="h-48 bg-white rounded-2xl animate-shimmer" />
          ) : bookings.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-[#e8dfd1] max-w-md mx-auto space-y-2">
              <Calendar className="w-10 h-10 text-gray-300 mx-auto" />
              <h3 className="font-heading font-bold text-lg text-[#1b2a32]">No Booking Requests</h3>
              <p className="text-xs text-gray-500">When customers request your repair services, they will show up here.</p>
            </div>
          ) : (
            bookings.map((booking) => {
              const customer = booking.userId as unknown as { name?: string; email?: string; phone?: string };
              const service = booking.serviceId as unknown as { title?: string; price?: number };

              return (
                <div
                  key={booking._id}
                  className="bg-white rounded-3xl p-6 border border-[#e8dfd1] bulletin-border space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f4efe6] pb-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-gray-400">
                        Request #{booking._id.slice(-6).toUpperCase()}
                      </span>
                      <h3 className="font-heading font-bold text-xl text-[#1b2a32]">
                        {service?.title || 'Home Repair Job'}
                      </h3>
                      <p className="text-xs text-gray-600">
                        Customer: <span className="font-bold text-[#1b2a32]">{customer?.name}</span> ({customer?.phone || customer?.email})
                      </p>
                    </div>

                    <StatusBadge status={booking.status} />
                  </div>

                  {/* Booking Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-[#fbf9f5] p-3.5 rounded-2xl border border-[#f4efe6]">
                    <div>
                      <span className="text-gray-400 block text-[10px] uppercase font-bold">Scheduled Date & Time</span>
                      <span className="font-semibold text-[#1b2a32]">
                        {new Date(booking.scheduledDate).toLocaleDateString()} @ {booking.scheduledTime}
                      </span>
                    </div>

                    <div>
                      <span className="text-gray-400 block text-[10px] uppercase font-bold">Address</span>
                      <span className="font-semibold text-[#1b2a32]">
                        {booking.address}, {booking.city}
                      </span>
                    </div>

                    <div>
                      <span className="text-gray-400 block text-[10px] uppercase font-bold">Job Amount</span>
                      <span className="font-bold text-[#d9532f] text-sm">₹{booking.totalAmount || service?.price || 0}</span>
                    </div>
                  </div>

                  {booking.notes && (
                    <div className="text-xs text-gray-600 bg-amber-50/50 border border-amber-100 p-3 rounded-xl">
                      <span className="font-bold text-amber-900 block mb-0.5">Customer Notes:</span>
                      &ldquo;{booking.notes}&rdquo;
                    </div>
                  )}

                  {/* Action Buttons for Provider */}
                  <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
                    {booking.status === 'REQUESTED' && (
                      <>
                        <Button
                          variant="danger"
                          size="sm"
                          loading={actionLoading === booking._id}
                          onClick={() => handleUpdateStatus(booking._id, 'REJECTED')}
                        >
                          <XCircle className="w-4 h-4 mr-1" /> Decline Request
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          loading={actionLoading === booking._id}
                          onClick={() => handleUpdateStatus(booking._id, 'ACCEPTED')}
                          className="bg-emerald-600 hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="w-4 h-4 mr-1" /> Accept Booking
                        </Button>
                      </>
                    )}

                    {booking.status === 'ACCEPTED' && (
                      <Button
                        variant="primary"
                        size="sm"
                        loading={actionLoading === booking._id}
                        onClick={() => handleUpdateStatus(booking._id, 'COMPLETED')}
                      >
                        <CheckCheck className="w-4 h-4 mr-1" /> Mark Job Completed
                      </Button>
                    )}

                    {(booking.status === 'COMPLETED' || booking.status === 'REVIEWED') && (
                      <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCheck className="w-4 h-4" /> Job Completed
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: SERVICES MANAGEMENT */}
      {activeTab === 'services' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-bold text-xl text-[#1b2a32]">My Listed Services</h3>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setEditingService(null);
                setServiceForm({
                  title: '',
                  category: 'Plumbing',
                  description: '',
                  price: '',
                  priceUnit: 'flat rate',
                  duration: '1-2 hours',
                });
                setIsServiceModalOpen(true);
              }}
            >
              <Plus className="w-4 h-4 mr-1" /> Add New Service Listing
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {services.map((service) => (
              <div
                key={service._id}
                className="bg-white rounded-2xl p-5 border border-[#e8dfd1] bulletin-border flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h4 className="font-heading font-bold text-lg text-[#1b2a32]">{service.title}</h4>
                    <Badge variant="terracotta" size="sm">{service.category}</Badge>
                  </div>
                  <p className="text-xs text-gray-600 mb-4">{service.description}</p>
                </div>

                <div className="pt-3 border-t border-[#f4efe6] flex items-center justify-between">
                  <div>
                    <span className="font-heading font-bold text-lg text-[#d9532f]">₹{service.price}</span>
                    <span className="text-[11px] text-gray-500 ml-1">/{service.priceUnit || 'flat rate'}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEditingService(service);
                        setServiceForm({
                          title: service.title,
                          category: service.category,
                          description: service.description,
                          price: service.price.toString(),
                          priceUnit: service.priceUnit || 'flat rate',
                          duration: service.duration || '1-2 hours',
                        });
                        setIsServiceModalOpen(true);
                      }}
                      className="p-1.5 text-gray-500 hover:text-[#1b2a32] hover:bg-gray-100 rounded-lg"
                      title="Edit Service"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteService(service._id)}
                      className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                      title="Delete Service"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PROFILE & SETTINGS */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-3xl p-8 border border-[#e8dfd1] shadow-xs max-w-2xl space-y-6">
          <h3 className="font-heading font-bold text-xl text-[#1b2a32]">Provider Profile Settings</h3>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1">
                Business / Trade Name
              </label>
              <input
                type="text"
                required
                value={profileForm.businessName}
                onChange={(e) => setProfileForm({ ...profileForm, businessName: e.target.value })}
                className="w-full p-3 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-sm font-medium text-[#1b2a32]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1">
                Business Bio & Intro
              </label>
              <textarea
                rows={3}
                value={profileForm.bio}
                onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                className="w-full p-3 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs font-normal text-[#1b2a32]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1">
                  Average Response Time
                </label>
                <input
                  type="text"
                  value={profileForm.responseTime}
                  onChange={(e) => setProfileForm({ ...profileForm, responseTime: e.target.value })}
                  placeholder="e.g. ~15 mins, ~1 hour"
                  className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1">
                  Avatar / Photo URL
                </label>
                <input
                  type="text"
                  value={profileForm.avatarUrl}
                  onChange={(e) => setProfileForm({ ...profileForm, avatarUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1">
                Categories Served (comma separated)
              </label>
              <input
                type="text"
                value={profileForm.categoriesServed}
                onChange={(e) => setProfileForm({ ...profileForm, categoriesServed: e.target.value })}
                className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1">
                Service Cities / Neighborhoods (comma separated)
              </label>
              <input
                type="text"
                value={profileForm.serviceAreas}
                onChange={(e) => setProfileForm({ ...profileForm, serviceAreas: e.target.value })}
                className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs"
              />
            </div>

            <Button type="submit" variant="primary" size="md">
              Save Profile Changes
            </Button>
          </form>
        </div>
      )}

      {/* Service Create/Edit Modal */}
      {isServiceModalOpen && (
        <Modal
          isOpen={isServiceModalOpen}
          onClose={() => setIsServiceModalOpen(false)}
          title={editingService ? 'Edit Service Listing' : 'Add New Service Listing'}
        >
          <form onSubmit={handleSaveService} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#1b2a32] uppercase mb-1">Service Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Emergency Drain Unclogging"
                value={serviceForm.title}
                onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
                className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#1b2a32] uppercase mb-1">Category</label>
                <select
                  value={serviceForm.category}
                  onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                  className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs font-semibold"
                >
                  <option value="Plumbing">Plumbing</option>
                  <option value="Electrical">Electrical</option>
                  <option value="Cleaning">Cleaning</option>
                  <option value="HVAC">HVAC</option>
                  <option value="Painting">Painting</option>
                  <option value="Handyman">Handyman</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1b2a32] uppercase mb-1">Base Price (₹)</label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="85"
                  value={serviceForm.price}
                  onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
                  className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#1b2a32] uppercase mb-1">Pricing Unit</label>
                <input
                  type="text"
                  placeholder="flat rate, per hour"
                  value={serviceForm.priceUnit}
                  onChange={(e) => setServiceForm({ ...serviceForm, priceUnit: e.target.value })}
                  className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1b2a32] uppercase mb-1">Est. Duration</label>
                <input
                  type="text"
                  placeholder="1-2 hours"
                  value={serviceForm.duration}
                  onChange={(e) => setServiceForm({ ...serviceForm, duration: e.target.value })}
                  className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1b2a32] uppercase mb-1">Description</label>
              <textarea
                rows={3}
                required
                placeholder="What is included in this repair service..."
                value={serviceForm.description}
                onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setIsServiceModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Save Service
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
