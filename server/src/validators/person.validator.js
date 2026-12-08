import { z } from 'zod';

/** POST /api/people — body: { name } */
export const createPersonSchema = z.object({
  name: z
    .string({
      required_error: 'Name is required',
      invalid_type_error: 'Name must be a string',
    })
    .trim()
    .min(1, 'Name is required')
    .max(80, 'Name is too long'),
});
