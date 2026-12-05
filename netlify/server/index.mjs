import express from 'express';
import publicRoutes from '../../server/routes/public.js';
import adminRoutes from '../../server/routes/admin.js';

const app = express();

app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found.' }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.status === 400 || error.status === 413 ? error.status : 500;
  return res.status(status).json({ error: status === 500 ? 'The shop service is temporarily unavailable.' : 'Invalid request.' });
});

export const config = { path: '/api/*' };
export default app;
