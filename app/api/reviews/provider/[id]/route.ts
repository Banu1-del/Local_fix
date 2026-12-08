import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Review from '@/lib/models/Review';
import '@/lib/models/User';
import '@/lib/models/Booking';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;

    const reviews = await Review.find({ providerId: id })
      .populate('userId', 'name city')
      .populate({
        path: 'bookingId',
        populate: { path: 'serviceId', select: 'title category' },
      })
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, count: reviews.length, reviews });
  } catch (error: unknown) {
    console.error('Error fetching provider reviews:', error);
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 });
  }
}
