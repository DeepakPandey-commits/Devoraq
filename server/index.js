import './env.js';
import express from 'express';
import session from 'express-session';
import cors from 'cors';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import syncRoutes from './routes/syncRoutes.js';
import aiRoutes from './routes/aiRoutes.js';

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err.stack || err);
});
process.on('unhandledRejection', (reason, promise) => {
  console.error('UNHANDLED REJECTION AT:', promise, 'REASON:', reason.stack || reason);
});

const app = express();
const PORT = process.env.PORT || 5000;

// Configurable origins supporting localhost:3000, localhost:5173, or CLIENT_URL env
const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173',
].filter(Boolean);

// CORS configuration supporting credentials and dynamic origins
app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1 || allowedOrigins.includes('*')) {
      return callback(null, true);
    }
    if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
      return callback(null, true);
    }
    return callback(new Error('CORS Policy: Origin not allowed'), false);
  },
  credentials: true,
}));

// Basic Security Headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

import { getPgSessionStore, initDb } from './db/db.js';

// Initialize DB schema if DATABASE_URL is configured
initDb();

const pgStore = getPgSessionStore(session);

// Session configuration
app.use(session({
  store: pgStore || undefined,
  secret: process.env.SESSION_SECRET || 'devpulse_secure_session_secret_2026_super_key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  }
}));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/sync', syncRoutes);
app.use('/api/ai', aiRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Devoraq Backend & SyncEngine',
    time: new Date().toISOString(),
    allowedOrigins,
  });
});

// Production Sanitized Error Handler (Prevents stack trace leaks)
app.use((err, req, res, next) => {
  console.error('[Devoraq Backend Error]:', err.message);
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production' ? 'An unexpected server error occurred.' : err.message,
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Devoraq Backend listening on http://localhost:${PORT}`);
});
