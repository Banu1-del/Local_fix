import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Booking from '@/lib/models/Booking';
import Service from '@/lib/models/Service';
import Provider from '@/lib/models/Provider';
import User from '@/lib/models/User';
import { getSession } from '@/lib/auth';
import { createNotification } from '@/lib/notifications';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Please log in to request a booking' }, { status: 401 });
    }

    await dbConnect();
    const body = await req.json();
    const { providerId, serviceId, scheduledDate, scheduledTime, address, city, notes } = body;

    if (!providerId || !serviceId || !scheduledDate || !scheduledTime || !address) {
      return NextResponse.json(
        { error: 'Provider, service, date, time, and address are required' },
        { status: 400 }
      );
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    const provider = await Provider.findById(providerId);
    if (!provider) {
      return NextResponse.json({ error: 'Provider not found' }, { status: 404 });
    }

    const booking = await Booking.create({
      userId: session.userId,
      providerId,
      serviceId,
      status: 'REQUESTED',
      scheduledDate: new Date(scheduledDate),
      scheduledTime,
      address,
      city: city || 'Austin',
      notes,
      totalAmount: service.price,
      statusHistory: [
        {
          status: 'REQUESTED',
          timestamp: new Date(),
          note: 'Booking requested by customer',
        },
      ],
    });

    // Notify provider (provider.userId)
    const customer = await User.findById(session.userId);
    await createNotification({
      userId: provider.userId.toString(),
      title: 'New Booking Request',
      message: `${customer?.name || 'A customer'} requested ${service.title} for ${new Date(scheduledDate).toLocaleDateString()}`,
      link: `/booking/${booking._id}`,
      type: 'BOOKING_REQUEST',
    });

    return NextResponse.json({ success: true, booking }, { status: 201 });
  } catch (error: unknown) {
    console.error('Error creating booking:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    let query: Record<string, unknown> = {};

    if (session.role === 'PROVIDER') {
      let providerId = session.providerId;
      if (!providerId) {
        const provider = await Provider.findOne({ userId: session.userId });
        if (provider) providerId = provider._id.toString();
      }
      if (providerId) {
        query = { providerId };
      } else {
        return NextResponse.json({ success: true, bookings: [] });
      }
    } else if (session.role === 'USER') {
      query = { userId: session.userId };
    }
    // If ADMIN, query stays empty to fetch all bookings

    const bookings = await Booking.find(query)
      .populate('userId', 'name email phone')
      .populate('providerId', 'businessName rating verified avatarUrl responseTime')
      .populate('serviceId', 'title category price duration')
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, count: bookings.length, bookings });
  } catch (error: unknown) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 });
  }
}
