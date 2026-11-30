import { z } from 'zod';
import { objectIdSchema, positiveMinorSchema } from './common.js';

export const createSettlementSchema = z
  .object({
    fromParticipant: objectIdSchema,
    toParticipant: objectIdSchema,
    amountMinor: positiveMinorSchema,
    method: z.enum(['cash', 'upi', 'bank_transfer', 'card', 'other']).optional(),
    status: z.enum(['pending', 'completed']).optional(),
    note: z.string().trim().max(300).optional(),
  })
  .refine((data) => data.fromParticipant !== data.toParticipant, {
    path: ['toParticipant'],
    message: 'A participant cannot settle with themselves',
  });

export const updateSettlementSchema = z.object({
  status: z.enum(['pending', 'completed']).optional(),
  method: z.enum(['cash', 'upi', 'bank_transfer', 'card', 'other']).optional(),
  note: z.string().trim().max(300).optional(),
});
