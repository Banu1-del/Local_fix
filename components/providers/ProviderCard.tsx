import React from 'react';
import Link from 'next/link';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { VerifiedBadge, Badge } from '../ui/Badge';
import { RatingStars } from '../ui/RatingStars';
import { Clock, MapPin, Wrench, Shield } from 'lucide-react';
import { IProvider } from '@/lib/types';

interface ProviderCardProps {
  provider: IProvider;
  onSelectService?: (provider: IProvider) => void;
}

export function ProviderCard({ provider, onSelectService }: ProviderCardProps) {
  const ownerName = typeof provider.userId === 'object' ? provider.userId?.name : undefined;
  const providerName = provider.businessName || ownerName || 'Local Tradesman';

  return (
    <Card className="flex flex-col justify-between h-full group relative overflow-hidden">
      {/* Top Banner accent */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#d9532f] via-[#c84b27] to-[#1b2a32]" />

      <div>
        {/* Header: Avatar, Name & Verified Badge */}
        <div className="flex items-start justify-between gap-3 mb-4 pt-1">
          <div className="flex items-center gap-3.5">
            {/* Avatar / Photo treatment - softly clipped circular */}
            <div className="relative">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#fcebe6] to-[#f4efe6] border-2 border-[#d9532f]/20 flex items-center justify-center text-[#d9532f] font-heading font-black text-xl shadow-xs overflow-hidden">
                {provider.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={provider.avatarUrl}
                    alt={providerName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{providerName.charAt(0).toUpperCase()}</span>
                )}
              </div>
              {provider.verified && (
                <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-0.5 shadow-xs" title="Verified Provider">
                  <Shield className="w-3.5 h-3.5 fill-emerald-500" />
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-heading font-bold text-lg text-[#1b2a32] group-hover:text-[#d9532f] transition-colors leading-tight">
                  {providerName}
                </h3>
              </div>
              {ownerName && ownerName !== providerName && (
                <p className="text-xs text-gray-500 font-medium">Operated by {ownerName}</p>
              )}
              <div className="flex items-center gap-2 mt-1">
                {provider.verified ? (
                  <VerifiedBadge />
                ) : (
                  <Badge variant="cream" size="sm">Local Pro</Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Rating & Response Time Trust Bar */}
        <div className="bg-[#fbf9f5] border border-[#f4efe6] rounded-xl p-2.5 flex items-center justify-between mb-4">
          <RatingStars
            rating={provider.rating}
            showScore
            reviewCount={provider.reviewCount}
            size="sm"
          />
          <div className="flex items-center gap-1 text-[11px] font-medium text-gray-600">
            <Clock className="w-3.5 h-3.5 text-[#d9532f]" />
            <span>Resp: {provider.responseTime || '~30m'}</span>
          </div>
        </div>

        {/* Bio snippet */}
        {provider.bio && (
          <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed mb-4">
            {provider.bio}
          </p>
        )}

        {/* Categories Served Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {provider.categoriesServed?.map((cat, idx) => (
            <Badge key={idx} variant="terracotta" size="sm">
              <Wrench className="w-3 h-3" /> {cat}
            </Badge>
          ))}
        </div>

        {/* Service Areas */}
        {provider.serviceAreas && provider.serviceAreas.length > 0 && (
          <div className="flex items-center gap-1 text-[11px] text-gray-500 mb-4">
            <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span className="truncate">Areas: {provider.serviceAreas.join(', ')}</span>
          </div>
        )}
      </div>

      {/* Card Footer: Starting Price & View Profile / Book CTA */}
      <div className="pt-3 border-t border-[#f4efe6] flex items-center justify-between gap-2 mt-2">
        <div>
          <span className="block text-[10px] uppercase tracking-wider font-semibold text-gray-400">
            Starting from
          </span>
          <span className="text-base font-bold text-[#1b2a32]">
            {provider.startingPrice ? `₹${provider.startingPrice}` : 'Custom Quote'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link href={`/providers/${provider._id}`}>
            <Button variant="outline" size="sm">
              Profile
            </Button>
          </Link>
          <Button
            variant="primary"
            size="sm"
            onClick={() => onSelectService ? onSelectService(provider) : null}
          >
            Book Now
          </Button>
        </div>
      </div>
    </Card>
  );
}
