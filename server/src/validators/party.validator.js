import { z } from 'zod';
import { currencySchema } from './common.js';

// Named cover gradient keys, mirroring the client palette in lib/constants.js.
export const COVER_COLORS = ['violet', 'sunset', 'ocean', 'mint', 'candy', 'royal'];

const coverColor = z
  .enum(COVER_COLORS, { errorMap: () => ({ message: 'Provide a valid cover colour' }) })
  .optional();

export const createPartySchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(120),
  theme: z.string().trim().max(120).optional(),
  description: z.string().trim().max(1000).optional(),
  date: z.coerce.date({ invalid_type_error: 'Provide a valid party date' }),
  currency: currencySchema.optional(),
  status: z.enum(['planning', 'active', 'settled', 'archived']).optional(),
  coverColor,
});

export const updatePartySchema = z
  .object({
    title: z.string().trim().min(2).max(120).optional(),
    theme: z.string().trim().max(120).optional(),
    description: z.string().trim().max(1000).optional(),
    date: z.coerce.date().optional(),
    currency: currencySchema.optional(),
    status: z.enum(['planning', 'active', 'settled', 'archived']).optional(),
    coverColor,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });
