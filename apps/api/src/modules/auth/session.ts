import type { CookieOptions, Response } from 'express';
import { SignJWT, jwtVerify } from 'jose';

export const SESSION_COOKIE = 'kpi_session';
const TTL_SECONDS = 7 * 24 * 60 * 60;

export interface SessionConfig {
  secret: string;
  secure: boolean;
}

const key = (secret: string) => new TextEncoder().encode(secret);

export async function issueSession(res: Response, userId: string, cfg: SessionConfig) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${TTL_SECONDS}s`)
    .sign(key(cfg.secret));
  res.cookie(SESSION_COOKIE, token, cookieOptions(cfg, TTL_SECONDS * 1000));
}

export function clearSession(res: Response, cfg: SessionConfig) {
  res.clearCookie(SESSION_COOKIE, cookieOptions(cfg));
}

export async function readSession(
  token: string | undefined,
  secret: string,
): Promise<string | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(secret), { algorithms: ['HS256'] });
    return payload.sub ?? null;
  } catch {
    return null;
  }
}

/** httpOnly + SameSite=Lax: недоступно из JS и не уходит с чужих сайтов при POST. */
const cookieOptions = (cfg: SessionConfig, maxAge?: number): CookieOptions => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: cfg.secure,
  path: '/',
  ...(maxAge ? { maxAge } : {}),
});
