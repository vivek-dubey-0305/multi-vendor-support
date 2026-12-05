import { Request } from 'express';

export type UserRole = 'USER' | 'VENDOR';

export type BookingStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'COMPLETED';

export interface CloudinaryAsset {
  secure_url: string;
  public_id: string;
  resource_type: string;
}

export interface AuthPayload {
  userId: string;
  role: UserRole;
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthPayload;
}
