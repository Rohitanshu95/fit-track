import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env, assertRequiredEnv } from './config/env.js';
import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profile.js';
import daysRoutes from './routes/days.js';
import uploadRoutes from './routes/upload.js';
import mealsRoutes from './routes/meals.js';
import workoutsRoutes from './routes/workouts.js';
import chatRoutes from './routes/chat.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'fittrack-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/days', daysRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/meals', mealsRoutes);
app.use('/api/workouts', workoutsRoutes);
app.use('/api/chat', chatRoutes);

app.use(errorHandler);

async function start() {
  assertRequiredEnv();
  await connectDB();
  app.listen(env.port, () => {
    console.log(`FitTrack API listening on port ${env.port}`);
  });
}

if (process.argv[1]?.endsWith('index.js')) {
  start().catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });
}

export default app;
