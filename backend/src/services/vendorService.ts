import { FilterQuery } from 'mongoose';
import { Booking } from '../models/Booking';
import { User } from '../models/User';
import { IVendor, Vendor } from '../models/Vendor';
import { AppError } from '../utils/errors';
import { deleteCloudinaryAsset } from './uploadService';

export async function listVendors(query: {
  search?: string;
  category?: string;
  location?: string;
  sort?: 'rating' | 'recent' | 'featured';
  page?: number;
  limit?: number;
}) {
  const page = query.page || 1;
  const limit = query.limit || 10;
  const filter: FilterQuery<IVendor> = { isPublished: true };

  if (query.category && query.category.toLowerCase() !== 'all') {
    filter.category = { $regex: new RegExp(`^${escapeRegex(query.category)}$`, 'i') };
  }

  if (query.location) {
    const locRegex = new RegExp(escapeRegex(query.location), 'i');
    filter.$or = [{ serviceArea: locRegex }, { address: locRegex }];
  }

  if (query.search) {
    const searchRegex = new RegExp(escapeRegex(query.search), 'i');
    filter.$and = [
      ...(filter.$and || []),
      {
        $or: [
          { businessName: searchRegex },
          { category: searchRegex },
          { description: searchRegex },
          { serviceArea: searchRegex },
        ],
      },
    ];
  }

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    rating: { averageRating: -1, totalReviews: -1 },
    recent: { createdAt: -1 },
    featured: { isFeatured: -1, averageRating: -1 },
  };
  const sort = sortMap[query.sort || 'rating'];

  const [items, total] = await Promise.all([
    Vendor.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-__v')
      .lean(),
    Vendor.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getVendorById(vendorId: string) {
  const vendor = await Vendor.findOne({ _id: vendorId, isPublished: true })
    .populate('ownerId', 'name profileImage')
    .select('-__v')
    .lean();
  if (!vendor) {
    throw new AppError('Vendor not found', 404, 'VENDOR_NOT_FOUND');
  }
  return vendor;
}

export async function getVendorServices(vendorId: string) {
  const vendor = await Vendor.findOne({ _id: vendorId, isPublished: true })
    .select('services businessName')
    .lean();
  if (!vendor) {
    throw new AppError('Vendor not found', 404, 'VENDOR_NOT_FOUND');
  }
  return vendor.services.filter((s) => s.isActive);
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function formatHHMM(mins: number): string {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

function resolveHoursForDate(
  businessHours: IVendor['businessHours'],
  bookingDate: string,
): { open: string; close: string; isClosed: boolean } {
  const dayIdx = new Date(`${bookingDate}T00:00:00Z`).getUTCDay();
  const dayName = DAY_NAMES[dayIdx];

  const exact = businessHours.find(
    (h) => h.day.toLowerCase() === dayName.toLowerCase(),
  );
  if (exact) return exact;

  const monSat = businessHours.find((h) => h.day.toLowerCase() === 'mon-sat');
  if (monSat && dayIdx >= 1 && dayIdx <= 6) return monSat;

  if (businessHours.length > 0) return businessHours[0];
  return { open: '09:00', close: '21:00', isClosed: false };
}

export async function getAvailableSlots(vendorId: string, bookingDate: string) {
  const vendor = await Vendor.findOne({ _id: vendorId, isPublished: true })
    .select('businessHours')
    .lean();
  if (!vendor) {
    throw new AppError('Vendor not found', 404, 'VENDOR_NOT_FOUND');
  }

  const dayHours = resolveHoursForDate(vendor.businessHours || [], bookingDate);
  if (dayHours.isClosed) {
    return [];
  }

  const openMins = parseMinutes(dayHours.open);
  const closeMins = parseMinutes(dayHours.close);
  const generatedSlots: string[] = [];
  for (let t = openMins; t + 60 <= closeMins; t += 60) {
    generatedSlots.push(formatHHMM(t));
  }

  const activeBookings = await Booking.find({
    vendorId,
    bookingDate,
    status: { $in: ['PENDING', 'ACCEPTED'] },
  })
    .select('startTime')
    .lean();

  const bookedTimes = new Set(activeBookings.map((b) => b.startTime));
  return generatedSlots.map((time) => ({
    time,
    available: !bookedTimes.has(time),
  }));
}

export async function getOwnVendorProfile(ownerId: string) {
  const [vendor, owner] = await Promise.all([
    Vendor.findOne({ ownerId }).select('-__v').lean(),
    User.findById(ownerId).select('name email profileImage role').lean(),
  ]);
  if (!vendor) {
    throw new AppError('Vendor profile not found', 404, 'VENDOR_NOT_FOUND');
  }
  return { ...vendor, owner };
}

export async function updateOwnVendorProfile(
  ownerId: string,
  updates: Partial<IVendor>,
) {
  const vendor = await Vendor.findOne({ ownerId });
  if (!vendor) {
    throw new AppError('Vendor profile not found', 404, 'VENDOR_NOT_FOUND');
  }

  const oldLogoId = vendor.logo?.public_id;
  const oldCoverId = vendor.coverImage?.public_id;

  const allowedFields: Array<keyof IVendor> = [
    'businessName',
    'category',
    'description',
    'email',
    'phone',
    'address',
    'serviceArea',
    'logo',
    'coverImage',
    'isPublished',
  ];

  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      vendor.set(field, updates[field]);
    }
  }

  await vendor.save();

  if (updates.logo && oldLogoId && oldLogoId !== updates.logo.public_id) {
    await deleteCloudinaryAsset(oldLogoId).catch(() => undefined);
  }
  if (updates.coverImage && oldCoverId && oldCoverId !== updates.coverImage.public_id) {
    await deleteCloudinaryAsset(oldCoverId).catch(() => undefined);
  }

  return vendor;
}

export async function addVendorService(
  ownerId: string,
  serviceData: {
    name: string;
    description?: string;
    price: number;
    durationMinutes: number;
    isActive: boolean;
  },
) {
  const vendor = await Vendor.findOne({ ownerId });
  if (!vendor) {
    throw new AppError('Vendor profile not found', 404, 'VENDOR_NOT_FOUND');
  }
  vendor.services.push(serviceData as never);
  await vendor.save();
  return vendor.services[vendor.services.length - 1];
}

export async function updateVendorService(
  ownerId: string,
  serviceId: string,
  updates: Partial<{
    name: string;
    description: string;
    price: number;
    durationMinutes: number;
    isActive: boolean;
  }>,
) {
  const vendor = await Vendor.findOne({ ownerId });
  if (!vendor) {
    throw new AppError('Vendor profile not found', 404, 'VENDOR_NOT_FOUND');
  }
  const service = vendor.services.find((s) => s._id.toString() === serviceId);
  if (!service) {
    throw new AppError('Service not found', 404, 'SERVICE_NOT_FOUND');
  }
  Object.assign(service, updates);
  await vendor.save();
  return service;
}

export async function deleteVendorService(ownerId: string, serviceId: string) {
  const vendor = await Vendor.findOne({ ownerId });
  if (!vendor) {
    throw new AppError('Vendor profile not found', 404, 'VENDOR_NOT_FOUND');
  }
  const before = vendor.services.length;
  vendor.services = vendor.services.filter((s) => s._id.toString() !== serviceId);
  if (vendor.services.length === before) {
    throw new AppError('Service not found', 404, 'SERVICE_NOT_FOUND');
  }
  await vendor.save();
}

export async function updateBusinessHours(
  ownerId: string,
  businessHours: IVendor['businessHours'],
) {
  const vendor = await Vendor.findOneAndUpdate(
    { ownerId },
    { $set: { businessHours } },
    { new: true },
  );
  if (!vendor) {
    throw new AppError('Vendor profile not found', 404, 'VENDOR_NOT_FOUND');
  }
  return vendor.businessHours;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
