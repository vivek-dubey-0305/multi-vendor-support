import { z } from 'zod';

export const requestOtpSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  role: z.enum(['USER', 'VENDOR']),
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  otp: z.string().regex(/^\d{6}$/, 'OTP must be a 6-digit code'),
  role: z.enum(['USER', 'VENDOR']),
  name: z.string().trim().min(2).max(80).optional(),
  businessName: z.string().trim().min(2).max(120).optional(),
  category: z.string().trim().min(2).max(60).optional(),
  deviceInfo: z.string().trim().max(120).optional(),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
  deviceInfo: z.string().trim().max(120).optional(),
});

export const logoutSchema = z.object({
  refreshToken: z.string().min(1).optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  profileImage: z
    .object({
      secure_url: z.string().url(),
      public_id: z.string().min(1),
      resource_type: z.string().default('image'),
    })
    .optional(),
});
