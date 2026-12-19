import { NextRequest, NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/api-auth';
import { appendAuditLog, createUserAccount } from '@/lib/db';

export async function POST(req: NextRequest) {
  const auth = requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const jabatan =
      typeof body?.jabatan === 'string' ? body.jabatan.trim() : 'Admin Proyek';
    const role = body?.role === 'super_admin' ? 'super_admin' : 'admin';
    const pin = typeof body?.pin === 'string' ? body.pin.trim() : '';

    if (!name || !email || pin.length < 4) {
      return NextResponse.json(
        { error: 'Nama, email, dan PIN minimal 4 digit wajib diisi.' },
        { status: 400 }
      );
    }

    const user = createUserAccount({
      id:
        typeof body?.id === 'string' && body.id.trim()
          ? body.id.trim()
          : `usr-${Date.now().toString(36)}`,
      name: name.slice(0, 100),
      email: email.slice(0, 120),
      role,
      pin,
      jabatan: jabatan.slice(0, 100),
    });

    const auditEntry = appendAuditLog(
      auth.user,
      'CREATE',
      'User',
      `Menambahkan akun ${user.name} (${user.role}).`
    );

    return NextResponse.json({ user, auditEntry }, { status: 201 });
  } catch (err) {
    const msg =
      err instanceof Error && err.message.includes('UNIQUE')
        ? 'Email akun sudah terdaftar.'
        : 'Gagal membuat akun pengguna.';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
