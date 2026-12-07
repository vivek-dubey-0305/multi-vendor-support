import { z } from 'zod';

export const emailAuthSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  name: z.string().trim().optional(),
  businessName: z.string().trim().optional(),
  category: z.string().trim().optional(),
});

export const otpSchema = z.object({
  otp: z.string().regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
});

export const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().trim().min(2, 'Please write a short review').max(1000),
});

export const vendorProfileSchema = z.object({
  businessName: z.string().trim().min(2, 'Business name is required').max(120),
  category: z.string().trim().min(2, 'Category is required').max(60),
  description: z.string().trim().max(1500).optional(),
  phone: z.string().trim().max(30).optional(),
  address: z.string().trim().max(250).optional(),
  serviceArea: z.string().trim().max(120).optional(),
});

export const serviceFormSchema = z.object({
  name: z.string().trim().min(2, 'Service name is required').max(100),
  description: z.string().trim().max(500).optional(),
  price: z.coerce.number().min(0, 'Price must be 0 or more'),
  durationMinutes: z.coerce.number().int().min(15, 'Min 15 mins').max(480),
});
