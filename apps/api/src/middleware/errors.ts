import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError, z } from 'zod';

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export const notFound: RequestHandler = (_req, _res, next) => next(new HttpError(404, 'Not found'));

// Express распознаёт обработчик ошибок по четырём аргументам, поэтому next обязателен.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({ error: 'Validation failed', details: z.flattenError(err) });
    return;
  }
  if (err instanceof RangeError) {
    res.status(400).json({ error: err.message });
    return;
  }
  const status = err instanceof HttpError ? err.status : 500;
  if (status >= 500) req.log?.error({ err }, 'Unhandled error');
  res.status(status).json({ error: status >= 500 ? 'Internal server error' : err.message });
};
