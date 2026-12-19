import { NextRequest, NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/api-auth';
import { appendAuditLog, deleteUserById, updateUserAccount } from '@/lib/db';

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const jabatan =
      typeof body?.jabatan === 'string' ? body.jabatan.trim() : 'Admin Proyek';
    const role = body?.role === 'super_admin' ? 'super_admin' : 'admin';
    const pin = typeof body?.pin === 'string' ? body.pin.trim() : undefined;

    if (!name || !email) {
      return NextResponse.json(
        { error: 'Nama dan email wajib diisi.' },
        { status: 400 }
      );
    }

    const updated = updateUserAccount({
      id,
      name: name.slice(0, 100),
      email: email.slice(0, 120),
      role,
      jabatan: jabatan.slice(0, 100),
      pin: pin && pin.length >= 4 ? pin : undefined,
    });

    if (!updated) {
      return NextResponse.json(
        { error: 'Akun pengguna tidak ditemukan.' },
        { status: 404 }
      );
    }

    const auditEntry = appendAuditLog(
      auth.user,
      'UPDATE',
      'User',
      `Memperbarui akun ${updated.name} (${updated.role}).`
    );

    return NextResponse.json({ user: updated, auditEntry });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memperbarui akun pengguna.' },
      { status: 400 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    if (id === auth.user.id) {
      return NextResponse.json(
        { error: 'Tidak dapat menghapus akun yang sedang aktif.' },
        { status: 400 }
      );
    }
    const ok = deleteUserById(id);
    if (!ok) {
      return NextResponse.json(
        { error: 'Akun tidak ditemukan.' },
        { status: 404 }
      );
    }
    const auditEntry = appendAuditLog(
      auth.user,
      'DELETE',
      'User',
      `Menghapus akun ID ${id}.`
    );
    return NextResponse.json({ ok: true, auditEntry });
  } catch {
    return NextResponse.json(
      { error: 'Gagal menghapus akun.' },
      { status: 500 }
    );
  }
}
