'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Edit3,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { formatTanggalID, getTodayISO, uid } from '@/lib/format';
import {
  PriorityLevel,
  Project,
  TaskItem,
  TaskStatus,
  UserAccount,
} from '@/lib/types';

interface KanbanViewProps {
  projects: Project[];
  tasks: TaskItem[];
  users: UserAccount[];
  currentUser: UserAccount;
  onCreateTask: (task: TaskItem) => void;
  onUpdateTask: (task: TaskItem) => void;
  onDeleteTask: (taskId: string) => void;
}

const COLUMNS: { status: TaskStatus; title: string; accent: string }[] = [
  { status: 'To Do', title: 'To Do', accent: 'border-t-slate-500' },
  { status: 'In Progress', title: 'In Progress', accent: 'border-t-[#0E7490]' },
  { status: 'Review', title: 'Review', accent: 'border-t-amber-500' },
  { status: 'Done', title: 'Done', accent: 'border-t-[#10B981]' },
];

const PRIORITY_TEXT: Record<PriorityLevel, string> = {
  Critical: 'text-[#EF4444]',
  High: 'text-amber-700',
  Medium: 'text-[#0E7490]',
  Low: 'text-emerald-700',
};

export function KanbanView({
  projects,
  tasks,
  users,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
}: KanbanViewProps) {
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('Semua');
  const [picFilter, setPicFilter] = useState('Semua');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);

  const [form, setForm] = useState<{
    projectId: string;
    title: string;
    description: string;
    pic: string;
    status: TaskStatus;
    priority: PriorityLevel;
    dueDate: string;
    estimatedHours: number;
    loggedHours: number;
  }>({
    projectId: projects[0]?.id || '',
    title: '',
    description: '',
    pic: users[0]?.name || 'Bima Pratama',
    status: 'To Do',
    priority: 'Medium',
    dueDate: getTodayISO(),
    estimatedHours: 8,
    loggedHours: 0,
  });

  const projectMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects]
  );

  const uniquePics = useMemo(() => {
    const set = new Set<string>(users.map((u) => u.name));
    tasks.forEach((t) => set.add(t.pic));
    return Array.from(set);
  }, [users, tasks]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.pic.toLowerCase().includes(q);
      const matchProject =
        projectFilter === 'Semua' || t.projectId === projectFilter;
      const matchPic = picFilter === 'Semua' || t.pic === picFilter;
      return matchSearch && matchProject && matchPic;
    });
  }, [tasks, search, projectFilter, picFilter]);

  const today = getTodayISO();

  const openCreateModal = (initialStatus: TaskStatus = 'To Do') => {
    setEditingTask(null);
    setForm({
      projectId: projects[0]?.id || '',
      title: '',
      description: '',
      pic: users[0]?.name || 'Bima Pratama',
      status: initialStatus,
      priority: 'High',
      dueDate: getTodayISO(),
      estimatedHours: 8,
      loggedHours: 0,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (task: TaskItem) => {
    setEditingTask(task);
    setForm({
      projectId: task.projectId,
      title: task.title,
      description: task.description,
      pic: task.pic,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate,
      estimatedHours: task.estimatedHours,
      loggedHours: task.loggedHours,
    });
    setIsModalOpen(true);
  };

  const moveTaskStatus = (task: TaskItem, nextStatus: TaskStatus) => {
    if (task.status === nextStatus) return;
    onUpdateTask({
      ...task,
      status: nextStatus,
      completedWeek:
        nextStatus === 'Done'
          ? task.completedWeek || 'Minggu 6'
          : undefined,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    if (editingTask) {
      onUpdateTask({
        ...editingTask,
        ...form,
        completedWeek:
          form.status === 'Done'
            ? editingTask.completedWeek || 'Minggu 6'
            : undefined,
      });
    } else {
      onCreateTask({
        id: uid('tsk'),
        ...form,
        completedWeek: form.status === 'Done' ? 'Minggu 6' : undefined,
      });
    }
    setIsModalOpen(false);
  };

  const handleDropOnColumn = (targetStatus: TaskStatus) => {
    if (!draggedTaskId) return;
    const task = tasks.find((t) => t.id === draggedTaskId);
    setDraggedTaskId(null);
    if (task) moveTaskStatus(task, targetStatus);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#083344]/15">
        <div>
          <h1 className="font-pixel text-2xl sm:text-3xl font-bold text-[#083344]">
            Papan Tugas Kanban
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            Seret kartu atau gunakan tombol panah untuk memperbarui status
            pekerjaan tim secara real-time.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreateModal('To Do')}
          className="px-4 py-2 text-xs font-semibold bg-[#0E7490] hover:bg-[#083344] text-white rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Tugas</span>
        </button>
      </div>

      {/* Filters */}
      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[220px] max-w-xs">
          <Search className="w-4 h-4 text-[#475569] absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul tugas atau PIC..."
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-[#083344]/20 rounded-lg text-[#083344] focus:outline-none focus:border-[#0E7490]"
          />
        </div>

        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          aria-label="Filter proyek"
          className="px-3 py-2 text-xs sm:text-sm bg-white border border-[#083344]/20 rounded-lg text-[#083344] max-w-[260px]"
        >
          <option value="Semua">Semua Proyek</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.code} — {p.name}
            </option>
          ))}
        </select>

        <select
          value={picFilter}
          onChange={(e) => setPicFilter(e.target.value)}
          aria-label="Filter PIC"
          className="px-3 py-2 text-xs sm:text-sm bg-white border border-[#083344]/20 rounded-lg text-[#083344]"
        >
          <option value="Semua">Semua Anggota Tim</option>
          {uniquePics.map((pic) => (
            <option key={pic} value={pic}>
              {pic}
            </option>
          ))}
        </select>
      </div>

      {/* 4 Columns Kanban */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {COLUMNS.map((col, colIdx) => {
          const colTasks = filteredTasks.filter((t) => t.status === col.status);
          return (
            <div
              key={col.status}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDropOnColumn(col.status)}
              className={`bg-[#ECFEFF]/60 border border-[#083344]/20 border-t-4 ${col.accent} rounded-2xl p-3.5 min-h-[420px]`}
            >
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#083344]/10">
                <div className="flex items-center gap-2">
                  <h2 className="font-pixel text-base font-bold text-[#083344]">
                    {col.title}
                  </h2>
                  <span className="text-xs font-bold text-[#0E7490] tabular-nums">
                    ({colTasks.length})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openCreateModal(col.status)}
                  className="p-1 rounded-md text-[#0E7490] hover:bg-white cursor-pointer"
                  title={`Tambah tugas ke ${col.title}`}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                {colTasks.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#475569] border border-dashed border-[#083344]/20 rounded-xl bg-white/50">
                    Tidak ada tugas di kolom {col.title}
                  </div>
                ) : (
                  colTasks.map((task) => {
                    const prj = projectMap.get(task.projectId);
                    const isOverdue =
                      task.status !== 'Done' && task.dueDate < today;

                    return (
                      <article
                        key={task.id}
                        draggable
                        onDragStart={() => setDraggedTaskId(task.id)}
                        className="bg-white border border-[#083344]/20 rounded-xl p-3.5 hover:border-[#0E7490] transition-colors cursor-grab active:cursor-grabbing"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-mono font-semibold text-[#0E7490] truncate">
                            {prj ? prj.code : 'UMUM'}
                          </span>
                          <span
                            className={`font-semibold ${PRIORITY_TEXT[task.priority]}`}
                          >
                            {task.priority}
                          </span>
                        </div>

                        <h3 className="mt-1.5 text-sm font-semibold text-[#083344] leading-snug">
                          {task.title}
                        </h3>

                        {task.description && (
                          <p className="mt-1 text-xs text-[#475569] line-clamp-2">
                            {task.description}
                          </p>
                        )}

                        <div className="mt-3 pt-2.5 border-t border-[#083344]/10 flex items-center justify-between text-[11px] text-[#475569] tabular-nums">
                          <span className="font-medium text-[#083344] truncate max-w-[110px]">
                            {task.pic}
                          </span>
                          <span
                            className={`flex items-center gap-1 ${
                              isOverdue
                                ? 'text-[#EF4444] font-bold'
                                : 'text-[#475569]'
                            }`}
                          >
                            <Clock className="w-3 h-3" />
                            {formatTanggalID(task.dueDate)}
                            {isOverdue ? ' · Overdue' : ''}
                          </span>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between gap-1">
                          <span className="text-[11px] text-[#475569] tabular-nums">
                            {task.loggedHours}/{task.estimatedHours} jam
                          </span>

                          <div className="flex items-center gap-1">
                            {colIdx > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  moveTaskStatus(
                                    task,
                                    COLUMNS[colIdx - 1].status
                                  )
                                }
                                className="p-1 rounded border border-[#083344]/15 text-[#083344] hover:bg-[#ECFEFF] cursor-pointer"
                                title={`Pindah ke ${COLUMNS[colIdx - 1].title}`}
                                aria-label="Pindah ke kolom sebelumnya"
                              >
                                <ArrowLeft className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {colIdx < COLUMNS.length - 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  moveTaskStatus(
                                    task,
                                    COLUMNS[colIdx + 1].status
                                  )
                                }
                                className="p-1 rounded border border-[#0E7490]/30 bg-[#ECFEFF] text-[#0E7490] hover:bg-[#0E7490] hover:text-white cursor-pointer"
                                title={`Pindah ke ${COLUMNS[colIdx + 1].title}`}
                                aria-label="Pindah ke kolom berikutnya"
                              >
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openEditModal(task)}
                              className="p-1 rounded text-[#475569] hover:text-[#083344] hover:bg-[#ECFEFF] cursor-pointer"
                              title="Edit Tugas"
                              aria-label={`Edit ${task.title}`}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteTask(task.id)}
                              className="p-1 rounded text-[#475569] hover:text-[#EF4444] hover:bg-red-50 cursor-pointer"
                              title="Hapus Tugas"
                              aria-label={`Hapus ${task.title}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Task Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#083344]/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-white border-2 border-[#083344] rounded-2xl p-6 pixel-shadow">
            <div className="flex items-center justify-between pb-3 border-b border-[#083344]/15">
              <h2 className="font-pixel text-xl font-bold text-[#083344]">
                {editingTask ? 'Edit Tugas Kanban' : 'Tambah Tugas Kanban'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-[#475569] hover:bg-[#ECFEFF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-[#083344] mb-1">
                  Proyek Terkait
                </label>
                <select
                  value={form.projectId}
                  onChange={(e) =>
                    setForm({ ...form, projectId: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg bg-white text-xs sm:text-sm"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} — {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#083344] mb-1">
                  Judul Tugas
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Misal: Integrasi API Invoice PDF"
                  className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#083344] mb-1">
                    PIC / Pelaksana
                  </label>
                  <input
                    type="text"
                    required
                    value={form.pic}
                    onChange={(e) => setForm({ ...form, pic: e.target.value })}
                    className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#083344] mb-1">
                    Batas Waktu (Due Date)
                  </label>
                  <input
                    type="date"
                    required
                    value={form.dueDate}
                    onChange={(e) =>
                      setForm({ ...form, dueDate: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-[#083344] mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as TaskStatus })
                    }
                    className="w-full px-2.5 py-2 border border-[#083344]/25 rounded-lg bg-white text-xs"
                  >
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Review">Review</option>
                    <option value="Done">Done</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#083344] mb-1">
                    Prioritas
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        priority: e.target.value as PriorityLevel,
                      })
                    }
                    className="w-full px-2.5 py-2 border border-[#083344]/25 rounded-lg bg-white text-xs"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#083344] mb-1">
                    Estimasi (Jam)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.estimatedHours}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        estimatedHours: Number(e.target.value) || 1,
                      })
                    }
                    className="w-full px-2.5 py-2 border border-[#083344]/25 rounded-lg text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#083344] mb-1">
                    Jam Tercatat
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.loggedHours}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        loggedHours: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-2.5 py-2 border border-[#083344]/25 rounded-lg text-xs tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#083344] mb-1">
                  Catatan / Deskripsi
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-[#083344]/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#475569] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-[#0E7490] hover:bg-[#083344] text-white rounded-lg cursor-pointer"
                >
                  {editingTask ? 'Simpan Perubahan' : 'Buat Tugas'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
