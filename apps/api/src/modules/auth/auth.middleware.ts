import type { RequestHandler } from 'express';
import { HttpError } from '../../middleware/errors.js';
import { SESSION_COOKIE, readSession } from './session.js';
import { UserModel } from './user.model.js';

export const requireAuth =
  (secret: string): RequestHandler =>
  async (req, _res, next) => {
    const userId = await readSession(req.cookies?.[SESSION_COOKIE], secret);
    const user = userId ? await UserModel.findById(userId, { email: 1, name: 1 }).lean() : null;
    if (!user) return next(new HttpError(401, 'Authentication required'));
    req.user = { id: String(user._id), email: user.email, name: user.name };
    next();
  };
