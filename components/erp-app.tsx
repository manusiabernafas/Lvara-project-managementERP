'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Database, FileSpreadsheet, FileText } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { exportERPToExcel } from '@/lib/export-excel';
import { exportERPToPDF } from '@/lib/export-pdf';
import { getTodayISO, uid } from '@/lib/format';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_KOP_SURAT,
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_USERS,
} from '@/lib/seed-data';
import {
  ActiveTab,
  AIProjectDraft,
  AuditLogEntry,
  DatabaseInfo,
  KopSuratConfig,
  Project,
  TaskItem,
  UserAccount,
} from '@/lib/types';
import { AdminView } from './admin-view';
import { AnalyticsView } from './analytics-view';
import { HeroSection } from './hero-section';
import { KanbanView } from './kanban-view';
import { KopView } from './kop-view';
import { LoginModal } from './login-modal';
import { Navbar } from './navbar';
import { ProjectsView } from './projects-view';

const STORAGE_KEYS = {
  projects: 'lvara_projects_v1',
  tasks: 'lvara_tasks_v1',
  kop: 'lvara_kop_v1',
  users: 'lvara_users_v1',
  audit: 'lvara_audit_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const DEFAULT_USERS_PUBLIC: UserAccount[] = INITIAL_USERS.map((u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  jabatan: u.jabatan,
}));

export function ErpApp() {
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('beranda');

  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [kop, setKop] = useState<KopSuratConfig>(INITIAL_KOP_SURAT);
  const [users, setUsers] = useState<UserAccount[]>(DEFAULT_USERS_PUBLIC);
  const [auditLogs, setAuditLogs] =
    useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [currentUser, setCurrentUser] = useState<UserAccount>(
    DEFAULT_USERS_PUBLIC[1]
  );
  // Server-issued Bearer token held strictly in React memory (never persisted to localStorage)
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [dbInfo, setDbInfo] = useState<DatabaseInfo>({
    engine: 'SQLite',
    dbFile: 'data/lvaraerp.db',
    projectsCount: INITIAL_PROJECTS.length,
    tasksCount: INITIAL_TASKS.length,
    usersCount: DEFAULT_USERS_PUBLIC.length,
    auditCount: INITIAL_AUDIT_LOGS.length,
  });

  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const authHeaders = (): HeadersInit => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (sessionToken) {
      headers.Authorization = `Bearer ${sessionToken}`;
    }
    return headers;
  };

  // Load state from SQLite API with localStorage offline fallback
  useEffect(() => {
    let active = true;
    async function bootstrap() {
      try {
        const res = await fetch('/api/erp/state', { cache: 'no-store' });
        if (!res.ok) throw new Error('SQLite API unavailable');
        const data = await res.json();
        if (!active) return;

        setProjects(data.projects || INITIAL_PROJECTS);
        setTasks(data.tasks || INITIAL_TASKS);
        setKop(data.kop || INITIAL_KOP_SURAT);
        setUsers(data.users || DEFAULT_USERS_PUBLIC);
        setAuditLogs(data.auditLogs || INITIAL_AUDIT_LOGS);
        if (data.dbInfo) setDbInfo(data.dbInfo);

        // Initialize a demo Super Admin session token in memory
        const sessRes = await fetch('/api/auth/switch-demo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: 'super_admin', silent: true }),
        });
        if (sessRes.ok && active) {
          const sessData = await sessRes.json();
          setSessionToken(sessData.token || null);
          if (sessData.user) setCurrentUser(sessData.user);
        } else if (data.users?.length && active) {
          const fallbackUser =
            data.users.find((u: UserAccount) => u.role === 'super_admin') ||
            data.users[0];
          setCurrentUser(fallbackUser);
        }
      } catch {
        if (!active) return;
        const savedProjects = readStorage(
          STORAGE_KEYS.projects,
          INITIAL_PROJECTS
        );
        const savedTasks = readStorage(STORAGE_KEYS.tasks, INITIAL_TASKS);
        const savedKop = readStorage(STORAGE_KEYS.kop, INITIAL_KOP_SURAT);
        const savedUsers = readStorage(
          STORAGE_KEYS.users,
          DEFAULT_USERS_PUBLIC
        );
        const savedAudit = readStorage(STORAGE_KEYS.audit, INITIAL_AUDIT_LOGS);
        setProjects(savedProjects);
        setTasks(savedTasks);
        setKop(savedKop);
        setUsers(savedUsers);
        setAuditLogs(savedAudit);
        setDbInfo({
          engine: 'localStorage',
          dbFile: 'offline-cache',
          projectsCount: savedProjects.length,
          tasksCount: savedTasks.length,
          usersCount: savedUsers.length,
          auditCount: savedAudit.length,
        });
      } finally {
        if (active) setHydrated(true);
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  // Mirror state to localStorage for offline-first PWA continuity
  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(
      STORAGE_KEYS.projects,
      JSON.stringify(projects)
    );
    window.localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
    window.localStorage.setItem(STORAGE_KEYS.kop, JSON.stringify(kop));
    window.localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
    window.localStorage.setItem(STORAGE_KEYS.audit, JSON.stringify(auditLogs));
  }, [projects, tasks, kop, users, auditLogs, hydrated]);

  // Keep dbInfo counters synced
  useEffect(() => {
    if (!hydrated) return;
    queueMicrotask(() => {
      setDbInfo((prev) => ({
        ...prev,
        projectsCount: projects.length,
        tasksCount: tasks.length,
        usersCount: users.length,
        auditCount: auditLogs.length,
      }));
    });
  }, [projects.length, tasks.length, users.length, auditLogs.length, hydrated]);

  const pushAudit = (entry: AuditLogEntry | null | undefined) => {
    if (!entry) return;
    setAuditLogs((prev) => [entry, ...prev].slice(0, 150));
  };

  // AI Draft acceptance handler
  const handleAcceptAIDraft = async (draft: AIProjectDraft) => {
    const projectId = uid('prj');
    const code = `LVR-2026-${String(projects.length + 1).padStart(2, '0')}`;
    const newProject: Project = {
      id: projectId,
      code,
      name: draft.name,
      client: draft.client,
      category: draft.category,
      pic: draft.subtasks[0]?.pic || currentUser.name,
      status: 'Perencanaan',
      priority: draft.priority,
      progress: 0,
      anggaran: draft.anggaran,
      realisasi: 0,
      startDate: getTodayISO(),
      deadline: draft.deadline,
      description: draft.description,
      milestones: draft.subtasks.slice(0, 3).map((st) => ({
        id: uid('ms'),
        title: st.title,
        done: false,
      })),
    };

    const newTasks: TaskItem[] = draft.subtasks.map((st) => ({
      id: uid('tsk'),
      projectId,
      title: st.title,
      description: `Sub-tugas otomatis untuk ${draft.name}`,
      pic: st.pic,
      status: 'To Do',
      priority: st.priority,
      dueDate: draft.deadline,
      estimatedHours: st.estimatedHours,
      loggedHours: 0,
    }));

    try {
      const res = await fetch('/api/erp/projects', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ project: newProject, initialTasks: newTasks }),
      });
      if (res.ok) {
        const data = await res.json();
        setProjects((prev) => [data.project, ...prev]);
        setTasks((prev) => [...data.tasks, ...prev]);
        pushAudit(data.auditEntry);
        showToast(
          `Proyek "${data.project.name}" & ${data.tasks.length} tugas disimpan ke SQLite!`
        );
        setActiveTab('proyek');
        return;
      }
      const err = await res.json();
      showToast(err?.error || 'Gagal menyimpan proyek ke SQLite.');
    } catch {
      setProjects((prev) => [newProject, ...prev]);
      setTasks((prev) => [...newTasks, ...prev]);
      showToast(`Proyek "${newProject.name}" disimpan secara offline.`);
      setActiveTab('proyek');
    }
  };

  // Project CRUD
  const handleCreateProject = async (project: Project) => {
    try {
      const res = await fetch('/api/erp/projects', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ project }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data?.error || 'Gagal membuat proyek.');
        return;
      }
      setProjects((prev) => [data.project, ...prev]);
      pushAudit(data.auditEntry);
      showToast(`Proyek ${data.project.code} disimpan ke SQLite.`);
    } catch {
      setProjects((prev) => [project, ...prev]);
      showToast(`Proyek ${project.code} disimpan secara offline.`);
    }
  };

  const handleUpdateProject = async (project: Project) => {
    try {
      const res = await fetch(
        `/api/erp/projects/${encodeURIComponent(project.id)}`,
        {
          method: 'PUT',
          headers: authHeaders(),
          body: JSON.stringify(project),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        showToast(data?.error || 'Gagal memperbarui proyek.');
        return;
      }
      setProjects((prev) =>
        prev.map((p) => (p.id === data.project.id ? data.project : p))
      );
      pushAudit(data.auditEntry);
      showToast(`Proyek ${data.project.code} diperbarui di SQLite.`);
    } catch {
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? project : p))
      );
      showToast(`Proyek ${project.code} diperbarui secara offline.`);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (currentUser.role !== 'super_admin') return;
    try {
      const res = await fetch(
        `/api/erp/projects/${encodeURIComponent(projectId)}`,
        {
          method: 'DELETE',
          headers: authHeaders(),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        showToast(data?.error || 'Gagal menghapus proyek.');
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      setTasks((prev) => prev.filter((t) => t.projectId !== projectId));
      pushAudit(data.auditEntry);
      showToast('Proyek dihapus permanen dari SQLite.');
    } catch {
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      setTasks((prev) => prev.filter((t) => t.projectId !== projectId));
      showToast('Proyek dihapus dari cache lokal.');
    }
  };

  // Task CRUD
  const handleCreateTask = async (task: TaskItem) => {
    try {
      const res = await fetch('/api/erp/tasks', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(task),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data?.error || 'Gagal menambah tugas.');
        return;
      }
      setTasks((prev) => [data.task, ...prev]);
      pushAudit(data.auditEntry);
      showToast('Tugas baru disimpan ke SQLite.');
    } catch {
      setTasks((prev) => [task, ...prev]);
      showToast('Tugas baru disimpan secara offline.');
    }
  };

  const handleUpdateTask = async (task: TaskItem) => {
    setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
    try {
      const res = await fetch(`/api/erp/tasks/${encodeURIComponent(task.id)}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(task),
      });
      if (res.ok) {
        const data = await res.json();
        pushAudit(data.auditEntry);
      }
    } catch {
      // Offline cache already updated
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      const res = await fetch(`/api/erp/tasks/${encodeURIComponent(taskId)}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data?.error || 'Gagal menghapus tugas.');
        return;
      }
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      pushAudit(data.auditEntry);
      showToast('Tugas dihapus dari SQLite.');
    } catch {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      showToast('Tugas dihapus dari cache lokal.');
    }
  };

  // Kop & Logo
  const handleSaveKop = async (nextKop: KopSuratConfig) => {
    if (currentUser.role !== 'super_admin') return;
    try {
      const res = await fetch('/api/erp/kop', {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(nextKop),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data?.error || 'Gagal menyimpan Kop & Logo.');
        return;
      }
      setKop(data.kop);
      pushAudit(data.auditEntry);
      showToast('Custom Kop & Logo Laporan disimpan ke SQLite.');
    } catch {
      setKop(nextKop);
      showToast('Custom Kop & Logo disimpan secara offline.');
    }
  };

  // User Management
  const handleCreateUser = async (u: UserAccount & { pin: string }) => {
    if (currentUser.role !== 'super_admin') return;
    try {
      const res = await fetch('/api/erp/users', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(u),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data?.error || 'Gagal menambah akun.');
        return;
      }
      setUsers((prev) => [...prev, data.user]);
      pushAudit(data.auditEntry);
      showToast(`Akun ${data.user.name} disimpan ke SQLite.`);
    } catch {
      showToast('Tidak dapat menambah akun saat offline.');
    }
  };

  const handleUpdateUser = async (u: UserAccount & { pin?: string }) => {
    if (currentUser.role !== 'super_admin') return;
    try {
      const res = await fetch(`/api/erp/users/${encodeURIComponent(u.id)}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(u),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data?.error || 'Gagal memperbarui akun.');
        return;
      }
      setUsers((prev) =>
        prev.map((item) => (item.id === data.user.id ? data.user : item))
      );
      if (currentUser.id === data.user.id) setCurrentUser(data.user);
      pushAudit(data.auditEntry);
      showToast(`Akun ${data.user.name} diperbarui.`);
    } catch {
      showToast('Tidak dapat memperbarui akun saat offline.');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (currentUser.role !== 'super_admin') return;
    try {
      const res = await fetch(`/api/erp/users/${encodeURIComponent(userId)}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data?.error || 'Gagal menghapus akun.');
        return;
      }
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      pushAudit(data.auditEntry);
      showToast('Akun pengguna dihapus dari SQLite.');
    } catch {
      showToast('Tidak dapat menghapus akun saat offline.');
    }
  };

  // Role switching & Login
  const handleQuickSwitchRole = async (targetRole: 'admin' | 'super_admin') => {
    try {
      const res = await fetch('/api/auth/switch-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: targetRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data?.error || 'Silakan gunakan tombol Login.');
        setIsLoginOpen(true);
        return;
      }
      setSessionToken(data.token);
      setCurrentUser(data.user);
      pushAudit(data.auditEntry);
      if (targetRole !== 'super_admin' && activeTab === 'admin') {
        setActiveTab('proyek');
      }
      showToast(
        `Berhasil beralih ke ${data.user.name} (${
          targetRole === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'
        }).`
      );
    } catch {
      showToast('Mode offline: gagal beralih sesi server.');
    }
  };

  const handleLoginSuccess = (
    u: UserAccount,
    token: string,
    auditEntry: AuditLogEntry | null
  ) => {
    setSessionToken(token);
    setCurrentUser(u);
    pushAudit(auditEntry);
    if (u.role !== 'super_admin' && activeTab === 'admin') {
      setActiveTab('proyek');
    }
    showToast(`Selamat datang, ${u.name}!`);
  };

  const handleResetDemoData = async () => {
    if (currentUser.role !== 'super_admin') return;
    try {
      const res = await fetch('/api/erp/reset', {
        method: 'POST',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data?.error || 'Gagal mereset database SQLite.');
        return;
      }
      setProjects(data.projects);
      setTasks(data.tasks);
      setKop(data.kop);
      setUsers(data.users);
      setAuditLogs(data.auditLogs);
      if (data.dbInfo) setDbInfo(data.dbInfo);
      if (data.token) setSessionToken(data.token);
      if (data.user) setCurrentUser(data.user);
      showToast('Database SQLite berhasil direset ke data demo.');
    } catch {
      showToast('Tidak dapat mereset SQLite saat offline.');
    }
  };

  const recordExportAudit = (detail: string) => {
    fetch('/api/erp/audit', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ detail }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.auditEntry) pushAudit(d.auditEntry);
      })
      .catch(() => undefined);
  };

  // Exports
  const handleExportExcel = () => {
    const filename = exportERPToExcel({
      projects,
      tasks,
      kop,
      auditLogs,
      currentUser,
    });
    recordExportAudit(
      `Mengunduh laporan Excel (${filename}) dengan Kop ${kop.namaPerusahaan}.`
    );
    showToast(`Berhasil export ${filename}`);
  };

  const handleExportPDF = () => {
    const filename = exportERPToPDF({
      projects,
      tasks,
      kop,
      currentUser,
    });
    recordExportAudit(
      `Mengunduh laporan PDF (${filename}) dengan Kop & Logo ${kop.namaPerusahaan}.`
    );
    showToast(`Berhasil export ${filename}`);
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[#F5FBFD] flex items-center justify-center">
        <div className="text-center">
          <p className="font-pixel text-2xl font-bold text-[#083344]">
            LvaraERPProjectM
          </p>
          <p className="text-xs text-[#475569] mt-1">
            Menghubungkan ke database SQLite & ruang kerja PWA...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5FBFD] text-[#083344]">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        currentUser={currentUser}
        onOpenLogin={() => setIsLoginOpen(true)}
        onQuickSwitchRole={handleQuickSwitchRole}
      />

      <main className="flex-1">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          {activeTab === 'beranda' && (
            <>
              <HeroSection
                onNavigate={setActiveTab}
                onAcceptDraft={handleAcceptAIDraft}
                projectCount={projects.length}
                taskCount={tasks.length}
              />
              <AnalyticsView
                projects={projects}
                tasks={tasks}
                onExportExcel={handleExportExcel}
                onExportPDF={handleExportPDF}
              />
            </>
          )}

          {activeTab === 'proyek' && (
            <ProjectsView
              projects={projects}
              tasks={tasks}
              users={users}
              currentUser={currentUser}
              onCreateProject={handleCreateProject}
              onUpdateProject={handleUpdateProject}
              onDeleteProject={handleDeleteProject}
              onExportExcel={handleExportExcel}
              onExportPDF={handleExportPDF}
            />
          )}

          {activeTab === 'kanban' && (
            <KanbanView
              projects={projects}
              tasks={tasks}
              users={users}
              currentUser={currentUser}
              onCreateTask={handleCreateTask}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {activeTab === 'analitik' && (
            <AnalyticsView
              projects={projects}
              tasks={tasks}
              onExportExcel={handleExportExcel}
              onExportPDF={handleExportPDF}
            />
          )}

          {activeTab === 'kop' && (
            <KopView
              key={`${kop.namaPerusahaan}-${kop.logoBase64 ? 'logo' : 'nologo'}-${kop.kotaTerbit}`}
              kop={kop}
              currentUser={currentUser}
              onSaveKop={handleSaveKop}
              onExportExcel={handleExportExcel}
              onExportPDF={handleExportPDF}
            />
          )}

          {activeTab === 'admin' && currentUser.role === 'super_admin' && (
            <AdminView
              users={users}
              currentUser={currentUser}
              auditLogs={auditLogs}
              dbInfo={dbInfo}
              onCreateUser={handleCreateUser}
              onUpdateUser={handleUpdateUser}
              onDeleteUser={handleDeleteUser}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </motion.div>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-[#083344]/15 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#475569]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-pixel text-sm font-bold text-[#083344]">
              LvaraERPProjectM
            </span>
            <span>·</span>
            <span>
              Aktif:{' '}
              <strong className="text-[#083344]">{currentUser.name}</strong> (
              {currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'})
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Database className="w-3.5 h-3.5 text-[#0E7490]" />
              {dbInfo.engine} ({dbInfo.dbFile})
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-1 font-semibold text-[#0E7490] hover:text-[#083344] cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export Excel</span>
            </button>
            <button
              type="button"
              onClick={handleExportPDF}
              className="inline-flex items-center gap-1 font-semibold text-[#0E7490] hover:text-[#083344] cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Export PDF</span>
            </button>
          </div>
        </div>
      </footer>

      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        currentUser={currentUser}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key="erp-toast"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.16 }}
            role="status"
            className="fixed bottom-5 right-5 z-50 bg-[#083344] text-white border border-[#67E8F9] rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium flex items-center gap-2 pixel-shadow-sm"
          >
            <CheckCircle2 className="w-4 h-4 text-[#67E8F9] shrink-0" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
