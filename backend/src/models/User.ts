import mongoose, { Document, Schema } from 'mongoose';
import { CloudinaryAsset, UserRole } from '../types';

export interface IUser extends Document {
  name: string;
  email: string;
  profileImage?: CloudinaryAsset;
  role: UserRole;
  isEmailVerified: boolean;
  isActive: boolean;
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

const userSchema = new Schema<IUser>(
  {
    name: { type: String, trim: true, default: '' },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    profileImage: { type: cloudinaryAssetSchema, default: undefined },
    role: { type: String, enum: ['USER', 'VENDOR'], required: true },
    isEmailVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const User = mongoose.model<IUser>('User', userSchema);
