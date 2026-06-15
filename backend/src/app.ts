import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import 'dotenv/config';

import router from './routes';
import { errorHandler, notFound } from './middleware/error.middleware';

const app = express();

app.use(helmet());
app.use(cors({
  origin: (origin, cb) => {
    // Allow curl/mobile (no origin) and any localhost port
    if (!origin || origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1')) {
      return cb(null, true);
    }
    const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    cb(allowed.includes(origin) ? null : new Error('Not allowed by CORS'), allowed.includes(origin));
  },
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200, standardHeaders: true });
app.use(limiter);

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: 'Too many login attempts' });
app.use('/api/auth/login', authLimiter);

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'Maheshwari Samaj Admin API' }));
app.use('/api', router);

app.use(notFound);
app.use(errorHandler);

export default app;
