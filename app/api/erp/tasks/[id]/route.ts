import { NextRequest, NextResponse } from 'next/server';
import {
  isValidPriority,
  isValidTaskStatus,
  requireAuth,
} from '@/lib/api-auth';
import { appendAuditLog, deleteTaskById, upsertTask } from '@/lib/db';
import { TaskItem } from '@/lib/types';

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireAuth(req);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const projectId =
      typeof body?.projectId === 'string' ? body.projectId.trim() : '';
    if (!title || !projectId) {
      return NextResponse.json(
        { error: 'Data tugas tidak lengkap.' },
        { status: 400 }
      );
    }

    const status = isValidTaskStatus(body?.status) ? body.status : 'To Do';
    const task: TaskItem = {
      id,
      projectId,
      title: title.slice(0, 200),
      description: String(body?.description || '').slice(0, 800),
      pic: String(body?.pic || auth.user.name).slice(0, 100),
      status,
      priority: isValidPriority(body?.priority) ? body.priority : 'Medium',
      dueDate: String(body?.dueDate || ''),
      estimatedHours: Math.max(1, Number(body?.estimatedHours) || 8),
      loggedHours: Math.max(0, Number(body?.loggedHours) || 0),
      completedWeek:
        status === 'Done'
          ? String(body?.completedWeek || 'Minggu 6')
          : undefined,
    };

    upsertTask(task);
    const auditEntry = appendAuditLog(
      auth.user,
      'UPDATE',
      'Task',
      `Memperbarui task "${task.title}" (status: ${task.status}).`
    );

    return NextResponse.json({ task, auditEntry });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memperbarui tugas.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireAuth(req);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const ok = deleteTaskById(id);
    if (!ok) {
      return NextResponse.json(
        { error: 'Tugas tidak ditemukan.' },
        { status: 404 }
      );
    }
    const auditEntry = appendAuditLog(
      auth.user,
      'DELETE',
      'Task',
      `Menghapus task ID ${id}.`
    );
    return NextResponse.json({ ok: true, auditEntry });
  } catch {
    return NextResponse.json(
      { error: 'Gagal menghapus tugas.' },
      { status: 500 }
    );
  }
}
