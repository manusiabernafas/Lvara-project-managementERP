import { NextRequest, NextResponse } from 'next/server';
import { requireSuperAdmin } from '@/lib/api-auth';
import { getFullErpState, resetAllDemoData } from '@/lib/db';

export async function POST(req: NextRequest) {
  const auth = requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    const { token, user } = resetAllDemoData(auth.user);
    const state = getFullErpState();
    return NextResponse.json({
      ...state,
      token,
      user,
    });
  } catch {
    return NextResponse.json(
      { error: 'Gagal mereset database SQLite.' },
      { status: 500 }
    );
  }
}
