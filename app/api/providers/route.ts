import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Provider from '@/lib/models/Provider';
import Service from '@/lib/models/Service';
import '@/lib/models/User';

export async function GET(req: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);

    const category = searchParams.get('category');
    const city = searchParams.get('city');
    const query = searchParams.get('query');
    const minRating = parseFloat(searchParams.get('minRating') || '0');
    const verifiedOnly = searchParams.get('verified') === 'true';
    const sortBy = searchParams.get('sortBy') || 'rating'; // rating | reviews | name

    const filter: Record<string, unknown> = {};

    if (category && category !== 'All') {
      filter.categoriesServed = { $in: [category] };
    }

    if (city && city !== 'All') {
      filter.serviceAreas = { $in: [city] };
    }

    if (verifiedOnly) {
      filter.verified = true;
    }

    if (minRating > 0) {
      filter.rating = { $gte: minRating };
    }

    if (query) {
      filter.$or = [
        { businessName: { $regex: query, $options: 'i' } },
        { bio: { $regex: query, $options: 'i' } },
        { categoriesServed: { $regex: query, $options: 'i' } },
      ];
    }

    let sortOption: Record<string, 1 | -1> = { rating: -1, reviewCount: -1 };
    if (sortBy === 'reviews') {
      sortOption = { reviewCount: -1, rating: -1 };
    } else if (sortBy === 'name') {
      sortOption = { businessName: 1 };
    }

    const providers = await Provider.find(filter)
      .populate('userId', 'name email phone city')
      .sort(sortOption)
      .lean();

    // Fetch active services for each provider
    const providerIds = providers.map((p) => p._id);
    const services = await Service.find({ providerId: { $in: providerIds }, active: true }).lean();

    const servicesMap = new Map<string, typeof services>();
    services.forEach((service) => {
      const pid = service.providerId.toString();
      if (!servicesMap.has(pid)) {
        servicesMap.set(pid, []);
      }
      servicesMap.get(pid)?.push(service);
    });

    const enrichedProviders = providers.map((p) => {
      const pServices = servicesMap.get(p._id.toString()) || [];
      const startingPrice = pServices.length > 0
        ? Math.min(...pServices.map((s) => s.price))
        : null;

      return {
        ...p,
        services: pServices,
        startingPrice,
      };
    });

    return NextResponse.json({
      success: true,
      count: enrichedProviders.length,
      providers: enrichedProviders,
    });
  } catch (error: unknown) {
    console.error('Error fetching providers:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
