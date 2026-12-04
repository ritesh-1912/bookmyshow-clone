require('dotenv').config();

const express = require('express');
const cors = require('cors');

const moviesRouter = require('./routes/movies');
const paymentsRouter = require('./routes/payments');

const app = express();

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

      return callback(new Error(`CORS blocked request from origin: ${origin}`));
    },
  })
);

app.use(express.json());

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
  console.error('Unhandled server error:', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error.',
  });
});

// Bind explicitly to 0.0.0.0 so Render's port scanner detects the listening socket
app.listen(PORT, HOST, () => {
  console.log(`BookMyShow Clone backend listening on http://${HOST}:${PORT}`);
});
