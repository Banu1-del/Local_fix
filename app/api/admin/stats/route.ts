import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/lib/models/User';
import Provider from '@/lib/models/Provider';
import Booking from '@/lib/models/Booking';
import Service from '@/lib/models/Service';
import Review from '@/lib/models/Review';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized. Admin role required.' }, { status: 403 });
    }

    await dbConnect();

    const [
      totalUsers,
      totalProviders,
      unverifiedProviders,
      totalBookings,
      completedBookings,
      totalServices,
      totalReviews,
      recentProviders,
      recentBookings,
    ] = await Promise.all([
      User.countDocuments(),
      Provider.countDocuments(),
      Provider.countDocuments({ verified: false }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: { $in: ['COMPLETED', 'REVIEWED'] } }),
      Service.countDocuments(),
      Review.countDocuments(),
      Provider.find({}).populate('userId', 'name email city').sort({ createdAt: -1 }).limit(10),
      Booking.find({}).populate('userId', 'name').populate('providerId', 'businessName').populate('serviceId', 'title').sort({ createdAt: -1 }).limit(10),
    ]);

    return NextResponse.json({
      success: true,
      stats: {
        totalUsers,
        totalProviders,
        unverifiedProviders,
        totalBookings,
        completedBookings,
        totalServices,
        totalReviews,
      },
      recentProviders,
      recentBookings,
    });
  } catch (error: unknown) {
    console.error('Error fetching admin stats:', error);
    return NextResponse.json({ error: 'Failed to fetch admin stats' }, { status: 500 });
  }
}
