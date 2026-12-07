import { connectDB } from '../config/db';
import { Booking } from '../models/Booking';
import { Review } from '../models/Review';
import { User } from '../models/User';
import { Vendor } from '../models/Vendor';

async function seed() {
  await connectDB();

  const existingCount = await Vendor.countDocuments();
  if (existingCount > 0) {
    console.log(`Database already has ${existingCount} vendor(s). Skipping seed.`);
    process.exit(0);
  }

  let sampleCustomer = await User.findOne({ email: 'customer.demo@vendorhub.app' });
  if (!sampleCustomer) {
    sampleCustomer = await User.create({
      name: 'Rahul Sharma',
      email: 'customer.demo@vendorhub.app',
      role: 'USER',
      isEmailVerified: true,
    });
  }

  const samples = [
    {
      ownerName: 'Arjun Mehta',
      ownerEmail: 'pizzapalace.demo@vendorhub.app',
      businessName: 'Pizza Palace',
      slug: 'pizza-palace',
      category: 'Restaurants',
      description: 'Delicious wood-fired pizzas, pastas and more. Freshly made with love!',
      phone: '+91 98765 43210',
      address: '123 Food Street, Bhopal',
      serviceArea: 'Bhopal',
      isFeatured: true,
      coverImage: {
        secure_url: 'https://res.cloudinary.com/dynpuj8up/image/upload/v1796528474/vendorhub/seed/pizza-palace_cover.jpg',
        public_id: 'vendorhub/seed/pizza-palace_cover',
        resource_type: 'image',
      },
      logo: {
        secure_url: 'https://res.cloudinary.com/dynpuj8up/image/upload/v1796528475/vendorhub/seed/pizza-palace_logo.jpg',
        public_id: 'vendorhub/seed/pizza-palace_logo',
        resource_type: 'image',
      },
      services: [
        { name: 'Table Reservation (2 Guests)', price: 199, durationMinutes: 60, isActive: true },
        { name: 'Chef Special Tasting', price: 599, durationMinutes: 90, isActive: true },
      ],
      reviewComment: 'Amazing food! Highly recommended.',
      rating: 5,
    },
    {
      ownerName: 'Neha Verma',
      ownerEmail: 'beautystudio.demo@vendorhub.app',
      businessName: 'Beauty Studio',
      slug: 'beauty-studio',
      category: 'Beauty & Salon',
      description: 'Premium hair styling, skincare, and bridal makeup services.',
      phone: '+91 98765 11122',
      address: '45 Lakeview Road, Bhopal',
      serviceArea: 'Bhopal',
      isFeatured: true,
      coverImage: {
        secure_url: 'https://res.cloudinary.com/dynpuj8up/image/upload/v1796528479/vendorhub/seed/beauty-studio_cover.jpg',
        public_id: 'vendorhub/seed/beauty-studio_cover',
        resource_type: 'image',
      },
      logo: {
        secure_url: 'https://res.cloudinary.com/dynpuj8up/image/upload/v1796528480/vendorhub/seed/beauty-studio_logo.jpg',
        public_id: 'vendorhub/seed/beauty-studio_logo',
        resource_type: 'image',
      },
      services: [
        { name: 'Signature Haircut & Styling', price: 499, durationMinutes: 45, isActive: true },
        { name: 'Glow Facial', price: 899, durationMinutes: 60, isActive: true },
      ],
      reviewComment: 'Great service and relaxing ambiance!',
      rating: 5,
    },
    {
      ownerName: 'Vikram Singh',
      ownerEmail: 'quickfix.demo@vendorhub.app',
      businessName: 'QuickFix Services',
      slug: 'quickfix-services',
      category: 'Repair Services',
      description: 'Fast, reliable home appliance, electrical, and plumbing repairs.',
      phone: '+91 98765 33344',
      address: '88 MP Nagar, Bhopal',
      serviceArea: 'Bhopal',
      isFeatured: false,
      coverImage: {
        secure_url: 'https://res.cloudinary.com/dynpuj8up/image/upload/v1796528482/vendorhub/seed/quickfix-services_cover.jpg',
        public_id: 'vendorhub/seed/quickfix-services_cover',
        resource_type: 'image',
      },
      logo: {
        secure_url: 'https://res.cloudinary.com/dynpuj8up/image/upload/v1796528483/vendorhub/seed/quickfix-services_logo.jpg',
        public_id: 'vendorhub/seed/quickfix-services_logo',
        resource_type: 'image',
      },
      services: [
        { name: 'AC Inspection & Service', price: 399, durationMinutes: 60, isActive: true },
        { name: 'Electrical Troubleshooting', price: 249, durationMinutes: 45, isActive: true },
      ],
      reviewComment: 'Arrived on time and fixed the issue quickly.',
      rating: 4,
    },
    {
      ownerName: 'Priya Nair',
      ownerEmail: 'fitzone.demo@vendorhub.app',
      businessName: 'FitZone Studio',
      slug: 'fitzone-studio',
      category: 'Fitness',
      description: 'Personal training, yoga, and functional fitness sessions.',
      phone: '+91 98765 55566',
      address: '12 Arera Colony, Bhopal',
      serviceArea: 'Bhopal',
      isFeatured: false,
      coverImage: {
        secure_url: 'https://res.cloudinary.com/dynpuj8up/image/upload/v1796528484/vendorhub/seed/fitzone-studio_cover.jpg',
        public_id: 'vendorhub/seed/fitzone-studio_cover',
        resource_type: 'image',
      },
      logo: {
        secure_url: 'https://res.cloudinary.com/dynpuj8up/image/upload/v1796528486/vendorhub/seed/fitzone-studio_logo.jpg',
        public_id: 'vendorhub/seed/fitzone-studio_logo',
        resource_type: 'image',
      },
      services: [
        { name: '1-on-1 Personal Training', price: 699, durationMinutes: 60, isActive: true },
        { name: 'Morning Yoga Session', price: 299, durationMinutes: 60, isActive: true },
      ],
      reviewComment: 'Motivating trainers and clean studio.',
      rating: 5,
    },
  ];

  for (const item of samples) {
    const owner = await User.create({
      name: item.ownerName,
      email: item.ownerEmail,
      role: 'VENDOR',
      isEmailVerified: true,
    });

    const vendor = await Vendor.create({
      ownerId: owner._id,
      businessName: item.businessName,
      slug: item.slug,
      category: item.category,
      description: item.description,
      email: item.ownerEmail,
      phone: item.phone,
      address: item.address,
      serviceArea: item.serviceArea,
      isFeatured: item.isFeatured,
      coverImage: item.coverImage,
      logo: item.logo,
      verificationStatus: 'VERIFIED',
      isPublished: true,
      averageRating: item.rating,
      totalReviews: 1,
      businessHours: [
        { day: 'Mon-Sat', open: '09:00', close: '21:00', isClosed: false },
        { day: 'Sun', open: '10:00', close: '18:00', isClosed: false },
      ],
      services: item.services,
    });

    const booking = await Booking.create({
      customerId: sampleCustomer._id,
      vendorId: vendor._id,
      serviceId: vendor.services[0]._id,
      serviceName: vendor.services[0].name,
      bookingDate: '2026-12-01',
      startTime: '18:00',
      endTime: '19:00',
      amount: vendor.services[0].price,
      status: 'COMPLETED',
    });

    await Review.create({
      customerId: sampleCustomer._id,
      vendorId: vendor._id,
      bookingId: booking._id,
      rating: item.rating,
      comment: item.reviewComment,
    });
  }

  console.log(`Seeded ${samples.length} sample vendors, bookings, and reviews.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
