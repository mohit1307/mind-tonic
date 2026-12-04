const env = require('./env');

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (same-origin, curl, server-to-server)
    if (!origin) return callback(null, true);

    const configuredOrigins = (env.CLIENT_URL || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const allowedOrigins = [
      ...configuredOrigins,
      'https://mind-tonic.vercel.app',
      'http://localhost:5173',
      'http://localhost:3000',
    ];

    // Allow Vercel preview deployments for this project
    const isVercelPreview = /^https:\/\/mind-tonic-[a-z0-9-]+\.vercel\.app$/i.test(origin);

    if (allowedOrigins.includes(origin) || isVercelPreview) {
      callback(null, true);
    } else {
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['X-Total-Count'],
  maxAge: 86400,
};

module.exports = corsOptions;
