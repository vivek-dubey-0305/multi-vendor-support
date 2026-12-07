import mongoose from 'mongoose';
import { Booking } from '../models/Booking';
import { Vendor } from '../models/Vendor';
import { AppError } from '../utils/errors';

function addMinutesToTime(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + minutes;
  const endH = Math.floor(total / 60) % 24;
  const endM = total % 60;
  return `${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}`;
}

export async function createBooking(
  customerId: string,
  input: {
    vendorId: string;
    serviceId: string;
    bookingDate: string;
    startTime: string;
    customerAddress: string;
    notes?: string;
  },
) {
  const vendor = await Vendor.findOne({ _id: input.vendorId, isPublished: true });
  if (!vendor) {
    throw new AppError('Vendor not found', 404, 'VENDOR_NOT_FOUND');
  }

  if (vendor.ownerId.toString() === customerId) {
    throw new AppError('You cannot book your own business', 400, 'SELF_BOOKING_NOT_ALLOWED');
  }

  const service = vendor.services.find(
    (s) => s._id.toString() === input.serviceId && s.isActive,
  );
  if (!service) {
    throw new AppError('Selected service is unavailable', 404, 'SERVICE_NOT_FOUND');
  }

  const endTime = addMinutesToTime(input.startTime, service.durationMinutes || 60);

  const session = await mongoose.startSession();
  try {
    let createdBooking;
    await session.withTransaction(async () => {
      const conflict = await Booking.findOne({
        vendorId: vendor._id,
        bookingDate: input.bookingDate,
        startTime: input.startTime,
        status: { $in: ['PENDING', 'ACCEPTED'] },
      }).session(session);

      if (conflict) {
        throw new AppError(
          'This time slot is already booked. Please choose another time.',
          409,
          'BOOKING_CONFLICT',
        );
      }

      const [booking] = await Booking.create(
        [
          {
            customerId,
            vendorId: vendor._id,
            serviceId: service._id,
            serviceName: service.name,
            bookingDate: input.bookingDate,
            startTime: input.startTime,
            endTime,
            customerAddress: input.customerAddress,
            notes: input.notes || '',
            amount: service.price,
            status: 'PENDING',
          },
        ],
        { session },
      );

      createdBooking = booking;
    });

    return createdBooking;
  } finally {
    await session.endSession();
  }
}

export async function getMyBookings(customerId: string, page = 1, limit = 20) {
  const [items, total] = await Promise.all([
    Booking.find({ customerId })
      .populate('vendorId', 'businessName category logo serviceArea address')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Booking.countDocuments({ customerId }),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
}

export async function getBookingById(bookingId: string, requesterId: string) {
  const booking = await Booking.findById(bookingId)
    .populate('vendorId', 'businessName category logo address serviceArea ownerId')
    .populate('customerId', 'name email profileImage')
    .lean();

  if (!booking) {
    throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
  }

  const customerObj = booking.customerId as unknown as { _id: mongoose.Types.ObjectId };
  const vendorObj = booking.vendorId as unknown as { ownerId?: mongoose.Types.ObjectId };

  const isCustomer = customerObj?._id?.toString() === requesterId;
  const isVendorOwner = vendorObj?.ownerId?.toString() === requesterId;

  if (!isCustomer && !isVendorOwner) {
    throw new AppError('Access denied', 403, 'FORBIDDEN');
  }

  return booking;
}

export async function cancelBooking(bookingId: string, customerId: string) {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
  }
  if (booking.customerId.toString() !== customerId) {
    throw new AppError('Access denied', 403, 'FORBIDDEN');
  }
  if (!['PENDING', 'ACCEPTED'].includes(booking.status)) {
    throw new AppError(
      `Cannot cancel booking with status ${booking.status}`,
      400,
      'INVALID_BOOKING_TRANSITION',
    );
  }

  booking.status = 'CANCELLED';
  await booking.save();
  return booking;
}

export async function getVendorBookings(ownerId: string, page = 1, limit = 20) {
  const vendor = await Vendor.findOne({ ownerId }).select('_id').lean();
  if (!vendor) {
    throw new AppError('Vendor profile not found', 404, 'VENDOR_NOT_FOUND');
  }

  const [items, total] = await Promise.all([
    Booking.find({ vendorId: vendor._id })
      .populate('customerId', 'name email profileImage')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Booking.countDocuments({ vendorId: vendor._id }),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
}

export async function updateVendorBookingStatus(
  ownerId: string,
  bookingId: string,
  nextStatus: 'ACCEPTED' | 'REJECTED' | 'COMPLETED',
) {
  const vendor = await Vendor.findOne({ ownerId }).select('_id').lean();
  if (!vendor) {
    throw new AppError('Vendor profile not found', 404, 'VENDOR_NOT_FOUND');
  }

  const booking = await Booking.findById(bookingId);
  if (!booking || booking.vendorId.toString() !== vendor._id.toString()) {
    throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
  }

  const validTransitions: Record<string, string[]> = {
    PENDING: ['ACCEPTED', 'REJECTED'],
    ACCEPTED: ['COMPLETED', 'REJECTED'],
  };

  if (!validTransitions[booking.status]?.includes(nextStatus)) {
    throw new AppError(
      `Cannot transition booking from ${booking.status} to ${nextStatus}`,
      400,
      'INVALID_BOOKING_TRANSITION',
    );
  }

  booking.status = nextStatus;
  await booking.save();
  return booking;
}
