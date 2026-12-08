import { z } from 'zod';

/** Accepts a number, or a numeric string (handy when testing in Postman). */
const amountSchema = z.preprocess(
  (value) => {
    if (value === undefined || value === null || value === '') return undefined;
    if (typeof value === 'string') {
      const parsed = Number(value);
      return Number.isNaN(parsed) ? value : parsed;
    }
    return value;
  },
  z
    .number({
      required_error: 'Amount is required',
      invalid_type_error: 'Amount must be a number',
    })
    .refine((value) => Number.isFinite(value) && value > 0, 'Amount must be greater than 0')
);

const paidBySchema = z
  .string({
    required_error: 'paidBy is required',
    invalid_type_error: 'paidBy must be a person name',
  })
  .trim()
  .min(1, 'paidBy is required');

/** POST /api/expenses — body: { description, amount, paidBy } */
export const createSimpleExpenseSchema = z.object({
  description: z
    .string({
      required_error: 'Description is required',
      invalid_type_error: 'Description must be a string',
    })
    .trim()
    .min(1, 'Description is required')
    .max(200, 'Description is too long'),
  amount: amountSchema,
  paidBy: paidBySchema,
  date: z.coerce.date().optional(),
});

/** PUT /api/expenses/:id — every field is optional. */
export const updateSimpleExpenseSchema = createSimpleExpenseSchema.partial();
