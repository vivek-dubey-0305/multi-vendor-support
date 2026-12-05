import mongoose from 'mongoose';
import { Booking } from '../models/Booking';
import { Review } from '../models/Review';
import { Vendor } from '../models/Vendor';
import { AppError } from '../utils/errors';

async function recomputeVendorRating(vendorId: mongoose.Types.ObjectId) {
  const stats = await Review.aggregate([
    { $match: { vendorId } },
    {
      $group: {
        _id: '$vendorId',
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  const avg = stats[0]?.averageRating ? Number(stats[0].averageRating.toFixed(1)) : 0;
  const total = stats[0]?.totalReviews || 0;

  await Vendor.findByIdAndUpdate(vendorId, {
    $set: { averageRating: avg, totalReviews: total },
  });
}

export async function createReview(
  customerId: string,
  input: { bookingId: string; rating: number; comment: string },
) {
  const booking = await Booking.findById(input.bookingId);
  if (!booking) {
    throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
  }

  if (booking.customerId.toString() !== customerId) {
    throw new AppError('You can only review your own booking', 403, 'FORBIDDEN');
  }

  if (booking.status !== 'COMPLETED') {
    throw new AppError(
      'Reviews can only be submitted for completed bookings',
      400,
      'BOOKING_NOT_COMPLETED',
    );
  }

  const vendor = await Vendor.findById(booking.vendorId).select('ownerId').lean();
  if (vendor && vendor.ownerId.toString() === customerId) {
    throw new AppError('Vendors cannot review their own business', 403, 'FORBIDDEN');
  }

  const existing = await Review.findOne({ bookingId: booking._id });
  if (existing) {
    throw new AppError('A review already exists for this booking', 409, 'REVIEW_EXISTS');
  }

  const review = await Review.create({
    customerId,
    vendorId: booking.vendorId,
    bookingId: booking._id,
    rating: input.rating,
    comment: input.comment,
  });

  await recomputeVendorRating(booking.vendorId);
  return review;
}

export async function getVendorReviews(vendorId: string, page = 1, limit = 20) {
  const vendorObjectId = new mongoose.Types.ObjectId(vendorId);

  const [items, total, distributionAgg] = await Promise.all([
    Review.find({ vendorId })
      .populate('customerId', 'name profileImage')
      .populate('bookingId', 'serviceName bookingDate')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Review.countDocuments({ vendorId }),
    Review.aggregate([
      { $match: { vendorId: vendorObjectId } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
    ]),
  ]);

  const breakdown: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  for (const row of distributionAgg) {
    if (row._id >= 1 && row._id <= 5) {
      breakdown[row._id] = row.count;
    }
  }

  return {
    items,
    breakdown,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
}

export async function getOwnVendorReviews(ownerId: string, page = 1, limit = 20) {
  const vendor = await Vendor.findOne({ ownerId }).select('_id averageRating totalReviews').lean();
  if (!vendor) {
    throw new AppError('Vendor profile not found', 404, 'VENDOR_NOT_FOUND');
  }

  const reviews = await getVendorReviews(vendor._id.toString(), page, limit);
  return {
    averageRating: vendor.averageRating,
    totalReviews: vendor.totalReviews,
    ...reviews,
  };
}
