'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, FileSpreadsheet, FileText } from 'lucide-react';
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
  AuditAction,
  AuditEntity,
  AuditLogEntry,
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
  currentUserId: 'lvara_current_user_id_v1',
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

export function ErpApp() {
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('beranda');

  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [kop, setKop] = useState<KopSuratConfig>(INITIAL_KOP_SURAT);
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [auditLogs, setAuditLogs] =
    useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [currentUser, setCurrentUser] = useState<UserAccount>(INITIAL_USERS[1]);

  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // Load state from localStorage after mount (prevents SSR/CSR hydration mismatch)
  useEffect(() => {
    queueMicrotask(() => {
      const savedProjects = readStorage(STORAGE_KEYS.projects, INITIAL_PROJECTS);
      const savedTasks = readStorage(STORAGE_KEYS.tasks, INITIAL_TASKS);
      const savedKop = readStorage(STORAGE_KEYS.kop, INITIAL_KOP_SURAT);
      const savedUsers = readStorage(STORAGE_KEYS.users, INITIAL_USERS);
      const savedAudit = readStorage(STORAGE_KEYS.audit, INITIAL_AUDIT_LOGS);
      const savedUserId = readStorage<string>(
        STORAGE_KEYS.currentUserId,
        INITIAL_USERS[1].id
      );

      setProjects(savedProjects);
      setTasks(savedTasks);
      setKop(savedKop);
      setUsers(savedUsers);
      setAuditLogs(savedAudit);

      const matchedUser =
        savedUsers.find((u) => u.id === savedUserId) || savedUsers[0];
      if (matchedUser) setCurrentUser(matchedUser);

      setHydrated(true);
    });
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(
      STORAGE_KEYS.projects,
      JSON.stringify(projects)
    );
  }, [projects, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
  }, [tasks, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEYS.kop, JSON.stringify(kop));
  }, [kop, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  }, [users, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(
      STORAGE_KEYS.audit,
      JSON.stringify(auditLogs)
    );
  }, [auditLogs, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(
      STORAGE_KEYS.currentUserId,
      JSON.stringify(currentUser.id)
    );
  }, [currentUser, hydrated]);

  const appendAudit = (
    action: AuditAction,
    entity: AuditEntity,
    detail: string,
    actor: UserAccount = currentUser
  ) => {
    const entry: AuditLogEntry = {
      id: uid('log'),
      timestamp: new Date().toISOString(),
      userName: actor.name,
      userEmail: actor.email,
      userRole: actor.role,
      action,
      entity,
      detail,
    };
    setAuditLogs((prev) => [entry, ...prev].slice(0, 150));
  };

  // AI Draft acceptance handler
  const handleAcceptAIDraft = (draft: AIProjectDraft) => {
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

    setProjects((prev) => [newProject, ...prev]);
    setTasks((prev) => [...newTasks, ...prev]);
    appendAudit(
      'CREATE',
      'Proyek',
      `Membuat proyek "${newProject.name}" (${code}) beserta ${newTasks.length} tugas via AI Prompt Bar.`
    );
    showToast(
      `Proyek "${newProject.name}" & ${newTasks.length} tugas berhasil ditambahkan!`
    );
    setActiveTab('proyek');
  };

  // Project CRUD
  const handleCreateProject = (project: Project) => {
    setProjects((prev) => [project, ...prev]);
    appendAudit(
      'CREATE',
      'Proyek',
      `Menambahkan proyek ${project.code} — ${project.name}.`
    );
    showToast(`Proyek ${project.code} berhasil dibuat.`);
  };

  const handleUpdateProject = (project: Project) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === project.id ? project : p))
    );
    appendAudit(
      'UPDATE',
      'Proyek',
      `Memperbarui data proyek ${project.code} (${project.status}, progres ${project.progress}%).`
    );
    showToast(`Proyek ${project.code} diperbarui.`);
  };

  const handleDeleteProject = (projectId: string) => {
    if (currentUser.role !== 'super_admin') return;
    const target = projects.find((p) => p.id === projectId);
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    setTasks((prev) => prev.filter((t) => t.projectId !== projectId));
    appendAudit(
      'DELETE',
      'Proyek',
      `Menghapus permanen proyek ${target ? `${target.code} — ${target.name}` : projectId}.`
    );
    showToast('Proyek dihapus permanen.');
  };

  // Task CRUD
  const handleCreateTask = (task: TaskItem) => {
    setTasks((prev) => [task, ...prev]);
    appendAudit('CREATE', 'Task', `Menambahkan task "${task.title}".`);
    showToast('Tugas baru ditambahkan ke Kanban.');
  };

  const handleUpdateTask = (task: TaskItem) => {
    setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
    appendAudit(
      'UPDATE',
      'Task',
      `Memperbarui task "${task.title}" (status: ${task.status}).`
    );
  };

  const handleDeleteTask = (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    appendAudit(
      'DELETE',
      'Task',
      `Menghapus task "${target?.title || taskId}".`
    );
    showToast('Tugas dihapus dari Kanban.');
  };

  // Kop & Logo
  const handleSaveKop = (nextKop: KopSuratConfig) => {
    if (currentUser.role !== 'super_admin') return;
    setKop(nextKop);
    appendAudit(
      'UPDATE',
      'Kop Laporan',
      `Memperbarui Kop & Logo untuk ${nextKop.namaPerusahaan}.`
    );
    showToast('Custom Kop & Logo Laporan berhasil disimpan.');
  };

  // User Management
  const handleCreateUser = (u: UserAccount) => {
    if (currentUser.role !== 'super_admin') return;
    setUsers((prev) => [...prev, u]);
    appendAudit('CREATE', 'User', `Menambahkan akun ${u.name} (${u.role}).`);
    showToast(`Akun ${u.name} ditambahkan.`);
  };

  const handleUpdateUser = (u: UserAccount) => {
    if (currentUser.role !== 'super_admin') return;
    setUsers((prev) => prev.map((item) => (item.id === u.id ? u : item)));
    if (currentUser.id === u.id) setCurrentUser(u);
    appendAudit('UPDATE', 'User', `Memperbarui akun ${u.name} (${u.role}).`);
    showToast(`Akun ${u.name} diperbarui.`);
  };

  const handleDeleteUser = (userId: string) => {
    if (currentUser.role !== 'super_admin') return;
    const target = users.find((u) => u.id === userId);
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    appendAudit('DELETE', 'User', `Menghapus akun ${target?.name || userId}.`);
    showToast('Akun pengguna dihapus.');
  };

  // Role switching & Login
  const handleQuickSwitchRole = (targetRole: 'admin' | 'super_admin') => {
    const found = users.find((u) => u.role === targetRole);
    if (!found) return;
    setCurrentUser(found);
    if (targetRole !== 'super_admin' && activeTab === 'admin') {
      setActiveTab('proyek');
    }
    appendAudit(
      'LOGIN',
      'Sistem',
      `Beralih peran cepat ke ${found.name} (${targetRole === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}).`,
      found
    );
    showToast(
      `Berhasil beralih ke ${found.name} (${
        targetRole === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'
      }).`
    );
  };

  const handleLoginSuccess = (u: UserAccount) => {
    setCurrentUser(u);
    if (u.role !== 'super_admin' && activeTab === 'admin') {
      setActiveTab('proyek');
    }
    appendAudit(
      'LOGIN',
      'Sistem',
      `Login ke aplikasi sebagai ${u.name} (${u.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}).`,
      u
    );
    showToast(`Selamat datang, ${u.name}!`);
  };

  const handleResetDemoData = () => {
    if (currentUser.role !== 'super_admin') return;
    setProjects(INITIAL_PROJECTS);
    setTasks(INITIAL_TASKS);
    setKop(INITIAL_KOP_SURAT);
    setUsers(INITIAL_USERS);
    setCurrentUser(INITIAL_USERS[1]);
    const resetEntry: AuditLogEntry = {
      id: uid('log'),
      timestamp: new Date().toISOString(),
      userName: currentUser.name,
      userEmail: currentUser.email,
      userRole: currentUser.role,
      action: 'RESET',
      entity: 'Sistem',
      detail: 'Mengembalikan seluruh data proyek, Kanban, Kop, dan user ke data demo awal.',
    };
    setAuditLogs([resetEntry, ...INITIAL_AUDIT_LOGS]);
    showToast('Seluruh data demo berhasil direset.');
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
    appendAudit(
      'EXPORT',
      'Sistem',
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
    appendAudit(
      'EXPORT',
      'Sistem',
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
            Memuat ruang kerja ERP offline-first...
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
          <div className="flex items-center gap-2">
            <span className="font-pixel text-sm font-bold text-[#083344]">
              LvaraERPProjectM
            </span>
            <span>·</span>
            <span>
              Aktif: <strong className="text-[#083344]">{currentUser.name}</strong> (
              {currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'})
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
        users={users}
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
