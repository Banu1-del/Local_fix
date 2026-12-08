'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ProviderFilter } from '@/components/providers/ProviderFilter';
import { ProviderCard } from '@/components/providers/ProviderCard';
import { BookingModal } from '@/components/bookings/BookingModal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { IProvider } from '@/lib/types';
import { SearchX, SlidersHorizontal, RefreshCw } from 'lucide-react';

function ProviderSearchContent() {
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState({
    query: searchParams.get('query') || '',
    category: searchParams.get('category') || 'All',
    city: searchParams.get('city') || 'All',
    minRating: parseFloat(searchParams.get('minRating') || '0'),
    verifiedOnly: searchParams.get('verified') === 'true',
    sortBy: searchParams.get('sortBy') || 'rating',
  });

  const [providers, setProviders] = useState<IProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingProvider, setBookingProvider] = useState<IProvider | null>(null);

  const fetchProviders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.query) params.set('query', filters.query);
      if (filters.category && filters.category !== 'All') params.set('category', filters.category);
      if (filters.city && filters.city !== 'All') params.set('city', filters.city);
      if (filters.minRating > 0) params.set('minRating', filters.minRating.toString());
      if (filters.verifiedOnly) params.set('verified', 'true');
      if (filters.sortBy) params.set('sortBy', filters.sortBy);

      const res = await fetch(`/api/providers?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProviders(data.providers || []);
      }
    } catch (err) {
      console.error('Error fetching search results:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  const handleReset = () => {
    setFilters({
      query: '',
      category: 'All',
      city: 'All',
      minRating: 0,
      verifiedOnly: false,
      sortBy: 'rating',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div>
        <Badge variant="terracotta" className="mb-2">Neighborhood Marketplace</Badge>
        <h1 className="font-heading font-black text-3xl sm:text-4xl text-[#1b2a32]">
          Local Repair Professionals & Tradesmen
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Browse verified local plumbers, electricians, AC technicians, and cleaners.
        </p>
      </div>

      {/* Filter Component */}
      <ProviderFilter filters={filters} onChange={setFilters} onReset={handleReset} />

      {/* Results Header */}
      <div className="flex items-center justify-between border-b border-[#e8dfd1] pb-4">
        <div className="flex items-center gap-2">
          <span className="font-heading font-bold text-lg text-[#1b2a32]">
            {loading ? 'Searching...' : `${providers.length} ${providers.length === 1 ? 'Provider' : 'Providers'} Found`}
          </span>
          {filters.category !== 'All' && (
            <Badge variant="terracotta">Category: {filters.category}</Badge>
          )}
          {filters.city !== 'All' && <Badge variant="cream">City: {filters.city}</Badge>}
        </div>

        <Button variant="ghost" size="sm" onClick={fetchProviders} className="text-xs text-gray-500">
          <RefreshCw className="w-3.5 h-3.5 mr-1" /> Refresh Results
        </Button>
      </div>

      {/* Provider Grid or Empty State */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-72 rounded-2xl bg-white border border-[#e8dfd1] animate-shimmer" />
          ))}
        </div>
      ) : providers.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#e8dfd1] max-w-lg mx-auto space-y-4 my-8">
          <div className="w-16 h-16 bg-[#fcebe6] text-[#d9532f] rounded-full flex items-center justify-center mx-auto">
            <SearchX className="w-8 h-8" />
          </div>
          <h3 className="font-heading font-bold text-xl text-[#1b2a32]">No Matching Providers Found</h3>
          <p className="text-xs text-gray-600 leading-relaxed">
            We couldn’t find any repairmen matching your current search parameters. Try broadening your category or resetting city filters.
          </p>
          <Button variant="outline" size="sm" onClick={handleReset}>
            <SlidersHorizontal className="w-4 h-4 mr-1.5" /> Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {providers.map((provider) => (
            <ProviderCard
              key={provider._id}
              provider={provider}
              onSelectService={(prov) => setBookingProvider(prov)}
            />
          ))}
        </div>
      )}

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

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-gray-500">Loading provider search...</div>}>
      <ProviderSearchContent />
    </Suspense>
  );
}
