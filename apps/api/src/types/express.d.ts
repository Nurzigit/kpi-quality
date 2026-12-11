import 'express-serve-static-core';

declare module 'express-serve-static-core' {
  interface Request {
    /** Заполняется middleware requireAuth. */
    user?: { id: string; email: string; name: string };
  }
}
