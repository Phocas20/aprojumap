import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeDatabase } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import postRoutes from './routes/posts.routes.js';
import contactRoutes from './routes/contact.routes.js';
import settingsRoutes from './routes/settings.routes.js';

const app = express();
const PORT = Number(process.env.PORT || 5000);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.resolve('uploads')));
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false }));
const strictLimit = (max) => rateLimit({ windowMs: 15 * 60 * 1000, limit: max, standardHeaders: 'draft-7', legacyHeaders: false });
app.use('/api/auth/forgot-password', strictLimit(5));
app.use('/api/auth/reset-password', strictLimit(10));
app.use('/api/contact', (req, res, next) => (req.method === 'POST' ? strictLimit(8)(req, res, next) : next()));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'APROJUMAP API' }));
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/settings', settingsRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'Each image must be 5 MB or smaller.' });
  if (err.code === 'LIMIT_FILE_COUNT') return res.status(400).json({ message: 'You can upload up to 8 images per activity.' });
  res.status(500).json({ message: err.message || 'Unexpected server error.' });
});

initializeDatabase()
  .then(() => app.listen(PORT, () => console.log(`APROJUMAP API running on port ${PORT}`)))
  .catch((error) => {
    console.error('Could not start API. Check MySQL and backend/.env.', error);
    process.exit(1);
  });


