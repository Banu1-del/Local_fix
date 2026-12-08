'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { UserRole } from '@/lib/types';
import { Wrench, Mail, Lock, User, Phone, MapPin, Building, ShieldCheck, ArrowRight } from 'lucide-react';

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth();

  const initialRole: UserRole = (searchParams.get('role')?.toUpperCase() as UserRole) || 'USER';

  const [role, setRole] = useState<UserRole>(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Bengaluru');

  // Provider specific
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState('Plumbing');
  const [bio, setBio] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role,
          name,
          email,
          password,
          phone,
          city,
          businessName: role === 'PROVIDER' ? (businessName || `${name}'s Services`) : undefined,
          categoriesServed: role === 'PROVIDER' ? [category] : undefined,
          bio: role === 'PROVIDER' ? bio : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      await refreshUser();

      if (role === 'PROVIDER') {
        router.push('/dashboard/provider');
      } else {
        router.push('/dashboard/user');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg bg-white rounded-3xl p-8 border border-[#e8dfd1] shadow-xl bulletin-border space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#d9532f] text-white flex items-center justify-center mx-auto shadow-md">
            <Wrench className="w-6 h-6" />
          </div>
          <h1 className="font-heading font-black text-2xl text-[#1b2a32]">Create Your Account</h1>
          <p className="text-xs text-gray-500">
            Join LocalFix — Neighborhood Trust & Direct Home Service Booking
          </p>
        </div>

        {/* Role Toggle */}
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-[#f4efe6] rounded-2xl border border-[#e8dfd1]">
          <button
            type="button"
            onClick={() => setRole('USER')}
            className={`py-2.5 rounded-xl text-xs font-bold transition-all ${
              role === 'USER'
                ? 'bg-[#1b2a32] text-white shadow-xs'
                : 'text-gray-600 hover:text-[#1b2a32]'
            }`}
          >
            🏡 Customer / Homeowner
          </button>
          <button
            type="button"
            onClick={() => setRole('PROVIDER')}
            className={`py-2.5 rounded-xl text-xs font-bold transition-all ${
              role === 'PROVIDER'
                ? 'bg-[#d9532f] text-white shadow-xs'
                : 'text-gray-600 hover:text-[#1b2a32]'
            }`}
          >
            🛠️ Repair Specialist
          </button>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl text-center">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-gray-400" /> Full Name
              </label>
              <input
                type="text"
                required
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs font-medium text-[#1b2a32] focus:ring-2 focus:ring-[#d9532f]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-gray-400" /> Email Address
              </label>
              <input
                type="email"
                required
                placeholder="jane@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs font-medium text-[#1b2a32] focus:ring-2 focus:ring-[#d9532f]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-gray-400" /> Password
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs font-medium text-[#1b2a32] focus:ring-2 focus:ring-[#d9532f]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-gray-400" /> Phone Number
              </label>
              <input
                type="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs font-medium text-[#1b2a32] focus:ring-2 focus:ring-[#d9532f]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-gray-400" /> Primary City / Service Area
            </label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs font-medium text-[#1b2a32] focus:ring-2 focus:ring-[#d9532f]"
            />
          </div>

          {/* Provider Extra Fields */}
          {role === 'PROVIDER' && (
            <div className="p-4 bg-[#fdf6f3] border border-[#f7d5ca] rounded-2xl space-y-3">
              <h4 className="font-heading font-bold text-sm text-[#c84b27] flex items-center gap-1.5">
                <Building className="w-4 h-4" /> Provider Business Details
              </h4>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Business / Trade Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Apex Plumbing & Drain Solutions"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#e8dfd1] rounded-xl text-xs font-medium text-[#1b2a32]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Primary Specialty Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#e8dfd1] rounded-xl text-xs font-bold text-[#1b2a32]"
                >
                  <option value="Plumbing">Plumbing</option>
                  <option value="Electrical">Electrical</option>
                  <option value="Cleaning">Cleaning</option>
                  <option value="HVAC">HVAC & AC</option>
                  <option value="Painting">Painting</option>
                  <option value="Handyman">Handyman Services</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Brief Bio / Pitch
                </label>
                <textarea
                  rows={2}
                  placeholder="Licensed & insured. 10+ years fixing homes across Bengaluru & Mumbai..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#e8dfd1] rounded-xl text-xs text-[#1b2a32]"
                />
              </div>
            </div>
          )}

          <Button type="submit" variant="primary" size="lg" className="w-full mt-2" loading={loading}>
            Create {role === 'PROVIDER' ? 'Provider' : 'Customer'} Account
          </Button>
        </form>

        {/* Footer Link */}
        <div className="text-center pt-2 border-t border-[#f4efe6]">
          <span className="text-xs text-gray-500">Already registered? </span>
          <Link href="/login" className="text-xs font-bold text-[#d9532f] hover:underline">
            Sign in to account <ArrowRight className="w-3 h-3 inline" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="text-center py-12 text-sm text-gray-500">Loading registration form...</div>}>
      <RegisterFormContent />
    </Suspense>
  );
}
