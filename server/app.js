import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dbState } from './config/db.js';
import { globalLimiter } from './middleware/rateLimiters.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import tourismRoutes from './routes/tourismRoutes.js';
import authRoutes from './routes/authRoutes.js';
import plannerRoutes from './routes/plannerRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors((req, cb) => {
    const origin = req.header('Origin');
    const host = req.header('Host');
    const renderUrl = (process.env.RENDER_EXTERNAL_URL || '').replace(/\/$/, '');
    const isSameHost =
      process.env.SERVE_CLIENT === 'true' &&
      host &&
      (origin === `https://${host}` || origin === `http://${host}` || (renderUrl && origin === renderUrl));

    if (!origin || allowedOrigins.includes(origin) || isSameHost) {
      return cb(null, { origin: true, credentials: true });
    }
    return cb(new Error('CORS policy blocked origin'));
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(globalLimiter);
app.use('/uploads', express.static(path.resolve(__dirname, 'uploads')));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'travel-with-me-api',
    dbMode: dbState.mode,
    llmConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY),
  });
});

app.use('/api/tourism', tourismRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/planner', plannerRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);

const clientDistDir = path.resolve(__dirname, '../client/dist');
if (process.env.SERVE_CLIENT === 'true' && fs.existsSync(path.join(clientDistDir, 'index.html'))) {
  app.use(express.static(clientDistDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    return res.sendFile(path.join(clientDistDir, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);

export default app;
