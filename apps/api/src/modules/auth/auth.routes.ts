import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { HttpError } from '../../middleware/errors.js';
import { requireAuth } from './auth.middleware.js';
import { hashPassword, verifyPassword } from './password.js';
import { clearSession, issueSession, type SessionConfig } from './session.js';
import { UserModel } from './user.model.js';

const email = z
  .email()
  .max(254)
  .transform((e) => e.toLowerCase());
const registerSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email,
  password: z.string().min(8).max(128),
});
const loginSchema = z.object({ email, password: z.string().min(1).max(128) });

const publicUser = (u: { _id: unknown; email: string; name: string }) => ({
  id: String(u._id),
  email: u.email,
  name: u.name,
});

export function authRouter(cfg: SessionConfig) {
  // Строгий лимит на вход и регистрацию против подбора паролей.
  const strict = rateLimit({
    windowMs: 15 * 60_000,
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
  });

  return Router()
    .post('/register', strict, async (req, res) => {
      const { name, email, password } = registerSchema.parse(req.body);
      if (await UserModel.exists({ email })) throw new HttpError(409, 'Email already registered');
      const user = await UserModel.create({
        name,
        email,
        passwordHash: await hashPassword(password),
      });
      await issueSession(res, String(user._id), cfg);
      res.status(201).json(publicUser(user));
    })
    .post('/login', strict, async (req, res) => {
      const { email, password } = loginSchema.parse(req.body);
      const user = await UserModel.findOne({ email });
      // Одинаковый ответ для «нет пользователя» и «неверный пароль».
      if (!user || !(await verifyPassword(password, user.passwordHash))) {
        throw new HttpError(401, 'Invalid email or password');
      }
      await issueSession(res, String(user._id), cfg);
      res.json(publicUser(user));
    })
    .post('/logout', (_req, res) => {
      clearSession(res, cfg);
      res.status(204).end();
    })
    .get('/me', requireAuth(cfg.secret), (req, res) => {
      res.json(req.user);
    });
}
