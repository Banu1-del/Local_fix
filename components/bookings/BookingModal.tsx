'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { IProvider, IService } from '@/lib/types';
import { Calendar, Clock, MapPin, FileText, CheckCircle2 } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  provider: IProvider | null;
  service?: IService | null;
  allServices?: IService[];
}

const TIME_SLOTS = [
  '08:00 AM - 10:00 AM',
  '10:00 AM - 12:00 PM',
  '12:00 PM - 02:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
];

export function BookingModal({
  isOpen,
  onClose,
  provider,
  service: initialService,
  allServices = [],
}: BookingModalProps) {
  const router = useRouter();
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialService?._id || (allServices.length > 0 ? allServices[0]._id : '')
  );
  const [scheduledDate, setScheduledDate] = useState<string>(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [scheduledTime, setScheduledTime] = useState<string>(TIME_SLOTS[0]);
  const [address, setAddress] = useState<string>('');
  const [city, setCity] = useState<string>(provider?.serviceAreas?.[0] || 'Austin');
  const [notes, setNotes] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Update selected service if initialService prop changes
  React.useEffect(() => {
    if (initialService) {
      setSelectedServiceId(initialService._id);
    } else if (allServices.length > 0) {
      setSelectedServiceId(allServices[0]._id);
    }
  }, [initialService, allServices]);

  if (!provider) return null;

  const currentService =
    allServices.find((s) => s._id === selectedServiceId) || initialService;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentService) {
      setError('Please select a service');
      return;
    }
    if (!address.trim()) {
      setError('Please provide your service address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerId: provider._id,
          serviceId: currentService._id,
          scheduledDate,
          scheduledTime,
          address,
          city,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit booking request');
      }

      onClose();
      router.push(`/booking/${data.booking._id}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Booking failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Book ${provider.businessName}`}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl">
            {error}
          </div>
        )}

        {/* Select Service */}
        <div>
          <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1.5">
            Select Service
          </label>
          {allServices.length > 0 ? (
            <select
              value={selectedServiceId}
              onChange={(e) => setSelectedServiceId(e.target.value)}
              className="w-full p-3 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-sm font-semibold text-[#1b2a32] focus:ring-2 focus:ring-[#d9532f]"
            >
              {allServices.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.title} — ₹{s.price} ({s.duration || '1-2h'})
                </option>
              ))}
            </select>
          ) : currentService ? (
            <div className="p-3 bg-[#fdf6f3] border border-[#f7d5ca] rounded-xl flex items-center justify-between">
              <div>
                <span className="font-bold text-sm text-[#1b2a32]">{currentService.title}</span>
                <p className="text-xs text-gray-600">{currentService.description}</p>
              </div>
              <span className="font-bold text-base text-[#d9532f]">₹{currentService.price}</span>
            </div>
          ) : null}
        </div>

        {/* Date and Time Slot */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#d9532f]" /> Service Date
            </label>
            <input
              type="date"
              value={scheduledDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setScheduledDate(e.target.value)}
              required
              className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs font-semibold text-[#1b2a32] focus:ring-2 focus:ring-[#d9532f]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#d9532f]" /> Arrival Window
            </label>
            <select
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs font-semibold text-[#1b2a32] focus:ring-2 focus:ring-[#d9532f]"
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Address and City */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#d9532f]" /> Service Street Address
            </label>
            <input
              type="text"
              placeholder="e.g. 1402 Oak Lawn Ave, Apt 4"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs font-medium text-[#1b2a32] focus:ring-2 focus:ring-[#d9532f]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1">
              City
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
              className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs font-medium text-[#1b2a32] focus:ring-2 focus:ring-[#d9532f]"
            />
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1 flex items-center gap-1">
            <FileText className="w-3.5 h-3.5 text-gray-400" /> Special Instructions / Problem Details
          </label>
          <textarea
            rows={3}
            placeholder="Describe the issue (e.g. kitchen sink dripping, need breaker box inspected)..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full p-2.5 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs font-normal text-[#1b2a32] focus:ring-2 focus:ring-[#d9532f]"
          />
        </div>

        {/* Price & Guarantee Summary */}
        <div className="bg-[#1b2a32] text-[#f4efe6] rounded-2xl p-4 flex items-center justify-between">
          <div>
            <span className="block text-[11px] text-[#9cb0bc] uppercase tracking-wider">
              Total Base Price
            </span>
            <span className="font-heading text-xl font-bold text-[#d9532f]">
              ₹{currentService?.price || 0}{' '}
              <span className="text-xs text-gray-300 font-sans">({currentService?.priceUnit || 'flat rate'})</span>
            </span>
          </div>
          <div className="text-right text-[11px] text-[#9cb0bc]">
            <span className="flex items-center gap-1 justify-end text-emerald-400 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" /> No advance payment
            </span>
            <span>Pay directly upon completion</span>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-2 flex items-center justify-end gap-3">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="md" loading={loading}>
            Send Booking Request
          </Button>
        </div>
      </form>
    </Modal>
  );
}
