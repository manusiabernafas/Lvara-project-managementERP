import { NextRequest, NextResponse } from 'next/server';
import { getUserBySessionToken } from './db';
import { UserAccount } from './types';

export function extractBearerToken(req: NextRequest): string | null {
  const auth = req.headers.get('authorization');
  if (!auth || !auth.toLowerCase().startsWith('bearer ')) return null;
  const token = auth.slice(7).trim();
  return token || null;
}

export function requireAuth(
  req: NextRequest
): { user: UserAccount; error?: undefined } | { user?: undefined; error: NextResponse } {
  const token = extractBearerToken(req);
  const user = getUserBySessionToken(token);
  if (!user) {
    return {
      error: NextResponse.json(
        { error: 'Sesi tidak valid. Silakan login kembali.' },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export function requireSuperAdmin(
  req: NextRequest
): { user: UserAccount; error?: undefined } | { user?: undefined; error: NextResponse } {
  const auth = requireAuth(req);
  if (auth.error) return auth;
  if (auth.user.role !== 'super_admin') {
    return {
      error: NextResponse.json(
        { error: 'Akses ditolak. Fitur ini khusus Super Admin.' },
        { status: 403 }
      ),
    };
  }
  return auth;
}

export function isValidProjectStatus(s: unknown): s is
  | 'Perencanaan'
  | 'Berjalan'
  | 'Review'
  | 'Selesai'
  | 'Tertunda' {
  return (
    typeof s === 'string' &&
    ['Perencanaan', 'Berjalan', 'Review', 'Selesai', 'Tertunda'].includes(s)
  );
}

export function isValidTaskStatus(s: unknown): s is
  | 'To Do'
  | 'In Progress'
  | 'Review'
  | 'Done' {
  return (
    typeof s === 'string' &&
    ['To Do', 'In Progress', 'Review', 'Done'].includes(s)
  );
}

export function isValidPriority(p: unknown): p is
  | 'Critical'
  | 'High'
  | 'Medium'
  | 'Low' {
  return (
    typeof p === 'string' &&
    ['Critical', 'High', 'Medium', 'Low'].includes(p)
  );
}

export function isSafeLogoDataUrl(val: unknown): string | null {
  if (typeof val !== 'string' || !val.trim()) return null;
  const trimmed = val.trim();
  if (trimmed.length > 2_500_000) return null;
  if (/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,/i.test(trimmed)) {
    return trimmed;
  }
  return null;
}
