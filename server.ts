import express, { type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  config,
  getAllowedCorsOrigins,
  isDatabaseConfigured,
  isSupabaseAuthConfigured,
} from './server/config.ts';
import { publicApiRouter } from './server/routes/publicApi.ts';
import { adminApiRouter } from './server/routes/adminApi.ts';
import { internalApiRouter } from './server/routes/internalApi.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Security headers (frameguard and COOP disabled so AI Studio iframe and OAuth popups are not blocked)
app.use(
  helmet({
    contentSecurityPolicy: false,
    frameguard: false,
    crossOriginOpenerPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// Strict CORS allowlist — never wildcard on authenticated routes
const allowedOrigins = getAllowedCorsOrigins();
app.use(
  '/api/admin',
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Origin not permitted by CORS'));
      }
    },
    credentials: true,
    allowedHeaders: ['Authorization', 'Content-Type'],
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);

// Public read-only API allows cross-origin GETs from Web, Android, iOS, Windows, macOS
app.use(
  '/api/v1',
  cors({
    origin: '*',
    credentials: false,
    methods: ['GET', 'OPTIONS'],
  })
);

app.use(express.json({ limit: '1mb' }));

// Health endpoint (non-sensitive booleans only — zero credentials or hostnames)
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    service: 'alter-api',
    apiVersion: 'v1',
    databaseConfigured: isDatabaseConfigured(),
    authConfigured: isSupabaseAuthConfigured(),
  });
});

// Versioned REST API routers
app.use('/api/v1', publicApiRouter);
app.use('/api/admin/v1', adminApiRouter);
app.use('/api/internal/v1', internalApiRouter);

// Explicit JSON 404 for unknown API paths
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'API route not found.' } });
});

async function startServer() {
  if (config.isProd) {
    const publicDist = path.resolve(__dirname, 'dist');
    app.use(
      express.static(publicDist, {
        maxAge: '7d',
        etag: true,
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.resolve(publicDist, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(config.port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${config.port}`);
  });
}

startServer();
