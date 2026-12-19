import { NextRequest, NextResponse } from 'next/server';
import {
  appendAuditLog,
  createSession,
  getUserWithHashByEmail,
  verifyPin,
} from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const pin = typeof body?.pin === 'string' ? body.pin.trim() : '';

    if (!email || !pin) {
      return NextResponse.json(
        { error: 'Email dan PIN wajib diisi.' },
        { status: 400 }
      );
    }

    const found = getUserWithHashByEmail(email);
    if (!found || !verifyPin(pin, found.pinHash)) {
      return NextResponse.json(
        { error: 'Email atau PIN tidak cocok.' },
        { status: 401 }
      );
    }

    const token = createSession(found.user.id);
    const auditEntry = appendAuditLog(
      found.user,
      'LOGIN',
      'Sistem',
      `Login ke aplikasi sebagai ${found.user.name} (${
        found.user.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'
      }).`
    );

    return NextResponse.json({
      token,
      user: found.user,
      auditEntry,
    });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memproses login.' },
      { status: 500 }
    );
  }
}
