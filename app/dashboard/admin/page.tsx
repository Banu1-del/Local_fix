'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Badge, VerifiedBadge } from '@/components/ui/Badge';
import { ShieldAlert, ShieldCheck, UserCheck, Users, Calendar, CheckCircle2, RefreshCw } from 'lucide-react';
import { IProvider } from '@/lib/types';

interface AdminStatsData {
  stats: {
    totalUsers: number;
    totalProviders: number;
    unverifiedProviders: number;
    totalBookings: number;
    completedBookings: number;
    totalServices: number;
    totalReviews: number;
  };
  recentProviders: (IProvider & { userId?: { name?: string; email?: string } })[];
}

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [adminData, setAdminData] = useState<AdminStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [toggleLoading, setToggleLoading] = useState<string | null>(null);

  const fetchAdminStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/stats');
      if (res.ok) {
        const data = await res.json();
        setAdminData(data);
      }
    } catch (err) {
      console.error('Failed to load admin stats:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user && user.role === 'ADMIN') {
      fetchAdminStats();
    }
  }, [user, fetchAdminStats]);

  if (authLoading) {
    return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-gray-500">Loading auth...</div>;
  }

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-amber-600 mx-auto" />
        <h2 className="font-heading font-bold text-2xl text-[#1b2a32]">Admin Access Only</h2>
        <p className="text-xs text-gray-600">You must log in as an administrator to access moderation views.</p>
        <Link href="/login">
          <Button variant="primary" size="md">
            Sign In as Admin
          </Button>
        </Link>
      </div>
    );
  }

  const handleToggleVerify = async (providerId: string, currentStatus: boolean) => {
    setToggleLoading(providerId);
    try {
      const res = await fetch(`/api/providers/${providerId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verified: !currentStatus }),
      });
      if (res.ok) {
        fetchAdminStats();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setToggleLoading(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e8dfd1] pb-6">
        <div>
          <Badge variant="ink" className="mb-2">Admin Moderation Hub</Badge>
          <h1 className="font-heading font-black text-3xl sm:text-4xl text-[#1b2a32]">
            LocalFix Platform Console
          </h1>
          <p className="text-xs text-gray-600 mt-1">
            Moderate providers, verify credentials, and view system metrics.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchAdminStats}>
          <RefreshCw className="w-3.5 h-3.5 mr-1" /> Refresh Stats
        </Button>
      </div>

      {/* Metrics Grid */}
      {adminData && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#e8dfd1] bulletin-border">
            <span className="text-xs text-gray-500 font-semibold block mb-1">Total Users</span>
            <span className="font-heading font-black text-3xl text-[#1b2a32]">
              {adminData.stats.totalUsers}
            </span>
            <span className="text-[10px] text-gray-400 block mt-1">Customers & Pros</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#e8dfd1] bulletin-border">
            <span className="text-xs text-gray-500 font-semibold block mb-1">Providers</span>
            <span className="font-heading font-black text-3xl text-[#d9532f]">
              {adminData.stats.totalProviders}
            </span>
            <span className="text-[10px] text-amber-600 font-semibold block mt-1">
              {adminData.stats.unverifiedProviders} unverified
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#e8dfd1] bulletin-border">
            <span className="text-xs text-gray-500 font-semibold block mb-1">Total Bookings</span>
            <span className="font-heading font-black text-3xl text-[#1b2a32]">
              {adminData.stats.totalBookings}
            </span>
            <span className="text-[10px] text-emerald-600 font-semibold block mt-1">
              {adminData.stats.completedBookings} completed
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#e8dfd1] bulletin-border">
            <span className="text-xs text-gray-500 font-semibold block mb-1">Platform Reviews</span>
            <span className="font-heading font-black text-3xl text-amber-500">
              {adminData.stats.totalReviews}
            </span>
            <span className="text-[10px] text-gray-400 block mt-1">100% verified 1:1</span>
          </div>
        </div>
      )}

      {/* Providers Moderation Table */}
      <div className="bg-white rounded-3xl p-6 border border-[#e8dfd1] shadow-xs space-y-4">
        <h3 className="font-heading font-bold text-xl text-[#1b2a32] flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#d9532f]" /> Provider Verification & Moderation
        </h3>

        {loading ? (
          <div className="h-48 bg-gray-50 rounded-2xl animate-shimmer" />
        ) : !adminData || adminData.recentProviders.length === 0 ? (
          <p className="text-xs text-gray-500">No registered providers yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#f4efe6] text-gray-400 font-bold uppercase tracking-wider">
                  <th className="py-3 px-3">Business / Pro Name</th>
                  <th className="py-3 px-3">Owner Email</th>
                  <th className="py-3 px-3">Categories</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Verification Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f4efe6]">
                {adminData.recentProviders.map((prov) => (
                  <tr key={prov._id} className="hover:bg-gray-50">
                    <td className="py-3 px-3 font-bold text-[#1b2a32]">
                      <Link href={`/providers/${prov._id}`} className="hover:text-[#d9532f]">
                        {prov.businessName}
                      </Link>
                    </td>
                    <td className="py-3 px-3 text-gray-600">{prov.userId?.email || 'N/A'}</td>
                    <td className="py-3 px-3 text-gray-600">{prov.categoriesServed?.join(', ')}</td>
                    <td className="py-3 px-3">
                      {prov.verified ? <VerifiedBadge /> : <Badge variant="warning">Unverified</Badge>}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Button
                        variant={prov.verified ? 'outline' : 'primary'}
                        size="sm"
                        loading={toggleLoading === prov._id}
                        onClick={() => handleToggleVerify(prov._id, prov.verified)}
                        className={prov.verified ? 'text-rose-600 border-rose-200 hover:bg-rose-50' : 'bg-emerald-600 hover:bg-emerald-700'}
                      >
                        {prov.verified ? 'Revoke Verification' : 'Grant Verified Badge'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
