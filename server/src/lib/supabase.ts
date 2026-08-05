import { createClient } from '@supabase/supabase-js';
import WebSocket from 'ws';
import { config } from '../config/env.js';

if (!config.supabaseUrl) {
  console.warn('⚠️ SUPABASE_URL is not set in backend environment.');
}

// Service role client bypasses RLS for admin operations
export const supabaseAdmin = config.supabaseUrl && config.supabaseServiceKey
  ? createClient(config.supabaseUrl, config.supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
      realtime: {
        transport: WebSocket,
      },
    })
  : null;

export const supabaseAnon = config.supabaseUrl && config.supabaseAnonKey
  ? createClient(config.supabaseUrl, config.supabaseAnonKey, {
      realtime: {
        transport: WebSocket,
      },
    })
  : null;
