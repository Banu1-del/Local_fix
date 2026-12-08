import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Service from '@/lib/models/Service';
import Provider from '@/lib/models/Provider';
import { getSession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'PROVIDER' && session.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized. Provider role required.' }, { status: 401 });
    }

    await dbConnect();
    const body = await req.json();
    const { category, title, description, price, priceUnit = 'flat rate', duration = '1-2 hours', active = true } = body;

    if (!category || !title || !description || price === undefined) {
      return NextResponse.json(
        { error: 'Category, title, description, and price are required' },
        { status: 400 }
      );
    }

    let providerId = session.providerId;
    if (!providerId) {
      const provider = await Provider.findOne({ userId: session.userId });
      if (!provider) {
        return NextResponse.json({ error: 'Provider profile not found' }, { status: 404 });
      }
      providerId = provider._id.toString();
    }

    const newService = await Service.create({
      providerId,
      category,
      title,
      description,
      price: Number(price),
      priceUnit,
      duration,
      active,
    });

    // Also update provider categoriesServed if category is not already listed
    const providerDoc = await Provider.findById(providerId);
    if (providerDoc && !providerDoc.categoriesServed.includes(category)) {
      providerDoc.categoriesServed.push(category);
      await providerDoc.save();
    }

    return NextResponse.json({ success: true, service: newService }, { status: 201 });
  } catch (error: unknown) {
    console.error('Error creating service:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
