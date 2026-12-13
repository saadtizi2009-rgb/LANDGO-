import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Request, Response, NextFunction } from 'express';

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string;
  role: 'user' | 'admin';
  accessToken: string;
}

export interface AuthenticatedRequest extends Request {
  authUser?: AuthUser;
  supabase?: SupabaseClient;
}

export function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const anonKey = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  return {
    url,
    anonKey,
    serviceRoleKey,
    isConfigured: Boolean(url && anonKey),
    hasServiceRole: Boolean(url && serviceRoleKey),
  };
}

export function getSupabaseAnonClient(): SupabaseClient | null {
  const { url, anonKey, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return null;
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getSupabaseAdminClient(): SupabaseClient | null {
  const { url, serviceRoleKey, hasServiceRole } = getSupabaseConfig();
  if (!hasServiceRole) return null;
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getSupabaseUserClient(accessToken: string): SupabaseClient | null {
  const { url, anonKey, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return null;
  return createClient(url, anonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export const requireAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    res.status(503).json({
      error: 'Supabase authentication is not configured yet. Add SUPABASE_URL and SUPABASE_ANON_KEY to your environment secrets.',
      code: 'SUPABASE_NOT_CONFIGURED',
    });
    return;
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing access token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty access token' });
    return;
  }

  const userClient = getSupabaseUserClient(token);
  if (!userClient) {
    res.status(503).json({ error: 'Supabase client unavailable' });
    return;
  }

  try {
    const { data, error } = await userClient.auth.getUser(token);
    if (error || !data?.user) {
      res.status(401).json({ error: 'Unauthorized: Invalid or expired session' });
      return;
    }

    const supaUser = data.user;
    // Fetch profile using user-scoped client (RLS allows users to read their own profile)
    const { data: profile } = await userClient
      .from('profiles')
      .select('id, full_name, email, avatar_url, role')
      .eq('id', supaUser.id)
      .maybeSingle();

    const adminClient = getSupabaseAdminClient();
    let resolvedProfile = profile;

    if (!resolvedProfile && adminClient) {
      const { data: inserted } = await adminClient
        .from('profiles')
        .upsert(
          {
            id: supaUser.id,
            email: supaUser.email ?? '',
            full_name:
              (supaUser.user_metadata?.full_name as string) ||
              (supaUser.email ? supaUser.email.split('@')[0] : 'User'),
            avatar_url: (supaUser.user_metadata?.avatar_url as string) || '',
          },
          { onConflict: 'id' },
        )
        .select('id, full_name, email, avatar_url, role')
        .single();
      resolvedProfile = inserted;
    }

    req.authUser = {
      id: supaUser.id,
      email: resolvedProfile?.email || supaUser.email || '',
      full_name:
        resolvedProfile?.full_name ||
        (supaUser.user_metadata?.full_name as string) ||
        (supaUser.email ? supaUser.email.split('@')[0] : ''),
      avatar_url: resolvedProfile?.avatar_url || '',
      role: resolvedProfile?.role === 'admin' ? 'admin' : 'user',
      accessToken: token,
    };
    req.supabase = userClient;
    next();
  } catch (err) {
    console.error('Supabase auth verification error:', err);
    res.status(401).json({ error: 'Unauthorized: Session verification failed' });
  }
};

export const requireAdmin = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void => {
  if (!req.authUser) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  if (req.authUser.role !== 'admin') {
    res.status(403).json({ error: 'Forbidden: Administrator access required' });
    return;
  }
  next();
};
