import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Booking from '@/lib/models/Booking';
import Review from '@/lib/models/Review';
import { getSession } from '@/lib/auth';
import '@/lib/models/User';
import '@/lib/models/Provider';
import '@/lib/models/Service';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { id } = await params;

    const booking = await Booking.findById(id)
      .populate('userId', 'name email phone city')
      .populate('providerId', 'businessName rating reviewCount verified avatarUrl responseTime categoriesServed userId')
      .populate('serviceId', 'title category description price priceUnit duration');

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // Check if user has permission to view this booking
    const isCustomer = booking.userId._id.toString() === session.userId;
    // providerId is populated, check providerId.userId or session.providerId
    const providerObj = booking.providerId as unknown as { _id: { toString(): string }; userId: { toString(): string } };
    const isProvider = providerObj && (providerObj._id.toString() === session.providerId || providerObj.userId?.toString() === session.userId);
    const isAdmin = session.role === 'ADMIN';

    if (!isCustomer && !isProvider && !isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Check if there is an existing review for this booking
    const review = await Review.findOne({ bookingId: booking._id });

    return NextResponse.json({
      success: true,
      booking: {
        ...booking.toObject(),
        review: review || null,
      },
    });
  } catch (error: unknown) {
    console.error('Error fetching booking detail:', error);
    return NextResponse.json({ error: 'Failed to fetch booking detail' }, { status: 500 });
  }
}
