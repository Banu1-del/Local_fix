import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import bcrypt from 'bcryptjs';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/localfix';

// Schema definitions for standalone execution
const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: String,
  phone: String,
  city: String,
}, { timestamps: true });

const ProviderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  businessName: String,
  bio: String,
  categoriesServed: [String],
  serviceAreas: [String],
  verified: Boolean,
  rating: Number,
  reviewCount: Number,
  responseTime: String,
  avatarUrl: String,
}, { timestamps: true });

const ServiceSchema = new mongoose.Schema({
  providerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider' },
  category: String,
  title: String,
  description: String,
  price: Number,
  priceUnit: String,
  duration: String,
  active: Boolean,
}, { timestamps: true });

const BookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  providerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider' },
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
  status: String,
  scheduledDate: Date,
  scheduledTime: String,
  address: String,
  city: String,
  notes: String,
  totalAmount: Number,
  statusHistory: Array,
}, { timestamps: true });

const ReviewSchema = new mongoose.Schema({
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', unique: true },
  providerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rating: Number,
  comment: String,
}, { timestamps: true });

const NotificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  title: String,
  message: String,
  link: String,
  read: Boolean,
  type: String,
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', UserSchema);
const Provider = mongoose.models.Provider || mongoose.model('Provider', ProviderSchema);
const Service = mongoose.models.Service || mongoose.model('Service', ServiceSchema);
const Booking = mongoose.models.Booking || mongoose.model('Booking', BookingSchema);
const Review = mongoose.models.Review || mongoose.model('Review', ReviewSchema);
const Notification = mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);

async function seed() {
  console.log('Connecting to MongoDB at:', MONGODB_URI);
  await mongoose.connect(MONGODB_URI);

  console.log('Clearing existing collections...');
  await User.deleteMany({});
  await Provider.deleteMany({});
  await Service.deleteMany({});
  await Booking.deleteMany({});
  await Review.deleteMany({});
  await Notification.deleteMany({});

  const defaultPassword = await bcrypt.hash('password123', 10);

  console.log('Seeding Users...');
  // Admin
  const adminUser = await User.create({
    name: 'Admin Supervisor',
    email: 'admin@localfix.com',
    password: defaultPassword,
    role: 'ADMIN',
    phone: '+91 98765 43210',
    city: 'Bengaluru',
  });

  // Customer Users
  const userJohn = await User.create({
    name: 'Rahul Sharma',
    email: 'john@example.com',
    password: defaultPassword,
    role: 'USER',
    phone: '+91 98123 45678',
    city: 'Bengaluru',
  });

  const userSarah = await User.create({
    name: 'Priya Patel',
    email: 'sarah@example.com',
    password: defaultPassword,
    role: 'USER',
    phone: '+91 98987 65432',
    city: 'Mumbai',
  });

  // Provider Users & Profiles
  console.log('Seeding Providers & Services...');

  // 1. Apex Plumbing
  const uMarcus = await User.create({
    name: 'Rajesh Kumar',
    email: 'marcus@apexplumbing.com',
    password: defaultPassword,
    role: 'PROVIDER',
    phone: '+91 97111 22334',
    city: 'Bengaluru',
  });

  const pMarcus = await Provider.create({
    userId: uMarcus._id,
    businessName: 'Apex Plumbing & Drain Solutions',
    bio: 'Master Plumber with 14+ years experience in Bengaluru. Specializing in leak detection, geyser installation, and emergency pipe unclogging across Indiranagar & Koramangala.',
    categoriesServed: ['Plumbing'],
    serviceAreas: ['Bengaluru', 'Mumbai', 'Hyderabad'],
    verified: true,
    rating: 4.9,
    reviewCount: 28,
    responseTime: '~15 mins',
    avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200',
  });

  const sPlumb1 = await Service.create({
    providerId: pMarcus._id,
    category: 'Plumbing',
    title: 'Drain & Sewer Line Unclogging',
    description: 'High-pressure clearing for blocked sinks, showers, or main drain lines in homes and apartments.',
    price: 499,
    priceUnit: 'flat rate',
    duration: '1-2 hours',
    active: true,
  });

  const sPlumb2 = await Service.create({
    providerId: pMarcus._id,
    category: 'Plumbing',
    title: 'Geyser & Water Heater Inspection',
    description: 'Complete heating element check, thermostat valve safety testing, and leak repair.',
    price: 799,
    priceUnit: 'flat rate',
    duration: '2 hours',
    active: true,
  });

  // 2. Voltage Master Electric
  const uElena = await User.create({
    name: 'Sunita Verma',
    email: 'elena@voltagemaster.com',
    password: defaultPassword,
    role: 'PROVIDER',
    phone: '+91 96555 44332',
    city: 'Mumbai',
  });

  const pElena = await Provider.create({
    userId: uElena._id,
    businessName: 'Voltage Master Electric Co.',
    bio: 'Licensed residential electrician serving Bandra, Andheri, and Powai. EV charger installations, MCB box upgrades, and smart home wiring.',
    categoriesServed: ['Electrical'],
    serviceAreas: ['Mumbai', 'Pune', 'Delhi NCR'],
    verified: true,
    rating: 4.8,
    reviewCount: 19,
    responseTime: '~20 mins',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
  });

  const sElec1 = await Service.create({
    providerId: pElena._id,
    category: 'Electrical',
    title: 'Level 2 EV Charger Installation',
    description: 'Professional dedicated 240V circuit installation for EV chargers.',
    price: 2499,
    priceUnit: 'flat rate',
    duration: '3-4 hours',
    active: true,
  });

  const sElec2 = await Service.create({
    providerId: pElena._id,
    category: 'Electrical',
    title: 'Ceiling Fan & Decorative Fixture Mounting',
    description: 'Safe replacement of old light fixtures, junction box wiring, and precision fan installation.',
    price: 399,
    priceUnit: 'per fixture',
    duration: '1-2 hours',
    active: true,
  });

  // 3. Sparkle Fresh Deep Cleaners
  const uCarlos = await User.create({
    name: 'Amit Kulkarni',
    email: 'carlos@austinfreshclean.com',
    password: defaultPassword,
    role: 'PROVIDER',
    phone: '+91 95444 33221',
    city: 'Bengaluru',
  });

  const pCarlos = await Provider.create({
    userId: uCarlos._id,
    businessName: 'Sparkle Fresh Deep House Cleaning',
    bio: 'Eco-friendly thorough deep cleaning for apartments, villas, and move-in properties across HSR Layout & Whitefield.',
    categoriesServed: ['Cleaning'],
    serviceAreas: ['Bengaluru', 'Hyderabad', 'Chennai'],
    verified: true,
    rating: 5.0,
    reviewCount: 34,
    responseTime: '~30 mins',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
  });

  const sClean1 = await Service.create({
    providerId: pCarlos._id,
    category: 'Cleaning',
    title: 'Full House Deep Clean (Up to 3 BHK)',
    description: 'Detailed scrub of bathrooms, kitchen grease removal, baseboards, interior window sills, and floor sanitization.',
    price: 1499,
    priceUnit: 'flat rate',
    duration: '3-5 hours',
    active: true,
  });

  // 4. Cool Wave Air & HVAC Techs
  const uDave = await User.create({
    name: 'Vikram Singh',
    email: 'dave@lonestarhvac.com',
    password: defaultPassword,
    role: 'PROVIDER',
    phone: '+91 94333 22110',
    city: 'Delhi NCR',
  });

  const pDave = await Provider.create({
    userId: uDave._id,
    businessName: 'Cool Wave Air & HVAC Techs',
    bio: 'Fast AC repairs, gas charging, duct cleaning, and split AC servicing across Gurgaon, Saket & Noida.',
    categoriesServed: ['HVAC'],
    serviceAreas: ['Delhi NCR', 'Mumbai', 'Bengaluru'],
    verified: false,
    rating: 4.7,
    reviewCount: 15,
    responseTime: '~45 mins',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
  });

  const sHvac1 = await Service.create({
    providerId: pDave._id,
    category: 'HVAC',
    title: 'Split AC Service & Gas Recharge',
    description: 'Comprehensive 21-point AC inspection, jet coil cleaning, capacitor check, and gas refill.',
    price: 1199,
    priceUnit: 'flat rate',
    duration: '1.5 hours',
    active: true,
  });

  // Seeding Sample Completed Booking & Review
  console.log('Seeding Sample Bookings & Reviews...');
  const pastDate = new Date(Date.now() - 3 * 86400000);

  const b1 = await Booking.create({
    userId: userJohn._id,
    providerId: pMarcus._id,
    serviceId: sPlumb1._id,
    status: 'REVIEWED',
    scheduledDate: pastDate,
    scheduledTime: '10:00 AM - 12:00 PM',
    address: '42, 10th Main Rd, Indiranagar',
    city: 'Bengaluru',
    notes: 'Kitchen sink drain backed up during dinner party.',
    totalAmount: 499,
    statusHistory: [
      { status: 'REQUESTED', timestamp: new Date(pastDate.getTime() - 86400000), note: 'Booking requested by customer' },
      { status: 'ACCEPTED', timestamp: new Date(pastDate.getTime() - 40000000), note: 'Accepted by Rajesh' },
      { status: 'COMPLETED', timestamp: pastDate, note: 'Rajesh cleared clog in 45 minutes' },
      { status: 'REVIEWED', timestamp: new Date(pastDate.getTime() + 3600000), note: '5-star review left' },
    ],
  });

  await Review.create({
    bookingId: b1._id,
    providerId: pMarcus._id,
    userId: userJohn._id,
    rating: 5,
    comment: 'Rajesh arrived right on time! Cleaned out a stubborn grease clog in my kitchen sink in less than an hour. Very professional.',
  });

  const b2 = await Booking.create({
    userId: userSarah._id,
    providerId: pElena._id,
    serviceId: sElec2._id,
    status: 'ACCEPTED',
    scheduledDate: new Date(Date.now() + 86400000),
    scheduledTime: '02:00 PM - 04:00 PM',
    address: 'Flat 402, Hill View Towers, Bandra West',
    city: 'Mumbai',
    notes: 'Need new high-ceiling fan installed in living room.',
    totalAmount: 399,
    statusHistory: [
      { status: 'REQUESTED', timestamp: new Date(Date.now() - 3600000), note: 'Booking requested' },
      { status: 'ACCEPTED', timestamp: new Date(), note: 'Accepted by Sunita' },
    ],
  });

  console.log('Seeding notifications...');
  await Notification.create({
    userId: userJohn._id,
    title: 'Service Completed! ⭐',
    message: 'Your plumbing booking with Apex Plumbing was completed. Thank you for your review!',
    link: `/booking/${b1._id}`,
    read: true,
    type: 'BOOKING_COMPLETED',
  });

  await Notification.create({
    userId: userSarah._id,
    title: 'Booking Accepted! 🎉',
    message: 'Voltage Master Electric Co. accepted your ceiling fan installation request for tomorrow.',
    link: `/booking/${b2._id}`,
    read: false,
    type: 'BOOKING_ACCEPTED',
  });

  console.log('Seed completed successfully!');
  console.log('----------------------------------------------------');
  console.log('Test Accounts Credentials:');
  console.log('Customer: john@example.com / password123');
  console.log('Customer: sarah@example.com / password123');
  console.log('Provider: marcus@apexplumbing.com / password123');
  console.log('Provider: elena@voltagemaster.com / password123');
  console.log('Admin:    admin@localfix.com / password123');
  console.log('----------------------------------------------------');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed script error:', err);
  process.exit(1);
});
