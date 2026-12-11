import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { connectDB, getMongoUri } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import portfolioRoutes from './routes/portfolioRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load server/.env even when started from project root (AI Studio / Cloud Run / Docker)
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config();

const app = express();

app.set(
  'trust proxy',
  process.env.TRUST_PROXY ? Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY : 1
);
app.disable('x-powered-by');

const isProduction = process.env.NODE_ENV === 'production';
const allowAiStudioEmbed = !isProduction || process.env.ALLOW_AI_STUDIO_EMBED === 'true';

const frameAncestors = allowAiStudioEmbed
  ? [
      "'self'",
      'https://aistudio.google.com',
      'https://*.googleusercontent.com',
      'https://*.scf.usercontent.goog',
    ]
  : ["'self'"];

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    frameguard: allowAiStudioEmbed ? false : { action: 'sameorigin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://va.vercel-scripts.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com'],
        frameSrc: ["'self'", 'blob:', 'https://res.cloudinary.com'],
        frameAncestors,
        connectSrc: ["'self'", 'https://res.cloudinary.com', 'https://vitals.vercel-insights.com'],
        objectSrc: ["'self'", 'blob:', 'https://res.cloudinary.com'],
        baseUri: ["'self'"],
        formAction: ["'self'"],
      },
    },
  })
);

const parseOriginList = (raw = '') =>
  raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

const configuredOrigins = [
  ...parseOriginList(process.env.CLIENT_ORIGIN),
  ...parseOriginList(process.env.FRONTEND_URL),
  ...parseOriginList(process.env.ALLOWED_ORIGINS),
  ...parseOriginList(process.env.CORS_ORIGINS),
];

const platformOrigins = [
  process.env.CLOUD_RUN_URL,
  process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
  process.env.VERCEL_BRANCH_URL && `https://${process.env.VERCEL_BRANCH_URL}`,
  process.env.VERCEL_PROJECT_PRODUCTION_URL &&
    `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
]
  .filter(Boolean)
  .map((origin) => origin.trim().replace(/\/+$/, ''));

const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  ...configuredOrigins,
  ...platformOrigins,
]);

const isLocalDevOrigin = (origin) => {
  if (isProduction) return false;
  try {
    const parsed = new URL(origin);
    return parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  } catch {
    return false;
  }
};

const isSameRequestHost = (origin, req) => {
  const rawHost = req.headers['x-forwarded-host'] || req.headers.host || '';
  const requestHost = String(rawHost).split(',')[0].trim();
  if (!requestHost) return false;
  try {
    return new URL(origin).host === requestHost;
  } catch {
    return false;
  }
};

const corsOptionsDelegate = (req, callback) => {
  const rawOrigin = req.headers.origin;
  const origin = typeof rawOrigin === 'string' ? rawOrigin.trim().replace(/\/+$/, '') : '';

  const baseCorsOptions = {
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    optionsSuccessStatus: 204,
    maxAge: 86400,
  };

  if (
    !origin ||
    allowedOrigins.has(origin) ||
    isLocalDevOrigin(origin) ||
    isSameRequestHost(origin, req)
  ) {
    return callback(null, { ...baseCorsOptions, origin: origin || true });
  }

  const err = new Error(`Not allowed by CORS policy: ${origin}`);
  err.statusCode = 403;
  return callback(err);
};

app.options('*', cors(corsOptionsDelegate));
app.use(cors(corsOptionsDelegate));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please slow down and try again shortly.' },
});

// Serve uploaded files safely in non-serverless environments
app.use(
  '/uploads',
  express.static(path.join(__dirname, 'uploads'), {
    dotfiles: 'deny',
    maxAge: '7d',
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  })
);

app.get('/api/health', async (_req, res) => {
  try {
    if (mongoose.connection.readyState !== 1 && getMongoUri()) {
      await connectDB();
    }
  } catch {
    // Health endpoint reports degraded state below instead of throwing 500
  }

  const dbConnected = mongoose.connection.readyState === 1;
  res.status(dbConnected ? 200 : 503).json({
    status: dbConnected ? 'ok' : 'degraded',
    database: dbConnected ? 'connected' : 'disconnected',
    service: 'dharaneedharan-portfolio-api',
    uptimeSeconds: Math.round(process.uptime()),
  });
});

app.use('/api', apiLimiter, async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);

// Serve built React frontend in single-service Cloud Run / Node deployments (skipped on Vercel CDN)
if (!process.env.VERCEL && process.env.SERVE_CLIENT !== 'false') {
  const clientDistDir = path.resolve(__dirname, '..', 'client', 'dist');
  const clientIndexPath = path.join(clientDistDir, 'index.html');

  if (fs.existsSync(clientIndexPath)) {
    app.use(
      express.static(clientDistDir, {
        maxAge: '7d',
        index: false,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );

    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        return next();
      }
      res.setHeader('Cache-Control', 'no-cache');
      return res.sendFile(clientIndexPath);
    });
  }
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
