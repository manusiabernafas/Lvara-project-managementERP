import { NextRequest, NextResponse } from 'next/server';
import { isSafeLogoDataUrl, requireSuperAdmin } from '@/lib/api-auth';
import { appendAuditLog, saveKopConfig } from '@/lib/db';
import { KopSuratConfig } from '@/lib/types';

export async function PUT(req: NextRequest) {
  const auth = requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const namaPerusahaan =
      typeof body?.namaPerusahaan === 'string' ? body.namaPerusahaan.trim() : '';
    if (!namaPerusahaan) {
      return NextResponse.json(
        { error: 'Nama perusahaan wajib diisi.' },
        { status: 400 }
      );
    }

    const kop: KopSuratConfig = {
      logoBase64: isSafeLogoDataUrl(body?.logoBase64),
      namaPerusahaan: namaPerusahaan.slice(0, 160),
      bidangUsaha: String(body?.bidangUsaha || '').slice(0, 200),
      alamat: String(body?.alamat || '').slice(0, 300),
      telepon: String(body?.telepon || '').slice(0, 80),
      email: String(body?.email || '').slice(0, 120),
      website: String(body?.website || '').slice(0, 160),
      npwp: String(body?.npwp || '').slice(0, 60),
      kotaTerbit: String(body?.kotaTerbit || 'Jakarta').slice(0, 80),
      tampilkanTanggalOtomatis: Boolean(body?.tampilkanTanggalOtomatis),
      jabatanPenanggungJawab: String(body?.jabatanPenanggungJawab || '').slice(
        0,
        120
      ),
      namaPenanggungJawab: String(body?.namaPenanggungJawab || '').slice(0, 120),
    };

    saveKopConfig(kop);
    const auditEntry = appendAuditLog(
      auth.user,
      'UPDATE',
      'Kop Laporan',
      `Memperbarui Kop & Logo untuk ${kop.namaPerusahaan}.`
    );

    return NextResponse.json({ kop, auditEntry });
  } catch {
    return NextResponse.json(
      { error: 'Gagal menyimpan konfigurasi Kop & Logo.' },
      { status: 500 }
    );
  }
}
