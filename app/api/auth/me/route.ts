import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import dbConnect from '@/lib/db';
import User from '@/lib/models/User';
import Provider from '@/lib/models/Provider';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    await dbConnect();
    const user = await User.findById(session.userId).select('-password');
    if (!user) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    let provider = null;
    if (user.role === 'PROVIDER') {
      provider = await Provider.findOne({ userId: user._id });
    }

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        city: user.city,
        providerId: provider?._id.toString() || session.providerId,
        providerProfile: provider || null,
      },
    });
  } catch (error: unknown) {
    console.error('Error fetching current user:', error);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
