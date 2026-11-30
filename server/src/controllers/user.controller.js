import { User } from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

/** GET /api/users/me */
export const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user.toJSON() } });
});

/** PATCH /api/users/me */
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, avatarUrl, defaultCurrency, notificationPrefs } = req.body;

  if (name !== undefined) req.user.name = name;
  if (avatarUrl !== undefined) req.user.avatarUrl = avatarUrl;
  if (defaultCurrency !== undefined) req.user.defaultCurrency = defaultCurrency;
  if (notificationPrefs !== undefined) {
    req.user.notificationPrefs = {
      ...req.user.notificationPrefs?.toObject?.(),
      ...notificationPrefs,
    };
  }

  await req.user.save();
  res.json({ success: true, data: { user: req.user.toJSON() } });
});

/** PATCH /api/users/me/password */
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user || !(await user.verifyPassword(currentPassword))) {
    throw ApiError.badRequest('Your current password is incorrect');
  }

  await user.setPassword(newPassword);
  await user.save();

  res.json({ success: true, data: { message: 'Password updated successfully' } });
});
