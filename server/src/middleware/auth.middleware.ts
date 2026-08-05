import { Request, Response, NextFunction } from 'express';
import { supabaseAnon, supabaseAdmin } from '../lib/supabase.js';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email?: string;
  };
}

export const requireAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Unauthorized: Missing or invalid Authorization header' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const client = supabaseAnon || supabaseAdmin;

    if (!client) {
      // For development setup before Supabase keys are configured
      req.user = { id: 'demo-user-id', email: 'demo@careerpilot.ai' };
      return next();
    }

    const { data, error } = await client.auth.getUser(token);

    if (error || !data.user) {
      // Fallback for local demo mode if token verification fails on unconfigured Supabase
      if (process.env.NODE_ENV === 'development' && (!process.env.SUPABASE_URL || process.env.SUPABASE_URL.includes('your-supabase'))) {
        req.user = { id: 'demo-user-id', email: 'demo@careerpilot.ai' };
        return next();
      }
      res.status(401).json({ error: 'Unauthorized: Invalid or expired token' });
      return;
    }

    req.user = {
      id: data.user.id,
      email: data.user.email,
    };

    next();
  } catch (err) {
    console.error('Auth middleware error:', err);
    res.status(500).json({ error: 'Internal server authentication error' });
  }
};
