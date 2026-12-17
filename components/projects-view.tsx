'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Edit3,
  Eye,
  FileSpreadsheet,
  FileText,
  LayoutGrid,
  List,
  Lock,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  formatRupiah,
  formatRupiahCompact,
  formatTanggalID,
  getTodayISO,
  uid,
} from '@/lib/format';
import {
  PriorityLevel,
  Project,
  ProjectMilestone,
  ProjectStatus,
  TaskItem,
  UserAccount,
} from '@/lib/types';

interface ProjectsViewProps {
  projects: Project[];
  tasks: TaskItem[];
  users: UserAccount[];
  currentUser: UserAccount;
  onCreateProject: (project: Project) => void;
  onUpdateProject: (project: Project) => void;
  onDeleteProject: (projectId: string) => void;
  onExportExcel: () => void;
  onExportPDF: () => void;
}

const STATUS_STYLE: Record<ProjectStatus, string> = {
  Perencanaan: 'text-[#475569]',
  Berjalan: 'text-[#0E7490]',
  Review: 'text-amber-700',
  Selesai: 'text-emerald-700',
  Tertunda: 'text-[#EF4444]',
};

const PRIORITY_COLOR: Record<PriorityLevel, string> = {
  Critical: 'text-[#EF4444]',
  High: 'text-amber-700',
  Medium: 'text-[#0E7490]',
  Low: 'text-emerald-700',
};

export function ProjectsView({
  projects,
  tasks,
  users,
  currentUser,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
  onExportExcel,
  onExportPDF,
}: ProjectsViewProps) {
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('Semua');
  const [priorityFilter, setPriorityFilter] = useState<string>('Semua');

  const [detailProject, setDetailProject] = useState<Project | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formState, setFormState] = useState<{
    code: string;
    name: string;
    client: string;
    category: string;
    pic: string;
    status: ProjectStatus;
    priority: PriorityLevel;
    progress: number;
    anggaran: number;
    realisasi: number;
    startDate: string;
    deadline: string;
    description: string;
    milestones: ProjectMilestone[];
  }>({
    code: '',
    name: '',
    client: '',
    category: 'Aplikasi Web',
    pic: users[0]?.name || 'Bima Pratama',
    status: 'Perencanaan',
    priority: 'Medium',
    progress: 0,
    anggaran: 50000000,
    realisasi: 0,
    startDate: getTodayISO(),
    deadline: getTodayISO(),
    description: '',
    milestones: [],
  });

  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.client.toLowerCase().includes(q) ||
        p.pic.toLowerCase().includes(q);
      const matchStatus =
        statusFilter === 'Semua' || p.status === statusFilter;
      const matchPriority =
        priorityFilter === 'Semua' || p.priority === priorityFilter;
      return matchSearch && matchStatus && matchPriority;
    });
  }, [projects, search, statusFilter, priorityFilter]);

  const openCreateModal = () => {
    const nextIdx = projects.length + 1;
    setEditingProject(null);
    setFormState({
      code: `LVR-2026-${String(nextIdx).padStart(2, '0')}`,
      name: '',
      client: '',
      category: 'Sistem ERP',
      pic: users[0]?.name || 'Bima Pratama',
      status: 'Perencanaan',
      priority: 'High',
      progress: 0,
      anggaran: 50000000,
      realisasi: 0,
      startDate: getTodayISO(),
      deadline: getTodayISO(),
      description: '',
      milestones: [
        { id: uid('ms'), title: 'Kickoff & Analisis Kebutuhan', done: false },
      ],
    });
    setIsModalOpen(true);
  };

  const openEditModal = (project: Project) => {
    setEditingProject(project);
    setFormState({
      code: project.code,
      name: project.name,
      client: project.client,
      category: project.category,
      pic: project.pic,
      status: project.status,
      priority: project.priority,
      progress: project.progress,
      anggaran: project.anggaran,
      realisasi: project.realisasi,
      startDate: project.startDate,
      deadline: project.deadline,
      description: project.description,
      milestones: project.milestones,
    });
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim()) return;

    if (editingProject) {
      const budgetLocked = currentUser.role !== 'super_admin';
      const updated: Project = {
        ...editingProject,
        ...formState,
        anggaran: budgetLocked ? editingProject.anggaran : formState.anggaran,
        realisasi: budgetLocked
          ? editingProject.realisasi
          : formState.realisasi,
      };
      onUpdateProject(updated);
      if (detailProject?.id === updated.id) setDetailProject(updated);
    } else {
      const created: Project = {
        id: uid('prj'),
        ...formState,
      };
      onCreateProject(created);
    }
    setIsModalOpen(false);
  };

  const handleToggleMilestone = (project: Project, milestoneId: string) => {
    const nextMilestones = project.milestones.map((m) =>
      m.id === milestoneId ? { ...m, done: !m.done } : m
    );
    const updated: Project = { ...project, milestones: nextMilestones };
    onUpdateProject(updated);
    if (detailProject?.id === project.id) setDetailProject(updated);
  };

  const isSuperAdmin = currentUser.role === 'super_admin';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#083344]/15">
        <div>
          <h1 className="font-pixel text-2xl sm:text-3xl font-bold text-[#083344]">
            Manajemen Proyek ERP
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            Kelola portofolio proyek, progres milestone, dan pengendalian anggaran
            perusahaan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportExcel}
            className="px-3.5 py-2 text-xs font-semibold bg-white hover:bg-[#ECFEFF] text-[#083344] border border-[#083344]/25 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#10B981]" />
            <span>Export Excel (.xlsx)</span>
          </button>
          <button
            type="button"
            onClick={onExportPDF}
            className="px-3.5 py-2 text-xs font-semibold bg-white hover:bg-[#ECFEFF] text-[#083344] border border-[#083344]/25 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <FileText className="w-4 h-4 text-[#0E7490]" />
            <span>Export PDF (.pdf)</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2 text-xs font-semibold bg-[#0E7490] hover:bg-[#083344] text-white rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Proyek</span>
          </button>
        </div>
      </div>

      {/* Filters & View Mode */}
      <div className="mt-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-[#475569] absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode, nama proyek, klien, PIC..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-[#083344]/20 rounded-lg text-[#083344] focus:outline-none focus:border-[#0E7490]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter status proyek"
            className="px-3 py-2 text-xs sm:text-sm bg-white border border-[#083344]/20 rounded-lg text-[#083344]"
          >
            <option value="Semua">Semua Status</option>
            <option value="Perencanaan">Perencanaan</option>
            <option value="Berjalan">Berjalan</option>
            <option value="Review">Review</option>
            <option value="Selesai">Selesai</option>
            <option value="Tertunda">Tertunda</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter prioritas proyek"
            className="px-3 py-2 text-xs sm:text-sm bg-white border border-[#083344]/20 rounded-lg text-[#083344]"
          >
            <option value="Semua">Semua Prioritas</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#ECFEFF] border border-[#0E7490]/25 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
              viewMode === 'table'
                ? 'bg-[#0E7490] text-white'
                : 'text-[#083344] hover:bg-white/70'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Tabel</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-[#0E7490] text-white'
                : 'text-[#083344] hover:bg-white/70'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Grid</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filteredProjects.length === 0 ? (
        <div className="mt-8 bg-white border border-[#083344]/15 rounded-2xl p-10 text-center">
          <p className="font-pixel text-lg font-bold text-[#083344]">
            Tidak ada proyek yang sesuai filter
          </p>
          <p className="text-sm text-[#475569] mt-1">
            Ubah kata kunci pencarian atau tambahkan proyek baru ke ruang kerja ERP.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-4 px-4 py-2 text-xs font-semibold bg-[#0E7490] text-white rounded-lg hover:bg-[#083344] cursor-pointer"
          >
            Tambah Proyek Pertama
          </button>
        </div>
      ) : viewMode === 'table' ? (
        /* Table View */
        <div className="mt-5 bg-white border border-[#083344]/20 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0E7490] text-white text-xs font-semibold">
                  <th className="py-3 px-4 whitespace-nowrap">Kode & Proyek</th>
                  <th className="py-3 px-4 whitespace-nowrap">Klien / PIC</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status & Prioritas</th>
                  <th className="py-3 px-4 whitespace-nowrap">Progres</th>
                  <th className="py-3 px-4 whitespace-nowrap text-right">
                    Anggaran & Realisasi
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap">Deadline</th>
                  <th className="py-3 px-4 whitespace-nowrap text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#083344]/10 text-xs sm:text-sm">
                {filteredProjects.map((p) => {
                  const pctBudget =
                    p.anggaran > 0
                      ? Math.round((p.realisasi / p.anggaran) * 100)
                      : 0;
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-[#ECFEFF]/60 transition-colors"
                    >
                      <td className="py-3 px-4 align-top">
                        <div className="font-mono text-[11px] font-semibold text-[#0E7490] tabular-nums">
                          {p.code} · {p.category}
                        </div>
                        <div className="font-semibold text-[#083344] mt-0.5">
                          {p.name}
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top">
                        <div className="text-[#083344] font-medium">
                          {p.client}
                        </div>
                        <div className="text-xs text-[#475569]">
                          PIC: {p.pic}
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top whitespace-nowrap">
                        <div className={`font-semibold ${STATUS_STYLE[p.status]}`}>
                          {p.status}
                        </div>
                        <div
                          className={`text-xs font-medium ${PRIORITY_COLOR[p.priority]}`}
                        >
                          Prioritas {p.priority}
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top min-w-[130px]">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#083344] tabular-nums">
                          <span>{p.progress}%</span>
                          <span className="text-[11px] text-[#475569]">
                            {p.milestones.filter((m) => m.done).length}/
                            {p.milestones.length} MS
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full bg-[#ECFEFF] border border-[#083344]/15 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${
                              p.status === 'Selesai'
                                ? 'bg-[#10B981]'
                                : 'bg-[#0E7490]'
                            }`}
                            style={{ width: `${Math.min(100, p.progress)}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top text-right tabular-nums whitespace-nowrap">
                        <div className="font-semibold text-[#083344]">
                          {formatRupiah(p.anggaran)}
                        </div>
                        <div className="text-xs text-[#475569]">
                          Real: {formatRupiahCompact(p.realisasi)} ({pctBudget}%)
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top whitespace-nowrap tabular-nums text-xs text-[#083344]">
                        <div>{formatTanggalID(p.deadline)}</div>
                        <div className="text-[#475569]">
                          Mulai {formatTanggalID(p.startDate)}
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setDetailProject(p)}
                            className="p-1.5 rounded-lg text-[#0E7490] hover:bg-[#ECFEFF] cursor-pointer"
                            title="Lihat Detail Proyek"
                            aria-label={`Detail ${p.name}`}
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="p-1.5 rounded-lg text-[#083344] hover:bg-[#ECFEFF] cursor-pointer"
                            title="Edit Proyek"
                            aria-label={`Edit ${p.name}`}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {isSuperAdmin ? (
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteProject(p.id);
                                if (detailProject?.id === p.id) {
                                  setDetailProject(null);
                                }
                              }}
                              className="p-1.5 rounded-lg text-[#EF4444] hover:bg-red-50 cursor-pointer"
                              title="Hapus Proyek (Super Admin)"
                              aria-label={`Hapus ${p.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          ) : (
                            <span
                              className="p-1.5 text-[#475569]/50 cursor-not-allowed"
                              title="Hapus permanen hanya untuk Super Admin"
                            >
                              <Lock className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Grid View */
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProjects.map((p) => (
            <div
              key={p.id}
              className="bg-white border border-[#083344]/20 rounded-2xl p-5 flex flex-col justify-between hover:border-[#0E7490] transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#475569]">
                  <span className="font-mono font-semibold text-[#0E7490] tabular-nums">
                    {p.code}
                  </span>
                  <span>
                    {p.category} · {p.priority}
                  </span>
                </div>
                <h2 className="mt-1.5 font-semibold text-base text-[#083344]">
                  {p.name}
                </h2>
                <p className="text-xs text-[#475569] mt-0.5">
                  {p.client} · PIC: {p.pic}
                </p>
                <p className="text-xs text-[#475569] mt-2 line-clamp-2">
                  {p.description}
                </p>

                <div className="mt-4">
                  <div className="flex justify-between text-xs font-semibold text-[#083344] tabular-nums">
                    <span className={STATUS_STYLE[p.status]}>{p.status}</span>
                    <span>{p.progress}%</span>
                  </div>
                  <div className="mt-1 h-2 bg-[#ECFEFF] border border-[#083344]/15 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        p.status === 'Selesai' ? 'bg-[#10B981]' : 'bg-[#0E7490]'
                      }`}
                      style={{ width: `${Math.min(100, p.progress)}%` }}
                    />
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-[#083344]/10 flex items-center justify-between text-xs tabular-nums">
                  <div>
                    <span className="text-[#475569]">Anggaran: </span>
                    <span className="font-semibold text-[#083344]">
                      {formatRupiahCompact(p.anggaran)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#475569]">Deadline: </span>
                    <span className="font-semibold text-[#083344]">
                      {formatTanggalID(p.deadline)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#083344]/10 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setDetailProject(p)}
                  className="text-xs font-semibold text-[#0E7490] hover:text-[#083344] cursor-pointer"
                >
                  Detail & Milestone →
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(p)}
                    className="p-1.5 rounded-lg text-[#083344] hover:bg-[#ECFEFF] cursor-pointer"
                    aria-label={`Edit ${p.name}`}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={() => onDeleteProject(p.id)}
                      className="p-1.5 rounded-lg text-[#EF4444] hover:bg-red-50 cursor-pointer"
                      aria-label={`Hapus ${p.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {detailProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#083344]/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border-2 border-[#083344] rounded-2xl p-6 pixel-shadow">
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#083344]/15">
              <div>
                <div className="text-xs font-mono font-semibold text-[#0E7490]">
                  {detailProject.code} · {detailProject.category} ·{' '}
                  {detailProject.status}
                </div>
                <h2 className="font-pixel text-xl font-bold text-[#083344] mt-0.5">
                  {detailProject.name}
                </h2>
                <p className="text-xs text-[#475569]">
                  Klien: {detailProject.client} · PIC: {detailProject.pic}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailProject(null)}
                className="p-1.5 rounded-lg text-[#475569] hover:bg-[#ECFEFF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="mt-4 text-sm text-[#083344] leading-relaxed">
              {detailProject.description || 'Belum ada catatan deskripsi.'}
            </p>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F5FBFD] border border-[#083344]/15 rounded-xl p-3.5 text-xs tabular-nums">
              <div>
                <span className="text-[#475569]">Anggaran</span>
                <p className="font-bold text-[#083344] mt-0.5">
                  {formatRupiah(detailProject.anggaran)}
                </p>
              </div>
              <div>
                <span className="text-[#475569]">Realisasi</span>
                <p className="font-bold text-[#0E7490] mt-0.5">
                  {formatRupiah(detailProject.realisasi)}
                </p>
              </div>
              <div>
                <span className="text-[#475569]">Progres</span>
                <p className="font-bold text-[#083344] mt-0.5">
                  {detailProject.progress}%
                </p>
              </div>
              <div>
                <span className="text-[#475569]">Deadline</span>
                <p className="font-bold text-[#083344] mt-0.5">
                  {formatTanggalID(detailProject.deadline)}
                </p>
              </div>
            </div>

            {/* Milestones Checklist */}
            <div className="mt-5">
              <h3 className="text-xs font-bold text-[#083344] uppercase tracking-wide mb-2">
                Milestone Proyek (Klik untuk ubah status)
              </h3>
              <div className="space-y-1.5">
                {detailProject.milestones.length === 0 ? (
                  <p className="text-xs text-[#475569]">Belum ada milestone.</p>
                ) : (
                  detailProject.milestones.map((ms) => (
                    <button
                      key={ms.id}
                      type="button"
                      onClick={() =>
                        handleToggleMilestone(detailProject, ms.id)
                      }
                      className="w-full flex items-center gap-2.5 text-left px-3 py-2 rounded-lg bg-[#ECFEFF]/50 hover:bg-[#ECFEFF] border border-[#083344]/10 text-xs sm:text-sm cursor-pointer"
                    >
                      {ms.done ? (
                        <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-[#0E7490] shrink-0" />
                      )}
                      <span
                        className={
                          ms.done
                            ? 'line-through text-[#475569]'
                            : 'text-[#083344] font-medium'
                        }
                      >
                        {ms.title}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Linked Kanban Tasks */}
            <div className="mt-5">
              <h3 className="text-xs font-bold text-[#083344] uppercase tracking-wide mb-2">
                Tugas Terkait di Kanban (
                {tasks.filter((t) => t.projectId === detailProject.id).length})
              </h3>
              <div className="space-y-1.5">
                {tasks
                  .filter((t) => t.projectId === detailProject.id)
                  .map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 bg-white border border-[#083344]/10 rounded-lg text-xs"
                    >
                      <span className="font-medium text-[#083344]">
                        {t.title}
                      </span>
                      <span className="text-[#0E7490] font-semibold whitespace-nowrap">
                        {t.status} · {t.pic}
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const p = detailProject;
                  setDetailProject(null);
                  openEditModal(p);
                }}
                className="px-4 py-2 text-xs font-semibold bg-[#0E7490] text-white rounded-lg hover:bg-[#083344] cursor-pointer"
              >
                Edit Proyek
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#083344]/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white border-2 border-[#083344] rounded-2xl p-6 pixel-shadow">
            <div className="flex items-center justify-between pb-3 border-b border-[#083344]/15">
              <h2 className="font-pixel text-xl font-bold text-[#083344]">
                {editingProject ? 'Edit Data Proyek' : 'Tambah Proyek Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-[#475569] hover:bg-[#ECFEFF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-3.5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#083344] mb-1">
                    Kode Proyek
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.code}
                    onChange={(e) =>
                      setFormState({ ...formState, code: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#083344] mb-1">
                    Nama Proyek
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) =>
                      setFormState({ ...formState, name: e.target.value })
                    }
                    placeholder="Contoh: Sistem ERP Gudang Pusat"
                    className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#083344] mb-1">
                    Klien
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.client}
                    onChange={(e) =>
                      setFormState({ ...formState, client: e.target.value })
                    }
                    placeholder="Nama perusahaan / divisi"
                    className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#083344] mb-1">
                    Kategori
                  </label>
                  <select
                    value={formState.category}
                    onChange={(e) =>
                      setFormState({ ...formState, category: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg bg-white text-xs sm:text-sm"
                  >
                    <option value="Sistem ERP">Sistem ERP</option>
                    <option value="Aplikasi Web">Aplikasi Web</option>
                    <option value="Mobile & UI/UX">Mobile & UI/UX</option>
                    <option value="Infrastruktur Cloud">
                      Infrastruktur Cloud
                    </option>
                    <option value="Data & BI">Data & BI</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#083344] mb-1">
                    PIC / Project Manager
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.pic}
                    onChange={(e) =>
                      setFormState({ ...formState, pic: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#083344] mb-1">
                    Status
                  </label>
                  <select
                    value={formState.status}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        status: e.target.value as ProjectStatus,
                      })
                    }
                    className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg bg-white text-xs sm:text-sm"
                  >
                    <option value="Perencanaan">Perencanaan</option>
                    <option value="Berjalan">Berjalan</option>
                    <option value="Review">Review</option>
                    <option value="Selesai">Selesai</option>
                    <option value="Tertunda">Tertunda</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#083344] mb-1">
                    Prioritas
                  </label>
                  <select
                    value={formState.priority}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        priority: e.target.value as PriorityLevel,
                      })
                    }
                    className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg bg-white text-xs sm:text-sm"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#083344] mb-1">
                    Progres ({formState.progress}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={formState.progress}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        progress: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#0E7490] mt-2"
                  />
                </div>
              </div>

              {/* Budget fields (locked for Admin on existing projects) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#083344] mb-1">
                    <span>Anggaran (Rp)</span>
                    {editingProject && !isSuperAdmin && (
                      <span className="text-[11px] text-amber-700 font-medium flex items-center gap-0.5">
                        <Lock className="w-3 h-3" /> Super Admin saja
                      </span>
                    )}
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={Boolean(editingProject && !isSuperAdmin)}
                    value={formState.anggaran}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        anggaran: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm tabular-nums disabled:bg-slate-100 disabled:text-[#475569]"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#083344] mb-1">
                    <span>Realisasi Biaya (Rp)</span>
                    {editingProject && !isSuperAdmin && (
                      <span className="text-[11px] text-amber-700 font-medium flex items-center gap-0.5">
                        <Lock className="w-3 h-3" /> Super Admin saja
                      </span>
                    )}
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={Boolean(editingProject && !isSuperAdmin)}
                    value={formState.realisasi}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        realisasi: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm tabular-nums disabled:bg-slate-100 disabled:text-[#475569]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#083344] mb-1">
                    Tanggal Mulai
                  </label>
                  <input
                    type="date"
                    required
                    value={formState.startDate}
                    onChange={(e) =>
                      setFormState({ ...formState, startDate: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#083344] mb-1">
                    Deadline
                  </label>
                  <input
                    type="date"
                    required
                    value={formState.deadline}
                    onChange={(e) =>
                      setFormState({ ...formState, deadline: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#083344] mb-1">
                  Deskripsi Ruang Lingkup
                </label>
                <textarea
                  rows={2}
                  value={formState.description}
                  onChange={(e) =>
                    setFormState({ ...formState, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm"
                />
              </div>

              {/* Milestones editor */}
              <div>
                <label className="block text-xs font-semibold text-[#083344] mb-1">
                  Daftar Milestone
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={newMilestoneTitle}
                    onChange={(e) => setNewMilestoneTitle(e.target.value)}
                    placeholder="Tambah milestone baru..."
                    className="flex-1 px-3 py-1.5 border border-[#083344]/25 rounded-lg text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newMilestoneTitle.trim()) return;
                      setFormState({
                        ...formState,
                        milestones: [
                          ...formState.milestones,
                          {
                            id: uid('ms'),
                            title: newMilestoneTitle.trim(),
                            done: false,
                          },
                        ],
                      });
                      setNewMilestoneTitle('');
                    }}
                    className="px-3 py-1.5 bg-[#ECFEFF] border border-[#0E7490] text-[#0E7490] text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    Tambah
                  </button>
                </div>
                <div className="space-y-1 max-h-28 overflow-y-auto">
                  {formState.milestones.map((ms) => (
                    <div
                      key={ms.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-[#F5FBFD] rounded-lg text-xs"
                    >
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={ms.done}
                          onChange={() =>
                            setFormState({
                              ...formState,
                              milestones: formState.milestones.map((m) =>
                                m.id === ms.id ? { ...m, done: !m.done } : m
                              ),
                            })
                          }
                          className="accent-[#0E7490]"
                        />
                        <span>{ms.title}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setFormState({
                            ...formState,
                            milestones: formState.milestones.filter(
                              (m) => m.id !== ms.id
                            ),
                          })
                        }
                        className="text-[#475569] hover:text-[#EF4444] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-[#083344]/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#475569] hover:text-[#083344] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-[#0E7490] hover:bg-[#083344] text-white rounded-lg cursor-pointer"
                >
                  {editingProject ? 'Simpan Perubahan' : 'Buat Proyek'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
