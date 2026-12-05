import mongoose, { Document, Schema } from 'mongoose';
import { UserRole } from '../types';

export interface IOtp extends Document {
  email: string;
  otpHash: string;
  requestedRole: UserRole;
  expiresAt: Date;
  attempts: number;
  consumedAt?: Date;
  createdAt: Date;
}

const otpSchema = new Schema<IOtp>(
  {
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    otpHash: { type: String, required: true },
    requestedRole: { type: String, enum: ['USER', 'VENDOR'], required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
    consumedAt: { type: Date, default: undefined },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
otpSchema.index({ email: 1, createdAt: -1 });

export const Otp = mongoose.model<IOtp>('Otp', otpSchema);
