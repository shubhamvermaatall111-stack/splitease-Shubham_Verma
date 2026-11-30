import { ApiError } from '../utils/ApiError.js';

/**
 * Zod-powered request validation middleware.
 *
 * @param {import('zod').ZodTypeAny} schema  Zod schema describing the payload
 * @param {'body'|'query'|'params'} source   Which part of the request to validate
 *
 * On success the parsed (and coerced) value replaces the raw request value, so
 * controllers can trust `req.body` / `req.query`.
 */
export const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);

  if (!result.success) {
    const fieldErrors = result.error.flatten().fieldErrors;
    return next(ApiError.badRequest('Validation failed', fieldErrors));
  }

  // `req.query` is a getter-only property on some Express versions; assign via
  // defineProperty to stay safe across versions.
  if (source === 'query') {
    Object.defineProperty(req, 'query', { value: result.data, writable: true, configurable: true });
  } else {
    req[source] = result.data;
  }

  return next();
};
