'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/context/AuthContext';
import { StatusStepper } from '@/components/ui/StatusStepper';
import { StatusBadge, Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ReviewModal } from '@/components/reviews/ReviewModal';
import { IBooking, BookingStatus } from '@/lib/types';
import { Calendar, Clock, MapPin, Wrench, Star, ArrowRight, ExternalLink, RefreshCw } from 'lucide-react';

export default function UserDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<IBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [reviewBooking, setReviewBooking] = useState<IBooking | null>(null);

  const fetchUserBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bookings');
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
      }
    } catch (err) {
      console.error('Failed to load customer bookings:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchUserBookings();
    }
  }, [user, fetchUserBookings]);

  if (authLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-gray-500">
        Authenticating user...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-heading font-bold text-2xl text-[#1b2a32]">Please Sign In</h2>
        <p className="text-xs text-gray-600">You must be logged in to view your customer bookings.</p>
        <Link href="/login">
          <Button variant="primary" size="md">
            Sign In Now
          </Button>
        </Link>
      </div>
    );
  }

  const filteredBookings = bookings.filter((b) => {
    if (statusFilter === 'ALL') return true;
    return b.status === statusFilter;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e8dfd1] pb-6">
        <div>
          <Badge variant="terracotta" className="mb-2">Customer Dashboard</Badge>
          <h1 className="font-heading font-black text-3xl sm:text-4xl text-[#1b2a32]">
            Welcome Back, {user.name}
          </h1>
          <p className="text-xs text-gray-600 mt-1">
            Track your home service requests, provider updates, and leave verified reviews.
          </p>
        </div>

        <Link href="/search">
          <Button variant="primary" size="md">
            + Book New Repairman
          </Button>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          {['ALL', 'REQUESTED', 'ACCEPTED', 'COMPLETED', 'REVIEWED', 'REJECTED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                statusFilter === st
                  ? 'bg-[#1b2a32] text-white shadow-xs'
                  : 'bg-[#f4efe6] text-[#1b2a32] hover:bg-[#e8dfd1]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <Button variant="ghost" size="sm" onClick={fetchUserBookings} className="text-xs text-gray-500">
          <RefreshCw className="w-3.5 h-3.5 mr-1" /> Refresh List
        </Button>
      </div>

      {/* Bookings List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-48 rounded-2xl bg-white border border-[#e8dfd1] animate-shimmer" />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#e8dfd1] max-w-md mx-auto space-y-4">
          <Wrench className="w-10 h-10 text-gray-300 mx-auto" />
          <h3 className="font-heading font-bold text-lg text-[#1b2a32]">No Bookings Found</h3>
          <p className="text-xs text-gray-500">
            {statusFilter === 'ALL'
              ? 'You haven’t requested any home services yet.'
              : `No bookings matching status "${statusFilter}".`}
          </p>
          <Link href="/search">
            <Button variant="outline" size="sm">
              Explore Local Tradesmen
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredBookings.map((booking) => {
            const provider = booking.providerId as unknown as { businessName?: string; rating?: number; verified?: boolean; _id?: string };
            const service = booking.serviceId as unknown as { title?: string; price?: number; category?: string };

            return (
              <div
                key={booking._id}
                className="bg-white rounded-3xl p-6 border border-[#e8dfd1] shadow-xs bulletin-border space-y-6"
              >
                {/* Top Info Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#f4efe6]">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      Booking #{booking._id.slice(-6).toUpperCase()}
                    </span>
                    <h3 className="font-heading font-bold text-xl text-[#1b2a32]">
                      {service?.title || 'Home Service'}
                    </h3>
                    <p className="text-xs text-gray-600">
                      Provider: <span className="font-semibold text-[#d9532f]">{provider?.businessName || 'Local Repairman'}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-3 self-start sm:self-center">
                    <StatusBadge status={booking.status as BookingStatus} />
                    <Link href={`/booking/${booking._id}`}>
                      <Button variant="outline" size="sm">
                        View Details <ExternalLink className="w-3.5 h-3.5 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Status Stepper Timeline */}
                <StatusStepper
                  status={booking.status as BookingStatus}
                  statusHistory={booking.statusHistory}
                />

                {/* Details Footer */}
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-gray-600 bg-[#fbf9f5] p-4 rounded-2xl border border-[#f4efe6]">
                  <div className="flex items-center gap-4 flex-wrap">
                    <span className="flex items-center gap-1 font-semibold text-[#1b2a32]">
                      <Calendar className="w-3.5 h-3.5 text-[#d9532f]" />
                      {new Date(booking.scheduledDate).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-[#1b2a32]">
                      <Clock className="w-3.5 h-3.5 text-[#d9532f]" />
                      {booking.scheduledTime}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      {booking.address}, {booking.city}
                    </span>
                  </div>

                  {/* Review Action Button */}
                  {booking.status === 'COMPLETED' && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setReviewBooking(booking)}
                      className="bg-amber-600 hover:bg-amber-700 text-white"
                    >
                      <Star className="w-3.5 h-3.5 mr-1 fill-white" /> Leave Review
                    </Button>
                  )}

                  {booking.status === 'REVIEWED' && (
                    <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> Review Submitted
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Review Submission Modal */}
      {reviewBooking && (
        <ReviewModal
          isOpen={!!reviewBooking}
          onClose={() => setReviewBooking(null)}
          booking={reviewBooking}
          onSuccess={() => {
            fetchUserBookings();
            setReviewBooking(null);
          }}
        />
      )}
    </div>
  );
}
