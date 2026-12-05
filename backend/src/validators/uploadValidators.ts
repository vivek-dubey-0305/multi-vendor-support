import { z } from 'zod';

export const uploadSignatureSchema = z.object({
  folder: z
    .enum(['profiles', 'vendor-logos', 'vendor-covers'])
    .default('profiles'),
});
