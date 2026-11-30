import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env, isTest } from './config/env.js';
import { apiRouter } from './routes/index.js';
import { notFound, errorHandler } from './middleware/error.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // --- Security -------------------------------------------------------------
  app.use(helmet());

  const allowedOrigins = env.CLIENT_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean);
  app.use(
    cors({
      origin(origin, callback) {
        // Allow same-origin / tools (no Origin header) and any whitelisted origin.
        if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
          return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} is not allowed by CORS`));
      },
      credentials: true,
    })
  );

  // --- Parsing --------------------------------------------------------------
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  if (!isTest) {
    app.use(morgan('dev'));
  }

  // --- Rate limiting --------------------------------------------------------
  if (!isTest) {
    app.use(
      '/api',
      rateLimit({
        windowMs: env.RATE_LIMIT_WINDOW_MS,
        max: env.RATE_LIMIT_MAX,
        standardHeaders: true,
        legacyHeaders: false,
        message: { success: false, error: { message: 'Too many requests, please try again later.' } },
      })
    );
  }

  // --- Health check ---------------------------------------------------------
  app.get('/api/health', (req, res) => {
    res.json({ success: true, data: { status: 'ok', uptime: process.uptime() } });
  });

  // --- API ------------------------------------------------------------------
  app.use('/api', apiRouter);

  // --- Errors ---------------------------------------------------------------
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
