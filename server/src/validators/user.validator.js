import { z } from 'zod';
import { currencySchema } from './common.js';

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    avatarUrl: z.string().trim().url('Avatar must be a valid URL').or(z.literal('')).optional(),
    defaultCurrency: currencySchema.optional(),
    notificationPrefs: z
      .object({
        emailUpdates: z.boolean().optional(),
        pushUpdates: z.boolean().optional(),
      })
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(128, 'New password is too long'),
});
