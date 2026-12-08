'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { ProviderCard } from '@/components/providers/ProviderCard';
import { BookingModal } from '@/components/bookings/BookingModal';
import { Badge } from '@/components/ui/Badge';
import { IProvider } from '@/lib/types';
import {
  Wrench,
  Zap,
  Sparkles,
  Wind,
  Paintbrush,
  Hammer,
  ShieldCheck,
  Star,
  MapPin,
  Search,
  CheckCircle2,
  Clock,
  ArrowRight,
  HeartHandshake,
} from 'lucide-react';

const CATEGORIES = [
  { name: 'Plumbing', icon: Wrench, count: '14 Pros', color: 'bg-blue-50 text-blue-600' },
  { name: 'Electrical', icon: Zap, count: '10 Pros', color: 'bg-amber-50 text-amber-600' },
  { name: 'Cleaning', icon: Sparkles, count: '18 Pros', color: 'bg-emerald-50 text-emerald-600' },
  { name: 'HVAC', icon: Wind, count: '12 Pros', color: 'bg-[#fdf6f3] text-[#d9532f]' },
  { name: 'Painting', icon: Paintbrush, count: '8 Pros', color: 'bg-purple-50 text-purple-600' },
  { name: 'Handyman', icon: Hammer, count: '16 Pros', color: 'bg-orange-50 text-orange-600' },
];

export default function LandingPage() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [topProviders, setTopProviders] = useState<IProvider[]>([]);
  const [loadingProviders, setLoadingProviders] = useState(true);
  const [bookingProvider, setBookingProvider] = useState<IProvider | null>(null);

  useEffect(() => {
    async function fetchTopProviders() {
      try {
        const res = await fetch('/api/providers?sortBy=rating');
        if (res.ok) {
          const data = await res.json();
          setTopProviders(data.providers?.slice(0, 6) || []);
        }
      } catch (err) {
        console.error('Failed to load top providers', err);
      } finally {
        setLoadingProviders(false);
      }
    }
    fetchTopProviders();
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query) params.set('query', query);
    if (selectedCategory && selectedCategory !== 'All') params.set('category', selectedCategory);
    router.push(`/search?${params.toString()}`);
  };

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 lg:pt-20 lg:pb-28 overflow-hidden bg-gradient-to-b from-[#fbf9f5] via-[#f4efe6]/50 to-[#fbf9f5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#fcebe6] border border-[#f7d5ca] text-[#c84b27] text-xs font-bold tracking-wide uppercase">
              <ShieldCheck className="w-4 h-4 text-[#d9532f]" /> Neighborhood Trust Network
            </div>

            <h1 className="font-heading font-black text-4xl sm:text-5xl lg:text-6xl text-[#1b2a32] leading-[1.1] tracking-tight">
              Your Neighborhood’s Trusted Repairman,{' '}
              <span className="text-[#d9532f] underline underline-offset-8 decoration-wavy decoration-[#f7d5ca]">
                One Tap Away.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-gray-600 font-normal max-w-2xl mx-auto leading-relaxed">
              Connect directly with verified independent local plumbers, electricians, AC experts, and cleaners in Bengaluru, Mumbai, Delhi NCR, and across India. No middleman markup, genuine reviews.
            </p>

            {/* Quick Hero Search Box */}
            <form
              onSubmit={handleHeroSearch}
              className="bg-white p-3 sm:p-4 rounded-3xl shadow-xl border border-[#e8dfd1] max-w-2xl mx-auto flex flex-col sm:flex-row items-center gap-3 mt-8"
            >
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="What needs fixing? (e.g. leaky pipe, AC tuneup)"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full pl-11 pr-3 py-3 text-sm font-medium text-[#1b2a32] bg-[#fbf9f5] rounded-2xl border border-transparent focus:border-[#d9532f] focus:outline-none"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full sm:w-auto py-3 px-3 text-xs font-bold text-[#1b2a32] bg-[#fbf9f5] rounded-2xl border border-[#e8dfd1] focus:outline-none cursor-pointer"
              >
                <option value="All">All Categories</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Electrical">Electrical</option>
                <option value="Cleaning">Cleaning</option>
                <option value="HVAC">HVAC</option>
                <option value="Painting">Painting</option>
              </select>

              <Button type="submit" variant="primary" size="md" className="w-full sm:w-auto py-3">
                Find Pros
              </Button>
            </form>

            {/* Trust Badges Bar */}
            <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-gray-600">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 100% Background Screened
              </span>
              <span className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" /> 4.9 Average Rating
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#d9532f]" /> ~30 Min Response Time
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Category Grid Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <Badge variant="terracotta" className="mb-2">Services Near You</Badge>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#1b2a32]">
              Explore Local Trade Specialties
            </h2>
          </div>
          <Link href="/search">
            <Button variant="outline" size="sm">
              View All Categories <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.name}
                href={`/search?category=${encodeURIComponent(cat.name)}`}
                className="group bg-white p-5 rounded-2xl border border-[#e8dfd1] hover:border-[#d9532f] transition-all bulletin-border text-center flex flex-col items-center justify-center space-y-3"
              >
                <div className={`w-12 h-12 rounded-2xl ${cat.color} flex items-center justify-center font-bold group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-base text-[#1b2a32] group-hover:text-[#d9532f]">
                    {cat.name}
                  </h3>
                  <span className="text-[11px] text-gray-500 font-medium">{cat.count}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Neighborhood Providers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#f4efe6]/60 rounded-3xl p-6 sm:p-10 border border-[#e8dfd1]">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-bold text-[#d9532f] uppercase tracking-wider block mb-1">
                Top Rated Local Professionals
              </span>
              <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#1b2a32]">
                Meet India’s Most Trusted Local Tradesmen
              </h2>
            </div>
            <Link href="/search">
              <Button variant="secondary" size="sm">
                Browse All Repairmen
              </Button>
            </Link>
          </div>

          {loadingProviders ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 rounded-2xl bg-white animate-shimmer" />
              ))}
            </div>
          ) : topProviders.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-[#e8dfd1]">
              <p className="text-sm text-gray-500">No providers found. Run the seed script to populate sample data.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {topProviders.map((provider) => (
                <ProviderCard
                  key={provider._id}
                  provider={provider}
                  onSelectService={(prov) => setBookingProvider(prov)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works Timeline Stepper */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge variant="terracotta" className="mb-2">Simple 4-Step Process</Badge>
          <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#1b2a32]">
            How LocalFix Works
          </h2>
          <p className="text-sm text-gray-600 mt-2">
            No endless call center loops. Direct booking with neighborhood professionals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
          <div className="bg-white p-6 rounded-2xl border border-[#e8dfd1] bulletin-border space-y-3">
            <div className="w-10 h-10 rounded-full bg-[#fcebe6] text-[#d9532f] font-heading font-black text-lg flex items-center justify-center">
              1
            </div>
            <h3 className="font-heading font-bold text-lg text-[#1b2a32]">Search & Compare</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Filter local plumbers, electricians, or cleaners by rating, verified status, and starting price.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#e8dfd1] bulletin-border space-y-3">
            <div className="w-10 h-10 rounded-full bg-[#e1e7eb] text-[#1b2a32] font-heading font-black text-lg flex items-center justify-center">
              2
            </div>
            <h3 className="font-heading font-bold text-lg text-[#1b2a32]">Request Schedule</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Choose your preferred date, arrival window, and describe the job details in seconds.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#e8dfd1] bulletin-border space-y-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 font-heading font-black text-lg flex items-center justify-center">
              3
            </div>
            <h3 className="font-heading font-bold text-lg text-[#1b2a32]">Direct Repair</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              The tradesman accepts, arrives on time, and completes the work to your satisfaction.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#e8dfd1] bulletin-border space-y-3">
            <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-800 font-heading font-black text-lg flex items-center justify-center">
              4
            </div>
            <h3 className="font-heading font-bold text-lg text-[#1b2a32]">Leave Review</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Review is unlocked only after completion. Your feedback helps maintain neighborhood trust.
            </p>
          </div>
        </div>
      </section>

      {/* Provider Callout Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#1b2a32] text-[#f4efe6] rounded-3xl p-8 sm:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#d9532f] text-white text-xs font-bold uppercase tracking-wider">
              <HeartHandshake className="w-4 h-4" /> For Local Independent Pros
            </div>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-white leading-tight">
              Are you an independent plumber, electrician, or technician?
            </h2>
            <p className="text-sm text-[#9cb0bc] leading-relaxed">
              List your services on LocalFix. Build direct client relationships with neighborhood homeowners without paying high marketplace commission cuts.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Link href="/register?role=PROVIDER">
              <Button variant="primary" size="lg" className="w-full sm:w-auto">
                Create Provider Profile
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="w-full sm:w-auto bg-transparent text-white border-white/20 hover:bg-white/10">
                Provider Login
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Booking Trigger Modal */}
      {bookingProvider && (
        <BookingModal
          isOpen={!!bookingProvider}
          onClose={() => setBookingProvider(null)}
          provider={bookingProvider}
          allServices={bookingProvider.services || []}
        />
      )}
    </div>
  );
}
