import { NextRequest, NextResponse } from 'next/server';
import {
  appendAuditLog,
  createSession,
  getUserWithHashByEmail,
} from '@/lib/db';

export async function POST(req: NextRequest) {
  if (process.env.DEMO_MODE === 'false') {
    return NextResponse.json(
      { error: 'Mode beralih peran cepat dinonaktifkan pada server ini.' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const role = body?.role;
    if (role !== 'admin' && role !== 'super_admin') {
      return NextResponse.json({ error: 'Role tidak valid.' }, { status: 400 });
    }

    const demoEmail =
      role === 'super_admin'
        ? 'superadmin@lvaraerpprojectm.id'
        : 'admin@lvaraerpprojectm.id';

    const found = getUserWithHashByEmail(demoEmail);
    if (!found) {
      return NextResponse.json(
        { error: 'Akun demo tidak ditemukan di database.' },
        { status: 404 }
      );
    }

    const token = createSession(found.user.id);
    const silent = Boolean(body?.silent);
    const auditEntry = silent
      ? null
      : appendAuditLog(
          found.user,
          'LOGIN',
          'Sistem',
          `Beralih peran cepat ke ${found.user.name} (${
            role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'
          }).`
        );

    return NextResponse.json({
      token,
      user: found.user,
      auditEntry,
    });
  } catch {
    return NextResponse.json(
      { error: 'Gagal membuat sesi demo.' },
      { status: 500 }
    );
  }
}
