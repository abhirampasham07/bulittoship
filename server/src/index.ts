import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config/env.js';
import interviewRoutes from './routes/interview.routes.js';
import studyPlanRoutes from './routes/studyPlan.routes.js';

const app = express();

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: '*', // Allow local frontend and workshop access
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Body parser
app.use(express.json({ limit: '5mb' }));

// Rate limiting to prevent API abuse
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP, please try again later.' },
});

app.use('/api/', apiLimiter);

// Health check route
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'CareerPilot AI Backend',
    timestamp: new Date().toISOString(),
    geminiConfigured: Boolean(config.geminiApiKey),
    supabaseConfigured: Boolean(config.supabaseUrl),
  });
});

// API Routes
app.use('/api/interview', interviewRoutes);
app.use('/api/study-plan', studyPlanRoutes);

// 404 Handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Error handling middleware
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error', details: err.message });
});

const PORT = config.port;
app.listen(PORT, () => {
  console.log(`🚀 CareerPilot AI Backend running on port ${PORT}`);
  console.log(`📡 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`🤖 Gemini API Status: ${config.geminiApiKey ? 'CONNECTED' : 'FALLBACK MODE'}`);
});
