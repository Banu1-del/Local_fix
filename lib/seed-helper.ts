import bcrypt from 'bcryptjs';
import User from './models/User';
import Provider from './models/Provider';
import Service from './models/Service';
import Booking from './models/Booking';
import Review from './models/Review';

export async function autoSeedIfEmpty() {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) return;

    console.log('🌱 Database is empty. Auto-seeding realistic sample providers and data...');

    const defaultPassword = await bcrypt.hash('password123', 10);

    // 1. Admin
    await User.create({
      name: 'Admin Supervisor',
      email: 'admin@localfix.com',
      password: defaultPassword,
      role: 'ADMIN',
      phone: '+91 98765 43210',
      city: 'Bengaluru',
    });

    // 2. Customers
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

    // 3. Provider: Rajesh Kumar (Apex Plumbing)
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

    await Service.create({
      providerId: pMarcus._id,
      category: 'Plumbing',
      title: 'Geyser & Water Heater Inspection',
      description: 'Complete heating element check, thermostat valve safety testing, and leak repair.',
      price: 799,
      priceUnit: 'flat rate',
      duration: '2 hours',
      active: true,
    });

    // 4. Provider: Sunita Verma (Voltage Master Electric)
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

    // 5. Provider: Amit Kulkarni (Sparkle Fresh Cleaning)
    const uCarlos = await User.create({
      name: 'Amit Kulkarni',
      email: 'carlos@austinfreshclean.com',
      password: defaultPassword,
      role: 'PROVIDER',
      phone: '+91 95444 33221',
      city: 'Bengaluru',
    });

    await Provider.create({
      userId: uCarlos._id,
      businessName: 'Sparkle Fresh Deep Cleaning',
      bio: 'Eco-friendly thorough deep cleaning for apartments, villas, and move-in properties across HSR Layout & Whitefield.',
      categoriesServed: ['Cleaning'],
      serviceAreas: ['Bengaluru', 'Hyderabad', 'Chennai'],
      verified: true,
      rating: 5.0,
      reviewCount: 34,
      responseTime: '~30 mins',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    });

    // 6. Sample completed booking & review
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
      notes: 'Kitchen sink drain backed up.',
      totalAmount: 499,
      statusHistory: [
        { status: 'REQUESTED', timestamp: new Date(pastDate.getTime() - 86400000), note: 'Booking requested' },
        { status: 'ACCEPTED', timestamp: new Date(pastDate.getTime() - 40000000), note: 'Accepted' },
        { status: 'COMPLETED', timestamp: pastDate, note: 'Work completed' },
        { status: 'REVIEWED', timestamp: new Date(pastDate.getTime() + 3600000), note: '5-Star Review Left' },
      ],
    });

    await Review.create({
      bookingId: b1._id,
      providerId: pMarcus._id,
      userId: userJohn._id,
      rating: 5,
      comment: 'Rajesh arrived right on time! Cleaned out a stubborn clog in my kitchen sink. Highly recommended.',
    });

    await Booking.create({
      userId: userSarah._id,
      providerId: pElena._id,
      serviceId: sElec2._id,
      status: 'ACCEPTED',
      scheduledDate: new Date(Date.now() + 86400000),
      scheduledTime: '02:00 PM - 04:00 PM',
      address: 'Flat 402, Hill View Towers, Bandra West',
      city: 'Mumbai',
      notes: 'Need new ceiling fan installed.',
      totalAmount: 399,
      statusHistory: [
        { status: 'REQUESTED', timestamp: new Date(Date.now() - 3600000), note: 'Booking requested' },
        { status: 'ACCEPTED', timestamp: new Date(), note: 'Accepted' },
      ],
    });

    console.log('✅ Auto-seed completed!');
  } catch (err) {
    console.error('Auto seed error:', err);
  }
}
