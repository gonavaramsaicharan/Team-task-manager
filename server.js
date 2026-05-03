import 'dotenv/config'; // load .env in development; Railway injects env vars directly in prod
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

// Import API routes
import authRoutes from './src/backend/routes/auth.js';
import projectRoutes from './src/backend/routes/projects.js';
import taskRoutes from './src/backend/routes/tasks.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();

  // Railway injects process.env.PORT automatically — fall back to 8080 for local dev
  const PORT = process.env.PORT || 8080;

  // ── CORS ──────────────────────────────────────────────────────────────────
  app.use(cors({
    origin: isProduction
      ? [process.env.APP_URL, /\.railway\.app$/].filter(Boolean)
      : true, // wildcard in dev
    credentials: true,
  }));

  app.use(express.json());
  app.use(cookieParser());

  // ── MongoDB ───────────────────────────────────────────────────────────────
  if (process.env.MONGODB_URI) {
    try {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('✅ MongoDB connected successfully');
    } catch (err) {
      console.error('❌ MongoDB connection error:', err);
      if (isProduction) process.exit(1);
    }
  } else {
    console.warn('⚠️  MONGODB_URI not set. Database calls will fail.');
  }

  // ── API Routes ────────────────────────────────────────────────────────────
  app.use('/api/auth', authRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/tasks', taskRoutes);

  // Health check — Railway uses this to verify the service is alive
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', dbConnected: mongoose.connection.readyState === 1 });
  });

  // ── Frontend serving ──────────────────────────────────────────────────────
  if (!isProduction) {
    // Development: use Vite dev server with HMR
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production: serve the pre-built Vite bundle from /dist
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    // SPA fallback — all non-API routes serve index.html
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on http://localhost:${PORT} [${isProduction ? 'production' : 'development'}]`);
  });
}

startServer().catch(console.error);
