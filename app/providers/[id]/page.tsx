'use client';

import React, { useEffect, useState, use } from 'react';
import { Button } from '@/components/ui/Button';
import { Badge, VerifiedBadge } from '@/components/ui/Badge';
import { RatingStars } from '@/components/ui/RatingStars';
import { BookingModal } from '@/components/bookings/BookingModal';
import { IProvider, IService, IReview } from '@/lib/types';
import {
  Clock,
  MapPin,
  Wrench,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  MessageSquare,
  ArrowLeft,
  User,
} from 'lucide-react';
import Link from 'next/link';

type ProviderDetailData = IProvider & {
  services: IService[];
  reviews: (IReview & { userId?: { name?: string }; bookingId?: { serviceId?: { title?: string } } })[];
};

export default function ProviderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const [provider, setProvider] = useState<ProviderDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<IService | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  useEffect(() => {
    async function fetchProviderDetail() {
      try {
        const res = await fetch(`/api/providers/${id}`);
        if (res.ok) {
          const data = await res.json();
          setProvider(data.provider);
        }
      } catch (err) {
        console.error('Failed to load provider profile:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchProviderDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 space-y-6">
        <div className="h-48 rounded-3xl bg-white animate-shimmer" />
        <div className="h-64 rounded-3xl bg-white animate-shimmer" />
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-heading text-2xl font-bold text-[#1b2a32]">Provider Profile Not Found</h2>
        <p className="text-xs text-gray-600">The provider you are looking for does not exist or has been removed.</p>
        <Link href="/search">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Search
          </Button>
        </Link>
      </div>
    );
  }

  const handleBookService = (service?: IService) => {
    setSelectedService(service || null);
    setIsBookingOpen(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back Link */}
      <Link href="/search" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#d9532f]">
        <ArrowLeft className="w-4 h-4" /> Back to Search Results
      </Link>

      {/* Provider Hero Profile Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e8dfd1] shadow-xs relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#d9532f] via-[#c84b27] to-[#1b2a32]" />

        <div className="flex flex-col md:flex-row items-start justify-between gap-6 pt-2">
          {/* Avatar & Info */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#fcebe6] to-[#f4efe6] border-2 border-[#d9532f]/30 flex items-center justify-center font-heading font-black text-3xl text-[#d9532f] shadow-sm overflow-hidden shrink-0">
              {provider.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={provider.avatarUrl} alt={provider.businessName} className="w-full h-full object-cover" />
              ) : (
                <span>{provider.businessName.charAt(0).toUpperCase()}</span>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#1b2a32]">
                  {provider.businessName}
                </h1>
                {provider.verified && <VerifiedBadge />}
              </div>

              {provider.userId?.name && (
                <p className="text-xs text-gray-500 font-medium">Operated by {provider.userId.name}</p>
              )}

              <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600 pt-1">
                <RatingStars rating={provider.rating} showScore reviewCount={provider.reviewCount} />
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#d9532f]" /> Response: {provider.responseTime || '~30 mins'}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-gray-400" /> {provider.serviceAreas?.join(', ') || 'Austin'}
                </span>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="w-full md:w-auto">
            <Button variant="primary" size="lg" className="w-full md:w-auto" onClick={() => handleBookService()}>
              <Calendar className="w-4 h-4 mr-1.5" /> Book Service Now
            </Button>
          </div>
        </div>

        {/* Bio */}
        {provider.bio && (
          <div className="mt-6 pt-6 border-t border-[#f4efe6]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">About the Business</h3>
            <p className="text-sm text-gray-700 leading-relaxed">{provider.bio}</p>
          </div>
        )}

        {/* Specialties Tags */}
        <div className="mt-4 flex flex-wrap gap-2">
          {provider.categoriesServed.map((cat, idx) => (
            <Badge key={idx} variant="terracotta">
              <Wrench className="w-3.5 h-3.5" /> {cat}
            </Badge>
          ))}
        </div>
      </div>

      {/* Services List Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading font-bold text-2xl text-[#1b2a32]">Services & Pricing</h2>
          <span className="text-xs text-gray-500">{provider.services?.length || 0} active services available</span>
        </div>

        {provider.services?.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-[#e8dfd1] text-xs text-gray-500">
            This provider currently has no listed active services.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {provider.services?.map((service) => (
              <div
                key={service._id}
                className="bg-white rounded-2xl p-5 border border-[#e8dfd1] bulletin-border flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-heading font-bold text-lg text-[#1b2a32]">{service.title}</h3>
                    <Badge variant="cream" size="sm">{service.category}</Badge>
                  </div>
                  <p className="text-xs text-gray-600 mb-4 leading-relaxed">{service.description}</p>
                </div>

                <div className="pt-3 border-t border-[#f4efe6] flex items-center justify-between">
                  <div>
                    <span className="font-heading font-bold text-xl text-[#d9532f]">
                      ₹{service.price}
                    </span>
                    <span className="text-[11px] text-gray-500 ml-1">/{service.priceUnit || 'flat rate'} • {service.duration || '1-2h'}</span>
                  </div>

                  <Button variant="primary" size="sm" onClick={() => handleBookService(service)}>
                    Select Service
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Customer Reviews Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading font-bold text-2xl text-[#1b2a32]">
            Neighborhood Verified Reviews ({provider.reviewCount})
          </h2>
          <RatingStars rating={provider.rating} showScore />
        </div>

        {provider.reviews?.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-[#e8dfd1] text-xs text-gray-500 space-y-2">
            <MessageSquare className="w-8 h-8 text-gray-300 mx-auto" />
            <p>No customer reviews yet. Be the first to book and review!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {provider.reviews?.map((review) => (
              <div key={review._id} className="bg-white rounded-2xl p-5 border border-[#e8dfd1]">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[#f4efe6] text-[#1b2a32] font-bold text-xs flex items-center justify-center">
                      <User className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-[#1b2a32]">
                      {review.userId?.name || 'Verified Customer'}
                    </span>
                    <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-semibold">
                      Verified Booking
                    </span>
                  </div>

                  <span className="text-[11px] text-gray-400">
                    {new Date(review.createdAt).toLocaleDateString([], {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>

                <div className="mb-2">
                  <RatingStars rating={review.rating} size="sm" />
                </div>

                <p className="text-xs text-gray-700 leading-relaxed italic">
                  &ldquo;{review.comment}&rdquo;
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {isBookingOpen && (
        <BookingModal
          isOpen={isBookingOpen}
          onClose={() => setIsBookingOpen(false)}
          provider={provider}
          service={selectedService}
          allServices={provider.services || []}
        />
      )}
    </div>
  );
}
