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

const memberNameSchema = z
  .string({ invalid_type_error: 'Each member must be a name' })
  .trim()
  .min(1, 'Member name cannot be empty')
  .max(80, 'Member name is too long');

/** POST /api/groups — body: { name, members } */
export const createGroupSchema = z.object({
  name: z
    .string({
      required_error: 'Group name is required',
      invalid_type_error: 'Group name must be a string',
    })
    .trim()
    .min(1, 'Group name is required')
    .max(120, 'Group name is too long'),
  members: z
    .array(memberNameSchema, {
      required_error: 'members is required',
      invalid_type_error: 'members must be a list of names',
    })
    .min(2, 'A group needs at least 2 members')
    .max(6, 'A group can have at most 6 members'),
});

/** POST /api/groups/:id/expenses — body: { description, amount, paidBy } */
export const createGroupExpenseSchema = z.object({
  description: z
    .string({
      required_error: 'Description is required',
      invalid_type_error: 'Description must be a string',
    })
    .trim()
    .min(1, 'Description is required')
    .max(200, 'Description is too long'),
  amount: amountSchema,
  paidBy: z
    .string({
      required_error: 'paidBy is required',
      invalid_type_error: 'paidBy must be a member name',
    })
    .trim()
    .min(1, 'paidBy is required'),
  date: z.coerce.date().optional(),
});

/** PUT /api/groups/:id/expenses/:expenseId — every field is optional. */
export const updateGroupExpenseSchema = createGroupExpenseSchema.partial();
