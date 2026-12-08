import 'dotenv/config';
import { z } from 'zod';

/**
 * Central, validated environment configuration.
 * Fail fast: if the environment is misconfigured we stop immediately with a
 * clear message instead of crashing later at runtime.
 */
const booleanFromString = z
  .enum(['true', 'false', '1', '0'])
  .default('false')
  .transform((value) => value === 'true' || value === '1');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_URI: z.string().trim().optional(),
  // Week 2 spec names this MONGO_URI; accepted as an alias for MONGODB_URI.
  MONGO_URI: z.string().trim().optional(),
  ENABLE_MEMORY_DB: booleanFromString,
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters').default('splitease-dev-secret-change-me-please'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(15 * 60 * 1000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(300),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error('\n[env] Invalid environment configuration:');
  // eslint-disable-next-line no-console
  console.error(JSON.stringify(parsed.error.flatten().fieldErrors, null, 2));
  process.exit(1);
}

// MONGO_URI is an accepted alias for MONGODB_URI (either name works in .env).
parsed.data.MONGODB_URI = parsed.data.MONGODB_URI || parsed.data.MONGO_URI;

export const env = parsed.data;

// A real database is mandatory outside of tests / explicit in-memory mode.
if (!env.MONGODB_URI && !env.ENABLE_MEMORY_DB && env.NODE_ENV !== 'test') {
  // eslint-disable-next-line no-console
  console.error(
    '\n[env] MONGODB_URI is not set.\n' +
      '      -> Add your MongoDB Atlas connection string to server/.env, or\n' +
      '      -> set ENABLE_MEMORY_DB=true to run with a throwaway in-memory database.\n'
  );
  process.exit(1);
}

export const isProd = env.NODE_ENV === 'production';
export const isTest = env.NODE_ENV === 'test';
