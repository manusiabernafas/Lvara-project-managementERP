import { NextRequest, NextResponse } from 'next/server';
import {
  isValidPriority,
  isValidTaskStatus,
  requireAuth,
} from '@/lib/api-auth';
import { appendAuditLog, getProjectById, upsertTask } from '@/lib/db';
import { TaskItem } from '@/lib/types';

export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const projectId =
      typeof body?.projectId === 'string' ? body.projectId.trim() : '';
    if (!title || !projectId) {
      return NextResponse.json(
        { error: 'Judul tugas dan proyek terkait wajib diisi.' },
        { status: 400 }
      );
    }

    if (!getProjectById(projectId)) {
      return NextResponse.json(
        { error: 'Proyek terkait tidak ditemukan.' },
        { status: 404 }
      );
    }

    const task: TaskItem = {
      id:
        typeof body?.id === 'string' && body.id.trim()
          ? body.id.trim()
          : `tsk-${Date.now().toString(36)}`,
      projectId,
      title: title.slice(0, 200),
      description: String(body?.description || '').slice(0, 800),
      pic: String(body?.pic || auth.user.name).slice(0, 100),
      status: isValidTaskStatus(body?.status) ? body.status : 'To Do',
      priority: isValidPriority(body?.priority) ? body.priority : 'Medium',
      dueDate: String(body?.dueDate || ''),
      estimatedHours: Math.max(1, Number(body?.estimatedHours) || 8),
      loggedHours: Math.max(0, Number(body?.loggedHours) || 0),
      completedWeek:
        body?.status === 'Done'
          ? String(body?.completedWeek || 'Minggu 6')
          : undefined,
    };

    upsertTask(task);
    const auditEntry = appendAuditLog(
      auth.user,
      'CREATE',
      'Task',
      `Menambahkan task "${task.title}".`
    );

    return NextResponse.json({ task, auditEntry }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Gagal menambahkan tugas ke SQLite.' },
      { status: 500 }
    );
  }
}
