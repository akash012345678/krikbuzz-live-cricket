import express from 'express';
import cors from 'cors';
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import matchRoutes from './routes/matchRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

const normalizeOrigin = (value) => value.trim().replace(/\/+$/, '');

const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'https://krikbuzz-live-cricket-lovat.vercel.app',
  'https://krikbuzz-live-cricket-git-main-ak0706-project1.vercel.app',
  ...configuredOrigins,
]);

const VERCEL_PREVIEW_HOSTNAME_RE = /^krikbuzz-live-cricket(-[a-z0-9-]+)?\.vercel\.app$/i;

const isAllowedOrigin = (origin) => {
  if (!origin) return true;
  const normalized = normalizeOrigin(origin);
  if (allowedOrigins.has(normalized)) return true;

  try {
    const parsed = new URL(normalized);
    return parsed.protocol === 'https:' && VERCEL_PREVIEW_HOSTNAME_RE.test(parsed.hostname);
  } catch {
    return false;
  }
};

const corsOptions = {
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());

app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/matches', matchRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
