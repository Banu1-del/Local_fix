import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/lib/models/User';
import Provider from '@/lib/models/Provider';
import { hashPassword, signToken, AUTH_COOKIE_NAME } from '@/lib/auth';
import { AuthSession } from '@/lib/types';

export async function POST(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();
    const { name, email, password, role = 'USER', phone, city = 'Austin', businessName, categoriesServed, bio } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Name, email, and password are required' },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json(
        { error: 'An account with this email already exists' },
        { status: 409 }
      );
    }

    const hashedPassword = await hashPassword(password);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role.toUpperCase(),
      phone,
      city,
    });

    let providerId: string | undefined = undefined;

    if (user.role === 'PROVIDER') {
      const provider = await Provider.create({
        userId: user._id,
        businessName: businessName || `${user.name}'s Services`,
        bio: bio || 'Local professional providing quality repair and maintenance services.',
        categoriesServed: Array.isArray(categoriesServed) ? categoriesServed : ['Plumbing'],
        serviceAreas: [city],
        verified: false,
      });
      providerId = provider._id.toString();
    }

    const sessionPayload: AuthSession = {
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      providerId,
    };

    const token = signToken(sessionPayload);

    const response = NextResponse.json(
      {
        success: true,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          city: user.city,
          providerId,
        },
      },
      { status: 201 }
    );

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    });

    return response;
  } catch (error: unknown) {
    console.error('Registration error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
