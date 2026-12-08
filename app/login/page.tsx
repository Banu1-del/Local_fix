'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Wrench, Mail, Lock, LogIn, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      await refreshUser();

      if (data.user.role === 'PROVIDER') {
        router.push('/dashboard/provider');
      } else if (data.user.role === 'ADMIN') {
        router.push('/dashboard/admin');
      } else {
        router.push('/dashboard/user');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid credentials';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-[#e8dfd1] shadow-xl bulletin-border space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#d9532f] text-white flex items-center justify-center mx-auto shadow-md">
            <Wrench className="w-6 h-6" />
          </div>
          <h1 className="font-heading font-black text-2xl text-[#1b2a32]">Welcome Back</h1>
          <p className="text-xs text-gray-500">
            Sign in to access your LocalFix bookings & provider hub
          </p>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl text-center">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1 flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-gray-400" /> Email Address
            </label>
            <input
              type="email"
              required
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-sm font-medium text-[#1b2a32] focus:ring-2 focus:ring-[#d9532f]"
            />
          </div>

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
              className="w-full p-3 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-sm font-medium text-[#1b2a32] focus:ring-2 focus:ring-[#d9532f]"
            />
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full mt-2" loading={loading}>
            <LogIn className="w-4 h-4 mr-2" /> Sign In
          </Button>
        </form>

        {/* Quick Credentials Info for Demo */}
        <div className="bg-[#fbf9f5] p-3 rounded-xl border border-[#e8dfd1] text-[11px] text-gray-500 space-y-1">
          <span className="font-bold text-[#1b2a32]">Seed Test Accounts:</span>
          <div>Customer: <code className="bg-gray-100 px-1 py-0.5 rounded text-gray-800">john@example.com</code> / <code className="bg-gray-100 px-1 py-0.5 rounded text-gray-800">password123</code></div>
          <div>Provider: <code className="bg-gray-100 px-1 py-0.5 rounded text-gray-800">marcus@apexplumbing.com</code> / <code className="bg-gray-100 px-1 py-0.5 rounded text-gray-800">password123</code></div>
        </div>

        {/* Footer Link */}
        <div className="text-center pt-2 border-t border-[#f4efe6]">
          <span className="text-xs text-gray-500">Don’t have an account? </span>
          <Link href="/register" className="text-xs font-bold text-[#d9532f] hover:underline">
            Register here <ArrowRight className="w-3 h-3 inline" />
          </Link>
        </div>
      </div>
    </div>
  );
}
