import { z } from 'zod';
import { objectIdSchema } from './common.js';

export const createParticipantSchema = z.object({
  name: z.string().trim().min(1, 'Participant name is required').max(80),
  email: z.string().trim().toLowerCase().email('Provide a valid email').or(z.literal('')).optional(),
  userId: objectIdSchema.optional(),
  role: z.enum(['host', 'guest']).optional(),
  status: z.enum(['invited', 'confirmed', 'declined']).optional(),
  avatarColor: z.string().trim().max(24).optional(),
});

export const updateParticipantSchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    email: z.string().trim().toLowerCase().email().or(z.literal('')).optional(),
    role: z.enum(['host', 'guest']).optional(),
    status: z.enum(['invited', 'confirmed', 'declined']).optional(),
    avatarColor: z.string().trim().max(24).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });
