import mongoose, { Document, Schema, Types } from 'mongoose';
import { BookingStatus } from '../types';

export interface IBooking extends Document {
  customerId: Types.ObjectId;
  vendorId: Types.ObjectId;
  serviceId: Types.ObjectId;
  serviceName: string;
  bookingDate: string; // YYYY-MM-DD (UTC)
  startTime: string;   // HH:mm
  endTime: string;     // HH:mm
  customerAddress?: string;
  notes?: string;
  amount: number;
  status: BookingStatus;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    vendorId: { type: Schema.Types.ObjectId, ref: 'Vendor', required: true, index: true },
    serviceId: { type: Schema.Types.ObjectId, required: true },
    serviceName: { type: String, required: true },
    bookingDate: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    customerAddress: { type: String, trim: true, maxlength: 300, default: '' },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'COMPLETED'],
      default: 'PENDING',
    },
  },
  { timestamps: true },
);

bookingSchema.index({ vendorId: 1, bookingDate: 1, startTime: 1 });
bookingSchema.index({ customerId: 1, createdAt: -1 });

export const Booking = mongoose.model<IBooking>('Booking', bookingSchema);
