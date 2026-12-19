import { NextRequest, NextResponse } from 'next/server';
import {
  isValidPriority,
  isValidProjectStatus,
  requireAuth,
} from '@/lib/api-auth';
import { appendAuditLog, upsertProject, upsertTask } from '@/lib/db';
import { Project, TaskItem } from '@/lib/types';

export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const raw = body?.project;
    if (!raw || typeof raw.name !== 'string' || !raw.name.trim()) {
      return NextResponse.json(
        { error: 'Nama proyek wajib diisi.' },
        { status: 400 }
      );
    }

    const project: Project = {
      id:
        typeof raw.id === 'string' && raw.id.trim()
          ? raw.id.trim()
          : `prj-${Date.now().toString(36)}`,
      code: String(raw.code || 'LVR-NEW').slice(0, 40),
      name: raw.name.trim().slice(0, 200),
      client: String(raw.client || 'Klien Internal').slice(0, 120),
      category: String(raw.category || 'Sistem ERP').slice(0, 80),
      pic: String(raw.pic || auth.user.name).slice(0, 100),
      status: isValidProjectStatus(raw.status) ? raw.status : 'Perencanaan',
      priority: isValidPriority(raw.priority) ? raw.priority : 'Medium',
      progress: Math.max(0, Math.min(100, Number(raw.progress) || 0)),
      anggaran: Math.max(0, Number(raw.anggaran) || 0),
      realisasi: Math.max(0, Number(raw.realisasi) || 0),
      startDate: String(raw.startDate || ''),
      deadline: String(raw.deadline || ''),
      description: String(raw.description || '').slice(0, 1000),
      milestones: Array.isArray(raw.milestones)
        ? raw.milestones.slice(0, 30).map((m: Record<string, unknown>, i: number) => ({
            id: typeof m.id === 'string' ? m.id : `ms-${Date.now()}-${i}`,
            title: String(m.title || 'Milestone'),
            done: Boolean(m.done),
          }))
        : [],
    };

    upsertProject(project, auth.user);

    const createdTasks: TaskItem[] = [];
    if (Array.isArray(body?.initialTasks)) {
      for (const t of body.initialTasks.slice(0, 15)) {
        if (!t || typeof t.title !== 'string') continue;
        const item: TaskItem = {
          id:
            typeof t.id === 'string' && t.id.trim()
              ? t.id.trim()
              : `tsk-${Date.now().toString(36)}-${createdTasks.length}`,
          projectId: project.id,
          title: t.title.trim().slice(0, 200),
          description: String(t.description || '').slice(0, 800),
          pic: String(t.pic || project.pic).slice(0, 100),
          status: 'To Do',
          priority: isValidPriority(t.priority) ? t.priority : 'Medium',
          dueDate: String(t.dueDate || project.deadline),
          estimatedHours: Math.max(1, Number(t.estimatedHours) || 8),
          loggedHours: Math.max(0, Number(t.loggedHours) || 0),
        };
        upsertTask(item);
        createdTasks.push(item);
      }
    }

    const detail =
      createdTasks.length > 0
        ? `Membuat proyek "${project.name}" (${project.code}) beserta ${createdTasks.length} tugas via AI Prompt Bar.`
        : `Menambahkan proyek ${project.code} — ${project.name}.`;

    const auditEntry = appendAuditLog(auth.user, 'CREATE', 'Proyek', detail);

    return NextResponse.json(
      { project, tasks: createdTasks, auditEntry },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Gagal menyimpan proyek ke SQLite.' },
      { status: 500 }
    );
  }
}
