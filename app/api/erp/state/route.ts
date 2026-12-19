import { NextResponse } from 'next/server';
import { getFullErpState } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const state = getFullErpState();
    return NextResponse.json(state);
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : 'Gagal membaca database SQLite.';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
