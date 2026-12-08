'use client';

import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { RatingStars } from '../ui/RatingStars';
import { IBooking } from '@/lib/types';
import { Star, MessageSquare } from 'lucide-react';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: IBooking | null;
  onSuccess?: () => void;
}

export function ReviewModal({ isOpen, onClose, booking, onSuccess }: ReviewModalProps) {
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!booking) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      setError('Please provide a brief review comment');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: booking._id,
          rating,
          comment: comment.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit review');
      }

      onClose();
      if (onSuccess) onSuccess();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Review submission failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Leave Neighborhood Review">
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl">
            {error}
          </div>
        )}

        {/* Rating Header */}
        <div className="text-center bg-[#fbf9f5] border border-[#e8dfd1] rounded-2xl p-5">
          <span className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
            Overall Rating
          </span>
          <RatingStars
            rating={rating}
            interactive
            size="lg"
            onRatingChange={(newRating) => setRating(newRating)}
            className="justify-center"
          />
          <span className="block text-sm font-bold text-[#d9532f] mt-2">
            {rating === 5 && 'Outstanding Job! 🌟'}
            {rating === 4 && 'Very Good Service 👍'}
            {rating === 3 && 'Average / Satisfactory'}
            {rating === 2 && 'Needs Improvement'}
            {rating === 1 && 'Unsatisfactory'}
          </span>
        </div>

        {/* Review Comment */}
        <div>
          <label className="block text-xs font-bold text-[#1b2a32] uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <MessageSquare className="w-3.5 h-3.5 text-[#d9532f]" /> Your Feedback & Recommendation
          </label>
          <textarea
            rows={4}
            required
            placeholder="Share details about punctuality, quality of work, cleanliness, and communication..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full p-3 bg-[#fbf9f5] border border-[#e8dfd1] rounded-xl text-xs font-normal text-[#1b2a32] focus:ring-2 focus:ring-[#d9532f]"
          />
        </div>

        {/* Note */}
        <p className="text-[11px] text-gray-500 bg-amber-50 border border-amber-200 p-2.5 rounded-xl flex items-center gap-2">
          <Star className="w-4 h-4 text-amber-500 shrink-0" />
          Your verified review directly updates the provider’s public neighborhood score.
        </p>

        {/* Actions */}
        <div className="pt-2 flex items-center justify-end gap-3">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="md" loading={loading}>
            Post Verified Review
          </Button>
        </div>
      </form>
    </Modal>
  );
}
