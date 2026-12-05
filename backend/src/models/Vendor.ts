import mongoose, { Document, Schema, Types } from 'mongoose';
import { CloudinaryAsset } from '../types';

export interface IBusinessHour {
  day: string;
  open: string;
  close: string;
  isClosed: boolean;
}

export interface IVendorService {
  _id: Types.ObjectId;
  name: string;
  description?: string;
  price: number;
  durationMinutes: number;
  isActive: boolean;
}

export interface IVendor extends Document {
  ownerId: Types.ObjectId;
  businessName: string;
  slug: string;
  category: string;
  description: string;
  logo?: CloudinaryAsset;
  coverImage?: CloudinaryAsset;
  email: string;
  phone: string;
  address: string;
  serviceArea: string;
  businessHours: IBusinessHour[];
  services: IVendorService[];
  averageRating: number;
  totalReviews: number;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  isPublished: boolean;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const cloudinaryAssetSchema = new Schema<CloudinaryAsset>(
  {
    secure_url: { type: String, required: true },
    public_id: { type: String, required: true },
    resource_type: { type: String, default: 'image' },
  },
  { _id: false },
);

const businessHourSchema = new Schema<IBusinessHour>(
  {
    day: { type: String, required: true },
    open: { type: String, default: '09:00' },
    close: { type: String, default: '21:00' },
    isClosed: { type: Boolean, default: false },
  },
  { _id: false },
);

const vendorServiceSchema = new Schema<IVendorService>({
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: '' },
  price: { type: Number, required: true, min: 0 },
  durationMinutes: { type: Number, default: 60, min: 15 },
  isActive: { type: Boolean, default: true },
});

const vendorSchema = new Schema<IVendor>(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    businessName: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, required: true, trim: true, index: true },
    description: { type: String, trim: true, default: '' },
    logo: { type: cloudinaryAssetSchema, default: undefined },
    coverImage: { type: cloudinaryAssetSchema, default: undefined },
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    address: { type: String, trim: true, default: '' },
    serviceArea: { type: String, trim: true, default: '', index: true },
    businessHours: { type: [businessHourSchema], default: [] },
    services: { type: [vendorServiceSchema], default: [] },
    averageRating: { type: Number, default: 0, min: 0, max: 5, index: true },
    totalReviews: { type: Number, default: 0, min: 0 },
    verificationStatus: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'REJECTED'],
      default: 'VERIFIED',
    },
    isPublished: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true },
);

vendorSchema.index({ businessName: 'text', description: 'text', category: 'text' });
vendorSchema.index({ isPublished: 1, category: 1, averageRating: -1 });

export const Vendor = mongoose.model<IVendor>('Vendor', vendorSchema);
