import { NextRequest, NextResponse } from 'next/server';
import {
  isValidPriority,
  isValidProjectStatus,
  requireAuth,
  requireSuperAdmin,
} from '@/lib/api-auth';
import {
  appendAuditLog,
  deleteProjectById,
  getProjectById,
  upsertProject,
} from '@/lib/db';
import { Project } from '@/lib/types';

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireAuth(req);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const existing = getProjectById(id);
    if (!existing) {
      return NextResponse.json(
        { error: 'Proyek tidak ditemukan.' },
        { status: 404 }
      );
    }

    const body = await req.json();
    const isSuper = auth.user.role === 'super_admin';

    const updated: Project = {
      id: existing.id,
      code: String(body?.code ?? existing.code).slice(0, 40),
      name: String(body?.name ?? existing.name).trim().slice(0, 200),
      client: String(body?.client ?? existing.client).slice(0, 120),
      category: String(body?.category ?? existing.category).slice(0, 80),
      pic: String(body?.pic ?? existing.pic).slice(0, 100),
      status: isValidProjectStatus(body?.status) ? body.status : existing.status,
      priority: isValidPriority(body?.priority)
        ? body.priority
        : existing.priority,
      progress: Math.max(
        0,
        Math.min(100, Number(body?.progress ?? existing.progress) || 0)
      ),
      // Only Super Admin can alter project budget/realization
      anggaran: isSuper
        ? Math.max(0, Number(body?.anggaran ?? existing.anggaran) || 0)
        : existing.anggaran,
      realisasi: isSuper
        ? Math.max(0, Number(body?.realisasi ?? existing.realisasi) || 0)
        : existing.realisasi,
      startDate: String(body?.startDate ?? existing.startDate),
      deadline: String(body?.deadline ?? existing.deadline),
      description: String(body?.description ?? existing.description).slice(0, 1000),
      milestones: Array.isArray(body?.milestones)
        ? body.milestones.slice(0, 30).map((m: Record<string, unknown>, i: number) => ({
            id: typeof m.id === 'string' ? m.id : `ms-${Date.now()}-${i}`,
            title: String(m.title || 'Milestone'),
            done: Boolean(m.done),
          }))
        : existing.milestones,
    };

    upsertProject(updated, auth.user);
    const auditEntry = appendAuditLog(
      auth.user,
      'UPDATE',
      'Proyek',
      `Memperbarui data proyek ${updated.code} (${updated.status}, progres ${updated.progress}%).`
    );

    return NextResponse.json({ project: updated, auditEntry });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memperbarui proyek.' },
      { status: 500 }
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
    const existing = getProjectById(id);
    if (!existing) {
      return NextResponse.json(
        { error: 'Proyek tidak ditemukan.' },
        { status: 404 }
      );
    }

    deleteProjectById(id);
    const auditEntry = appendAuditLog(
      auth.user,
      'DELETE',
      'Proyek',
      `Menghapus permanen proyek ${existing.code} — ${existing.name}.`
    );

    return NextResponse.json({ ok: true, auditEntry });
  } catch {
    return NextResponse.json(
      { error: 'Gagal menghapus proyek.' },
      { status: 500 }
    );
  }
}
