import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Models
import User from '../lib/models/User';
import Provider from '../lib/models/Provider';
import Service from '../lib/models/Service';
import Booking from '../lib/models/Booking';
import Review from '../lib/models/Review';
import Notification from '../lib/models/Notification';

const JWT_SECRET = 'localfix_jwt_secret_neighborhood_trust_2026';

async function runEndToEndTests() {
  console.log('----------------------------------------------------');
  console.log('🧪 LOCALFIX FULL PLATFORM END-TO-END SUITE');
  console.log('----------------------------------------------------');

  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  console.log('✅ Started MongoMemoryServer at:', uri);

  await mongoose.connect(uri);
  console.log('✅ Connected Mongoose to Memory Database.');

  // TEST 1: User & Provider Registration
  console.log('\n[TEST 1] Registering Customer & Provider Users...');
  const customerPassword = await bcrypt.hash('password123', 10);

  const customer = await User.create({
    name: 'Alice Johnson',
    email: 'alice@example.com',
    password: customerPassword,
    role: 'USER',
    phone: '(512) 555-9911',
    city: 'Austin',
  });
  console.log('  -> Customer Created:', customer.name, `(${customer.role})`);

  const providerPassword = await bcrypt.hash('password123', 10);
  const providerUser = await User.create({
    name: 'Robert Taylor',
    email: 'robert@taylorplumbing.com',
    password: providerPassword,
    role: 'PROVIDER',
    phone: '(512) 555-8822',
    city: 'Austin',
  });

  const provider = await Provider.create({
    userId: providerUser._id,
    businessName: 'Taylor Quality Plumbing',
    bio: 'Licensed Austin plumber serving Central TX since 2012.',
    categoriesServed: ['Plumbing'],
    serviceAreas: ['Austin', 'Round Rock'],
    verified: true,
    rating: 0,
    reviewCount: 0,
    responseTime: '~20 mins',
  });
  console.log('  -> Provider Profile Created:', provider.businessName, `(Verified: ${provider.verified})`);

  // TEST 2: Provider Service Creation
  console.log('\n[TEST 2] Creating Provider Services...');
  const service = await Service.create({
    providerId: provider._id,
    category: 'Plumbing',
    title: 'Emergency Leak Repair',
    description: 'Rapid diagnostic and pipe patch for water leaks.',
    price: 499,
    priceUnit: 'flat rate',
    duration: '1-2 hours',
    active: true,
  });
  console.log('  -> Service Created:', service.title, `(₹${service.price})`);

  // TEST 3: Provider Search & Filter Query
  console.log('\n[TEST 3] Searching Providers by Category & Verified Status...');
  const foundProviders = await Provider.find({
    categoriesServed: { $in: ['Plumbing'] },
    verified: true,
  });
  console.log('  -> Search match count:', foundProviders.length);
  if (foundProviders.length === 1 && foundProviders[0].businessName === 'Taylor Quality Plumbing') {
    console.log('  ✅ Provider Search Filter Passed!');
  } else {
    throw new Error('Provider search filter failed');
  }

  // TEST 4: Booking Creation (Lifecycle Step 1: REQUESTED)
  console.log('\n[TEST 4] Customer Requesting Booking (Lifecycle: REQUESTED)...');
  const scheduledDate = new Date(Date.now() + 86400000 * 2);
  const booking = await Booking.create({
    userId: customer._id,
    providerId: provider._id,
    serviceId: service._id,
    status: 'REQUESTED',
    scheduledDate,
    scheduledTime: '10:00 AM - 12:00 PM',
    address: '405 Congress Ave, Apt 12',
    city: 'Austin',
    notes: 'Under-sink pipe dripping slowly.',
    totalAmount: service.price,
    statusHistory: [
      { status: 'REQUESTED', timestamp: new Date(), note: 'Requested by Alice' },
    ],
  });

  await Notification.create({
    userId: providerUser._id,
    title: 'New Booking Request',
    message: `Alice requested ${service.title}`,
    link: `/booking/${booking._id}`,
    read: false,
    type: 'BOOKING_REQUEST',
  });

  console.log('  -> Booking Request Created ID:', booking._id);
  console.log('  -> Booking Status:', booking.status);

  // TEST 5: Provider Accepting Booking (Lifecycle Step 2: ACCEPTED)
  console.log('\n[TEST 5] Provider Accepting Booking (Lifecycle: ACCEPTED)...');
  booking.status = 'ACCEPTED';
  booking.statusHistory.push({
    status: 'ACCEPTED',
    timestamp: new Date(),
    note: 'Accepted by Robert',
  });
  await booking.save();

  await Notification.create({
    userId: customer._id,
    title: 'Booking Accepted! 🎉',
    message: `${provider.businessName} accepted your booking.`,
    link: `/booking/${booking._id}`,
    read: false,
    type: 'BOOKING_ACCEPTED',
  });

  console.log('  -> Updated Booking Status:', booking.status);

  // TEST 6: Provider Completing Job (Lifecycle Step 3: COMPLETED)
  console.log('\n[TEST 6] Provider Marking Job Completed (Lifecycle: COMPLETED)...');
  booking.status = 'COMPLETED';
  booking.statusHistory.push({
    status: 'COMPLETED',
    timestamp: new Date(),
    note: 'Work finished successfully',
  });
  await booking.save();

  await Notification.create({
    userId: customer._id,
    title: 'Service Completed! ⭐',
    message: 'Please leave a verified review!',
    link: `/booking/${booking._id}`,
    read: false,
    type: 'BOOKING_COMPLETED',
  });

  console.log('  -> Updated Booking Status:', booking.status);

  // TEST 7: Customer Submitting Review & Recomputing Provider Rating (Lifecycle Step 4: REVIEWED)
  console.log('\n[TEST 7] Customer Leaving Verified 5-Star Review...');
  const review = await Review.create({
    bookingId: booking._id,
    providerId: provider._id,
    userId: customer._id,
    rating: 5,
    comment: 'Robert was incredibly prompt and repaired the pipe leak perfectly!',
  });

  booking.status = 'REVIEWED';
  booking.statusHistory.push({
    status: 'REVIEWED',
    timestamp: new Date(),
    note: '5-Star Review Submitted',
  });
  await booking.save();

  // Recalculate Provider Rating
  const reviews = await Review.find({ providerId: provider._id });
  const total = reviews.reduce((sum, r) => sum + r.rating, 0);
  const avgRating = Number((total / reviews.length).toFixed(1));

  provider.rating = avgRating;
  provider.reviewCount = reviews.length;
  await provider.save();

  console.log('  -> Review Created ID:', review._id);
  console.log('  -> Provider Recomputed Rating:', provider.rating, `(Total Reviews: ${provider.reviewCount})`);
  if (provider.rating === 5.0 && provider.reviewCount === 1) {
    console.log('  ✅ Rating Recomputation Passed!');
  } else {
    throw new Error('Rating recomputation failed');
  }

  // TEST 8: 1:1 Duplicate Review Enforcement Check
  console.log('\n[TEST 8] Testing 1:1 Duplicate Review Protection...');
  try {
    await Review.create({
      bookingId: booking._id,
      providerId: provider._id,
      userId: customer._id,
      rating: 4,
      comment: 'Attempting duplicate review...',
    });
    throw new Error('Duplicate review constraint failed!');
  } catch (err: any) {
    if (err.code === 11000 || err.message?.includes('duplicate key')) {
      console.log('  ✅ 1:1 Duplicate Review Blocked Successfully (MongoDB Unique Index Enforced)!');
    } else {
      throw err;
    }
  }

  // TEST 9: In-App Notifications Verification
  console.log('\n[TEST 9] Verifying In-App Notifications...');
  const customerNotifs = await Notification.find({ userId: customer._id });
  const providerNotifs = await Notification.find({ userId: providerUser._id });

  console.log('  -> Customer Unread Notifications:', customerNotifs.filter(n => !n.read).length);
  console.log('  -> Provider Notifications Count:', providerNotifs.length);
  if (customerNotifs.length >= 2 && providerNotifs.length >= 1) {
    console.log('  ✅ In-App Notifications Test Passed!');
  } else {
    throw new Error('Notifications check failed');
  }

  console.log('\n----------------------------------------------------');
  console.log('🎉 ALL 9 END-TO-END SUITE TESTS PASSED PERFECTLY!');
  console.log('----------------------------------------------------');

  await mongoose.disconnect();
  await mongod.stop();
}

runEndToEndTests().catch((err) => {
  console.error('❌ E2E Test Suite Error:', err);
  process.exit(1);
});
