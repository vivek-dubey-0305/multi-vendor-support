import { z } from 'zod';

const cloudinaryAssetSchema = z.object({
  secure_url: z.string().url(),
  public_id: z.string().min(1),
  resource_type: z.string().default('image'),
});

export const listVendorsQuerySchema = z.object({
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  location: z.string().trim().optional(),
  sort: z.enum(['rating', 'recent', 'featured']).default('rating'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const updateVendorProfileSchema = z.object({
  businessName: z.string().trim().min(2).max(120).optional(),
  category: z.string().trim().min(2).max(60).optional(),
  description: z.string().trim().max(1500).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().max(30).optional(),
  address: z.string().trim().max(250).optional(),
  serviceArea: z.string().trim().max(120).optional(),
  logo: cloudinaryAssetSchema.optional(),
  coverImage: cloudinaryAssetSchema.optional(),
  isPublished: z.boolean().optional(),
});

export const createServiceSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).optional(),
  price: z.number().min(0),
  durationMinutes: z.number().int().min(15).max(480).default(60),
  isActive: z.boolean().default(true),
});

export const updateServiceSchema = createServiceSchema.partial();

export const updateBusinessHoursSchema = z.object({
  businessHours: z
    .array(
      z.object({
        day: z.string().trim().min(2).max(15),
        open: z.string().regex(/^\d{2}:\d{2}$/, 'Use HH:mm format'),
        close: z.string().regex(/^\d{2}:\d{2}$/, 'Use HH:mm format'),
        isClosed: z.boolean().default(false),
      }),
    )
    .min(1)
    .max(7),
});
