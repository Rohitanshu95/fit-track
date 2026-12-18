import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import mealRoutes from './routes/mealRoutes.js';
import dailyLogRoutes from './routes/dailyLogRoutes.js';
import workoutRoutes from './routes/workoutRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors({ origin: env.clientOrigin }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'fit-track-server' });
});

app.use('/api/meals', mealRoutes);
app.use('/api/logs', dailyLogRoutes);
app.use('/api/workouts', workoutRoutes);

app.use(errorHandler);

export default app;
