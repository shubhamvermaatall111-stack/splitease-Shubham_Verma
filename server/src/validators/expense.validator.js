import { z } from 'zod';
import { objectIdSchema, positiveMinorSchema } from './common.js';
import { EXPENSE_CATEGORIES } from '../models/Expense.js';

const categorySchema = z.enum(EXPENSE_CATEGORIES);
const splitTypeSchema = z.enum(['equal', 'custom']);

const customShareSchema = z.object({
  participant: objectIdSchema,
  shareMinor: z.number().int().nonnegative(),
});

/**
 * Create-expense payload.
 *
 * - `equal`  split needs `participantIds` (who shares the cost).
 * - `custom` split needs `customShares` whose amounts sum to `amountMinor`.
 */
export const createExpenseSchema = z
  .object({
    title: z.string().trim().min(1, 'Expense title is required').max(120),
    category: categorySchema.optional(),
    amountMinor: positiveMinorSchema,
    paidBy: objectIdSchema,
    splitType: splitTypeSchema.default('equal'),
    participantIds: z.array(objectIdSchema).optional(),
    customShares: z.array(customShareSchema).optional(),
    date: z.coerce.date().optional(),
    notes: z.string().trim().max(500).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.splitType === 'equal') {
      if (!data.participantIds || data.participantIds.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['participantIds'],
          message: 'Select at least one participant for an equal split',
        });
      }
    } else if (!data.customShares || data.customShares.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['customShares'],
        message: 'Provide custom shares for a custom split',
      });
    }
  });

export const updateExpenseSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  category: categorySchema.optional(),
  amountMinor: positiveMinorSchema.optional(),
  paidBy: objectIdSchema.optional(),
  splitType: splitTypeSchema.optional(),
  participantIds: z.array(objectIdSchema).optional(),
  customShares: z.array(customShareSchema).optional(),
  date: z.coerce.date().optional(),
  notes: z.string().trim().max(500).optional(),
});
