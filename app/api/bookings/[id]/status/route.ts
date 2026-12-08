import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Booking from '@/lib/models/Booking';
import Provider from '@/lib/models/Provider';
import Service from '@/lib/models/Service';
import { getSession } from '@/lib/auth';
import { createNotification } from '@/lib/notifications';
import { BookingStatus } from '@/lib/types';

export async function PATCH(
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
    const body = await req.json();
    const { status, note } = body as { status: BookingStatus; note?: string };

    const validStatuses: BookingStatus[] = ['ACCEPTED', 'REJECTED', 'COMPLETED'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status update' }, { status: 400 });
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    const provider = await Provider.findById(booking.providerId);
    const service = await Service.findById(booking.serviceId);

    const isCustomer = booking.userId.toString() === session.userId;
    const isProviderOwner = provider && provider.userId.toString() === session.userId;
    const isAdmin = session.role === 'ADMIN';

    if (!isCustomer && !isProviderOwner && !isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Update status
    booking.status = status;
    booking.statusHistory.push({
      status,
      timestamp: new Date(),
      note: note || `Status updated to ${status} by ${session.name}`,
    });

    await booking.save();

    // Trigger notification
    const serviceTitle = service?.title || 'Service';
    if (status === 'ACCEPTED') {
      await createNotification({
        userId: booking.userId.toString(),
        title: 'Booking Accepted! 🎉',
        message: `${provider?.businessName || 'Provider'} accepted your booking for ${serviceTitle}.`,
        link: `/booking/${booking._id}`,
        type: 'BOOKING_ACCEPTED',
      });
    } else if (status === 'REJECTED') {
      await createNotification({
        userId: booking.userId.toString(),
        title: 'Booking Request Declined',
        message: `${provider?.businessName || 'Provider'} was unable to accept your request for ${serviceTitle}.`,
        link: `/booking/${booking._id}`,
        type: 'BOOKING_REJECTED',
      });
    } else if (status === 'COMPLETED') {
      // Notify customer to leave a review
      await createNotification({
        userId: booking.userId.toString(),
        title: 'Service Completed! ⭐',
        message: `Your booking for ${serviceTitle} has been marked complete. Tap here to leave a review!`,
        link: `/booking/${booking._id}`,
        type: 'BOOKING_COMPLETED',
      });
    }

    return NextResponse.json({
      success: true,
      booking,
    });
  } catch (error: unknown) {
    console.error('Error updating booking status:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
