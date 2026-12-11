import { Router } from 'express';
import mongoose from 'mongoose';

export const healthRouter = Router().get('/', (_req, res) => {
  const db = mongoose.connection.readyState === mongoose.ConnectionStates.connected ? 'up' : 'down';
  res.json({ status: 'ok', db });
});
