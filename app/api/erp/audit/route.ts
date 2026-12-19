import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { appendAuditLog } from '@/lib/db';

export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const detail = typeof body?.detail === 'string' ? body.detail.trim() : '';
    if (!detail) {
      return NextResponse.json({ error: 'Detail wajib diisi.' }, { status: 400 });
    }
    const auditEntry = appendAuditLog(
      auth.user,
      'EXPORT',
      'Sistem',
      detail.slice(0, 300)
    );
    return NextResponse.json({ auditEntry }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Gagal mencatat audit log.' },
      { status: 500 }
    );
  }
}
