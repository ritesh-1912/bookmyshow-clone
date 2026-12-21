require('dotenv').config();

const express = require('express');
const cors = require('cors');

const moviesRouter = require('./routes/movies');
const paymentsRouter = require('./routes/payments');

const { rateLimit } = require('express-rate-limit');
const app = express();
app.disable('x-powered-by');
if (process.env.RENDER === 'true') app.set('trust proxy', 1);

function limit(max) {
  return rateLimit({
    windowMs: 60_000, limit: max, standardHeaders: 'draft-7', legacyHeaders: false,
    message: { error: 'Too many requests. Try again in a minute.' },
  });
}

// Render provides PORT dynamically via environment variables; default to 5000 locally
const PORT = Number(process.env.PORT) || 5000;
const HOST = '0.0.0.0';

// Default origins cover local React dev and the Vercel production frontend
const defaultOrigins = [
  'http://localhost:3000',
  'https://bookmyshow-clone-rust.vercel.app',
];

const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = new Set([...defaultOrigins, ...configuredOrigins]);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without an Origin header (curl, server health checks, Postman)
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }

      return callback(Object.assign(new Error('Origin denied'), {status: 403}));
    },
  })
);

app.use('/api', limit(90));
app.use('/api/payments/create-order', limit(5));
app.use('/api/payments/verify', limit(15));
app.use(express.json({ limit: '4kb' }));

// Root and health-check routes so Render detects an open HTTP port immediately
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'bookmyshow-clone-server',
    endpoints: ['/health', '/api/movies/popular', '/api/payments/create-order'],
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Mount feature routers
app.use('/api/movies', moviesRouter);
app.use('/api/payments', paymentsRouter);

// Compatibility route for legacy GET /movie requests
app.get('/movie', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Use /api/movies/:id for specific movie details.',
  });
});

// Fallback for unknown endpoints
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Centralized error handler so unhandled route errors return clean JSON
app.use((err, req, res, next) => {
  const status = [400, 403, 413, 415].includes(err.status) ? err.status : 500;
  res.status(status).json({ error: status === 500 ? 'Service unavailable.' : 'Request rejected.' });
});

if (require.main === module) {
  app.listen(PORT, HOST, () => console.log(`Listening on ${HOST}:${PORT}`));
}
module.exports = app;
