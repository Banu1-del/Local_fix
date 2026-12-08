'use client';

import React from 'react';
import { Search, Filter, ShieldCheck, Star } from 'lucide-react';
import { Button } from '../ui/Button';

const CATEGORIES = [
  'All',
  'Plumbing',
  'Electrical',
  'Cleaning',
  'HVAC',
  'Painting',
  'Appliance Repair',
  'Handyman',
];

const CITIES = [
  'All',
  'Mumbai',
  'Bengaluru',
  'Delhi NCR',
  'Hyderabad',
  'Chennai',
  'Pune',
  'Kolkata',
  'Ahmedabad',
];

interface FilterState {
  query: string;
  category: string;
  city: string;
  minRating: number;
  verifiedOnly: boolean;
  sortBy: string;
}

interface ProviderFilterProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  onReset: () => void;
}

export function ProviderFilter({ filters, onChange, onReset }: ProviderFilterProps) {
  const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...filters, query: e.target.value });
  };

  const handleCategoryClick = (category: string) => {
    onChange({ ...filters, category });
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-[#e8dfd1] shadow-xs space-y-5 mb-8">
      {/* Search Input Bar */}
      <div className="relative flex items-center">
        <Search className="absolute left-4 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={filters.query}
          onChange={handleQueryChange}
          placeholder="Search by provider name, skill (e.g. pipe leak, wiring), or bio..."
          className="w-full pl-12 pr-4 py-3.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-2xl text-sm font-medium text-[#1b2a32] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#d9532f] transition-all"
        />
        {filters.query && (
          <button
            onClick={() => onChange({ ...filters, query: '' })}
            className="absolute right-4 text-xs font-semibold text-gray-400 hover:text-gray-600"
          >
            Clear
          </button>
        )}
      </div>

      {/* Category Pills */}
      <div>
        <span className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2.5">
          Service Category
        </span>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const isSelected = filters.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-[#d9532f] text-white shadow-xs'
                    : 'bg-[#f4efe6] text-[#1b2a32] hover:bg-[#e8dfd1]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls Row: City, Min Rating, Verified Toggle, Sort By */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-[#f4efe6]">
        {/* City Filter */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Service Area / City</label>
          <select
            value={filters.city}
            onChange={(e) => onChange({ ...filters, city: e.target.value })}
            className="w-full py-2 px-3 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs font-semibold text-[#1b2a32] focus:outline-none focus:ring-2 focus:ring-[#d9532f]"
          >
            {CITIES.map((c) => {
              const labels: Record<string, string> = {
                'Mumbai': 'Mumbai (Bandra, Andheri, Powai, Juhu)',
                'Bengaluru': 'Bengaluru (Indiranagar, Koramangala, HSR Layout)',
                'Delhi NCR': 'Delhi NCR (Gurgaon, Saket, Dwarka, Noida)',
                'Hyderabad': 'Hyderabad (Banjara Hills, Gachibowli, HITECH City)',
                'Chennai': 'Chennai (T. Nagar, Adyar, Velachery, Anna Nagar)',
                'Pune': 'Pune (Baner, Kothrud, Viman Nagar, Hinjewadi)',
                'Kolkata': 'Kolkata (Salt Lake, Park Street, New Town)',
                'Ahmedabad': 'Ahmedabad (Satellite, Navrangpura, SG Highway)',
              };
              return (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Cities & Neighborhoods' : (labels[c] || c)}
                </option>
              );
            })}
          </select>
        </div>

        {/* Minimum Rating */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Minimum Rating</label>
          <select
            value={filters.minRating}
            onChange={(e) => onChange({ ...filters, minRating: parseFloat(e.target.value) })}
            className="w-full py-2 px-3 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs font-semibold text-[#1b2a32] focus:outline-none focus:ring-2 focus:ring-[#d9532f]"
          >
            <option value={0}>Any Rating</option>
            <option value={4.0}>4.0+ Stars ★</option>
            <option value={4.5}>4.5+ Stars ★</option>
            <option value={4.8}>4.8+ Stars ★</option>
          </select>
        </div>

        {/* Sort By */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Sort Results By</label>
          <select
            value={filters.sortBy}
            onChange={(e) => onChange({ ...filters, sortBy: e.target.value })}
            className="w-full py-2 px-3 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs font-semibold text-[#1b2a32] focus:outline-none focus:ring-2 focus:ring-[#d9532f]"
          >
            <option value="rating">Highest Rating</option>
            <option value="reviews">Most Reviews</option>
            <option value="name">Business Name (A-Z)</option>
          </select>
        </div>

        {/* Verified Only Checkbox & Reset */}
        <div className="flex items-center justify-between sm:justify-start gap-4 self-end pb-1">
          <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#1b2a32]">
            <input
              type="checkbox"
              checked={filters.verifiedOnly}
              onChange={(e) => onChange({ ...filters, verifiedOnly: e.target.checked })}
              className="w-4 h-4 text-[#d9532f] rounded-md focus:ring-[#d9532f]"
            />
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Verified Only
            </span>
          </label>

          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="text-xs text-gray-500 hover:text-[#d9532f] ml-auto sm:ml-0"
          >
            Reset Filters
          </Button>
        </div>
      </div>
    </div>
  );
}
