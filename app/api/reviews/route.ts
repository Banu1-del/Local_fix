import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Review from '@/lib/models/Review';
import Booking from '@/lib/models/Booking';
import Provider from '@/lib/models/Provider';
import User from '@/lib/models/User';
import { getSession } from '@/lib/auth';
import { createNotification } from '@/lib/notifications';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Please log in to submit a review' }, { status: 401 });
    }

    await dbConnect();
    const body = await req.json();
    const { bookingId, rating, comment } = body;

    if (!bookingId || !rating || !comment) {
      return NextResponse.json(
        { error: 'Booking ID, rating (1-5), and comment are required' },
        { status: 400 }
      );
    }

    const numRating = Number(rating);
    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      return NextResponse.json({ error: 'Rating must be a number between 1 and 5' }, { status: 400 });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    if (booking.userId.toString() !== session.userId) {
      return NextResponse.json({ error: 'You can only review your own completed bookings' }, { status: 403 });
    }

    if (booking.status !== 'COMPLETED') {
      return NextResponse.json(
        { error: 'Reviews can only be submitted for completed bookings' },
        { status: 400 }
      );
    }

    // Check if review already exists for this booking
    const existingReview = await Review.findOne({ bookingId });
    if (existingReview) {
      return NextResponse.json(
        { error: 'You have already submitted a review for this booking' },
        { status: 409 }
      );
    }

    // Create review
    const review = await Review.create({
      bookingId,
      providerId: booking.providerId,
      userId: session.userId,
      rating: numRating,
      comment: comment.trim(),
    });

    // Mark booking as REVIEWED
    booking.status = 'REVIEWED';
    booking.statusHistory.push({
      status: 'REVIEWED',
      timestamp: new Date(),
      note: `Review left by customer (${numRating}★)`,
    });
    await booking.save();

    // Recalculate Provider aggregate rating and reviewCount
    const allProviderReviews = await Review.find({ providerId: booking.providerId });
    const totalRating = allProviderReviews.reduce((sum, r) => sum + r.rating, 0);
    const reviewCount = allProviderReviews.length;
    const newAverageRating = reviewCount > 0 ? Number((totalRating / reviewCount).toFixed(1)) : 0;

    const provider = await Provider.findByIdAndUpdate(
      booking.providerId,
      {
        rating: newAverageRating,
        reviewCount,
      },
      { new: true }
    );

    // Notify provider
    const customer = await User.findById(session.userId);
    if (provider) {
      await createNotification({
        userId: provider.userId.toString(),
        title: 'New Customer Review! ⭐',
        message: `${customer?.name || 'A customer'} left a ${numRating}-star review: "${comment.slice(0, 60)}${comment.length > 60 ? '...' : ''}"`,
        link: `/providers/${provider._id}`,
        type: 'NEW_REVIEW',
      });
    }

    return NextResponse.json({ success: true, review }, { status: 201 });
  } catch (error: unknown) {
    console.error('Error creating review:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
