import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Provider from '@/lib/models/Provider';
import Service from '@/lib/models/Service';
import Review from '@/lib/models/Review';
import { getSession } from '@/lib/auth';
import '@/lib/models/User';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;

    const provider = await Provider.findById(id).populate('userId', 'name email phone city');
    if (!provider) {
      return NextResponse.json({ error: 'Provider not found' }, { status: 404 });
    }

    const services = await Service.find({ providerId: provider._id, active: true }).sort({ price: 1 });
    const reviews = await Review.find({ providerId: provider._id })
      .populate('userId', 'name')
      .sort({ createdAt: -1 })
      .limit(20);

    return NextResponse.json({
      success: true,
      provider: {
        ...provider.toObject(),
        services,
        reviews,
      },
    });
  } catch (error: unknown) {
    console.error('Error fetching provider detail:', error);
    return NextResponse.json({ error: 'Failed to fetch provider detail' }, { status: 500 });
  }
}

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

    const provider = await Provider.findById(id);
    if (!provider) {
      return NextResponse.json({ error: 'Provider not found' }, { status: 404 });
    }

    // Check permission: must be provider owner or ADMIN
    const isOwner = provider.userId.toString() === session.userId;
    const isAdmin = session.role === 'ADMIN';

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const {
      businessName,
      bio,
      categoriesServed,
      serviceAreas,
      responseTime,
      avatarUrl,
      verified,
    } = body;

    if (businessName) provider.businessName = businessName;
    if (bio !== undefined) provider.bio = bio;
    if (categoriesServed) provider.categoriesServed = categoriesServed;
    if (serviceAreas) provider.serviceAreas = serviceAreas;
    if (responseTime) provider.responseTime = responseTime;
    if (avatarUrl !== undefined) provider.avatarUrl = avatarUrl;

    // Only Admin can toggle verified flag directly
    if (isAdmin && verified !== undefined) {
      provider.verified = verified;
    }

    await provider.save();

    return NextResponse.json({
      success: true,
      provider,
    });
  } catch (error: unknown) {
    console.error('Error updating provider:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
