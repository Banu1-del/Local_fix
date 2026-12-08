'use client';

import React, { useEffect, useState, useCallback, use } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/context/AuthContext';
import { StatusStepper } from '@/components/ui/StatusStepper';
import { StatusBadge, Badge, VerifiedBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { RatingStars } from '@/components/ui/RatingStars';
import { ReviewModal } from '@/components/reviews/ReviewModal';
import { IBooking, BookingStatus, IReview } from '@/lib/types';
import {
  Calendar,
  Clock,
  MapPin,
  Wrench,
  User,
  Phone,
  Mail,
  CheckCircle2,
  XCircle,
  CheckCheck,
  Star,
  ArrowLeft,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';

type EnrichedBookingDetail = IBooking & {
  review?: IReview | null;
};

export default function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user, loading: authLoading } = useAuth();

  const [booking, setBooking] = useState<EnrichedBookingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  const fetchBookingDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/bookings/${id}`);
      if (res.ok) {
        const data = await res.json();
        setBooking(data.booking);
      }
    } catch (err) {
      console.error('Failed to fetch booking detail:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchBookingDetail();
  }, [fetchBookingDetail]);

  if (loading || authLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-gray-500">
        Loading booking details...
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-heading font-bold text-2xl text-[#1b2a32]">Booking Not Found</h2>
        <p className="text-xs text-gray-600">The requested booking does not exist or you do not have permission to view it.</p>
        <Link href="/dashboard/user">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to My Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  const isCustomer = user?.id === booking.userId._id;
  const isProviderOwner = user?.providerId === booking.providerId._id || user?.id === booking.providerId.userId;

  const handleUpdateStatus = async (status: 'ACCEPTED' | 'REJECTED' | 'COMPLETED') => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/bookings/${booking._id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        fetchBookingDetail();
      }
    } catch (err) {
      console.error('Status update failed:', err);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back Button */}
      <Link
        href={isProviderOwner ? '/dashboard/provider' : '/dashboard/user'}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#d9532f]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      {/* Main Booking Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e8dfd1] shadow-xs bulletin-border space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#f4efe6] pb-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              Booking Tracking ID #{booking._id.slice(-8).toUpperCase()}
            </span>
            <h1 className="font-heading font-black text-2xl sm:text-3xl text-[#1b2a32]">
              {booking.serviceId?.title || 'Repair Service'}
            </h1>
            <Badge variant="terracotta" size="sm" className="mt-1">
              Category: {booking.serviceId?.category || 'General'}
            </Badge>
          </div>

          <StatusBadge status={booking.status as BookingStatus} />
        </div>

        {/* Horizontal Status Timeline Stepper */}
        <div className="py-2">
          <StatusStepper
            status={booking.status as BookingStatus}
            statusHistory={booking.statusHistory}
          />
        </div>

        {/* Scheduled Info & Address */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#fbf9f5] p-5 rounded-2xl border border-[#f4efe6] text-xs">
          <div className="space-y-1">
            <span className="text-gray-400 block font-bold uppercase text-[10px]">Scheduled Date</span>
            <span className="font-bold text-sm text-[#1b2a32] flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#d9532f]" />
              {new Date(booking.scheduledDate).toLocaleDateString([], {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-gray-400 block font-bold uppercase text-[10px]">Arrival Window</span>
            <span className="font-bold text-sm text-[#1b2a32] flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#d9532f]" />
              {booking.scheduledTime}
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-gray-400 block font-bold uppercase text-[10px]">Service Location</span>
            <span className="font-bold text-sm text-[#1b2a32] flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-gray-500" />
              {booking.address}, {booking.city}
            </span>
          </div>
        </div>

        {booking.notes && (
          <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-2xl text-xs space-y-1">
            <span className="font-bold text-amber-900 block">Job Notes & Instructions:</span>
            <p className="text-amber-950 leading-relaxed">&ldquo;{booking.notes}&rdquo;</p>
          </div>
        )}
      </div>

      {/* Customer & Provider Contact Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Provider Profile Card */}
        <div className="bg-white rounded-3xl p-6 border border-[#e8dfd1] space-y-4">
          <h3 className="font-heading font-bold text-sm text-gray-400 uppercase tracking-wider">
            Assigned Service Provider
          </h3>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#fcebe6] to-[#f4efe6] border border-[#d9532f]/30 flex items-center justify-center font-heading font-black text-xl text-[#d9532f] shrink-0">
              {booking.providerId?.businessName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-heading font-bold text-lg text-[#1b2a32]">
                  {booking.providerId?.businessName}
                </h4>
                {booking.providerId?.verified && <VerifiedBadge />}
              </div>
              <RatingStars
                rating={booking.providerId?.rating || 0}
                showScore
                reviewCount={booking.providerId?.reviewCount}
                size="sm"
              />
            </div>
          </div>
          <Link href={`/providers/${booking.providerId?._id}`}>
            <Button variant="outline" size="sm" className="w-full mt-2">
              View Provider Profile
            </Button>
          </Link>
        </div>

        {/* Customer Details Card */}
        <div className="bg-white rounded-3xl p-6 border border-[#e8dfd1] space-y-4">
          <h3 className="font-heading font-bold text-sm text-gray-400 uppercase tracking-wider">
            Customer Contact Information
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-[#1b2a32] text-sm">
              <User className="w-4 h-4 text-[#d9532f]" /> {booking.userId?.name}
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Mail className="w-4 h-4 text-gray-400" /> {booking.userId?.email}
            </div>
            {booking.userId?.phone && (
              <div className="flex items-center gap-2 text-gray-600">
                <Phone className="w-4 h-4 text-gray-400" /> {booking.userId.phone}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking Action Footer Bar */}
      <div className="bg-[#1b2a32] text-[#f4efe6] rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="block text-[11px] text-[#9cb0bc] uppercase tracking-wider">
            Total Service Amount
          </span>
          <span className="font-heading text-2xl font-bold text-[#d9532f]">
            ₹{booking.totalAmount || booking.serviceId?.price || 0}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Provider Actions */}
          {isProviderOwner && booking.status === 'REQUESTED' && (
            <>
              <Button
                variant="danger"
                size="md"
                loading={actionLoading}
                onClick={() => handleUpdateStatus('REJECTED')}
              >
                <XCircle className="w-4 h-4 mr-1.5" /> Decline Request
              </Button>
              <Button
                variant="primary"
                size="md"
                loading={actionLoading}
                onClick={() => handleUpdateStatus('ACCEPTED')}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                <CheckCircle2 className="w-4 h-4 mr-1.5" /> Accept Booking
              </Button>
            </>
          )}

          {(isProviderOwner || isCustomer) && booking.status === 'ACCEPTED' && (
            <Button
              variant="primary"
              size="md"
              loading={actionLoading}
              onClick={() => handleUpdateStatus('COMPLETED')}
            >
              <CheckCheck className="w-4 h-4 mr-1.5" /> Mark Work Completed
            </Button>
          )}

          {/* Customer Review Trigger */}
          {isCustomer && booking.status === 'COMPLETED' && (
            <Button
              variant="primary"
              size="md"
              onClick={() => setIsReviewModalOpen(true)}
              className="bg-amber-600 hover:bg-amber-700"
            >
              <Star className="w-4 h-4 mr-1.5 fill-white" /> Leave Neighborhood Review
            </Button>
          )}

          {booking.status === 'REVIEWED' && booking.review && (
            <div className="bg-[#131f24] p-3 rounded-xl border border-[#2b3d47] text-xs space-y-1">
              <span className="text-amber-400 font-bold flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400" /> Reviewed ({booking.review.rating}★)
              </span>
              <p className="text-gray-300 italic">&ldquo;{booking.review.comment}&rdquo;</p>
            </div>
          )}
        </div>
      </div>

      {/* Review Modal */}
      {isReviewModalOpen && (
        <ReviewModal
          isOpen={isReviewModalOpen}
          onClose={() => setIsReviewModalOpen(false)}
          booking={booking}
          onSuccess={() => {
            fetchBookingDetail();
            setIsReviewModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
