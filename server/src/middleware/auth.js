import { ApiError } from '../utils/ApiError.js';
import { verifyToken } from '../utils/jwt.js';
import { User } from '../models/User.js';

/**
 * Require a valid `Authorization: Bearer <jwt>` header.
 * On success attaches the hydrated user document to `req.user`.
 */
export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;

    if (!token) {
      throw ApiError.unauthorized('Authentication token is missing');
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch {
      throw ApiError.unauthorized('Invalid or expired authentication token');
    }

    const user = await User.findById(decoded.sub);
    if (!user) {
      throw ApiError.unauthorized('The account linked to this token no longer exists');
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
