import { z } from 'zod';
import { SUPPORTED_CURRENCIES } from '../utils/money.js';

export const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid identifier');

export const currencySchema = z.enum(SUPPORTED_CURRENCIES);

/** A non-negative integer amount expressed in minor units. */
export const minorSchema = z
  .number({ invalid_type_error: 'Amount must be a number in minor units' })
  .int('Amount must be a whole number of minor units')
  .nonnegative('Amount cannot be negative');

export const positiveMinorSchema = minorSchema.refine((v) => v > 0, 'Amount must be greater than zero');
