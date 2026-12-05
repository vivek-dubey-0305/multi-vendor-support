import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IReview extends Document {
  customerId: Types.ObjectId;
  vendorId: Types.ObjectId;
  bookingId: Types.ObjectId;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    vendorId: { type: Schema.Types.ObjectId, ref: 'Vendor', required: true, index: true },
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 1000, default: '' },
  },
  { timestamps: true },
);

reviewSchema.index({ vendorId: 1, createdAt: -1 });

export const Review = mongoose.model<IReview>('Review', reviewSchema);
