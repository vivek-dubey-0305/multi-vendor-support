import { z } from 'zod';

export const createBookingSchema = z.object({
  vendorId: z.string().min(1, 'Vendor ID is required'),
  serviceId: z.string().min(1, 'Service ID is required'),
  bookingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Use HH:mm format'),
  customerAddress: z.string().trim().min(5, 'Service address is required').max(300),
  notes: z.string().trim().max(500).optional(),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(['ACCEPTED', 'REJECTED', 'COMPLETED']),
});
