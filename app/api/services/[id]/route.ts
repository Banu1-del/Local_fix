import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Service from '@/lib/models/Service';
import Provider from '@/lib/models/Provider';
import { getSession } from '@/lib/auth';

export async function PUT(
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

    const service = await Service.findById(id);
    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    const provider = await Provider.findById(service.providerId);
    if (!provider || (provider.userId.toString() !== session.userId && session.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { category, title, description, price, priceUnit, duration, active } = body;

    if (category) service.category = category;
    if (title) service.title = title;
    if (description) service.description = description;
    if (price !== undefined) service.price = Number(price);
    if (priceUnit) service.priceUnit = priceUnit;
    if (duration) service.duration = duration;
    if (active !== undefined) service.active = active;

    await service.save();

    return NextResponse.json({ success: true, service });
  } catch (error: unknown) {
    console.error('Error updating service:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function DELETE(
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

    const service = await Service.findById(id);
    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    const provider = await Provider.findById(service.providerId);
    if (!provider || (provider.userId.toString() !== session.userId && session.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await Service.findByIdAndDelete(id);

    return NextResponse.json({ success: true, message: 'Service deleted' });
  } catch (error: unknown) {
    console.error('Error deleting service:', error);
    return NextResponse.json({ error: 'Failed to delete service' }, { status: 500 });
  }
}
