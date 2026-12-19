export type UserRole = 'admin' | 'super_admin';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  pin?: string;
  jabatan: string;
}

export interface DatabaseInfo {
  engine: 'SQLite' | 'localStorage';
  dbFile: string;
  projectsCount: number;
  tasksCount: number;
  usersCount: number;
  auditCount: number;
}

export type ProjectStatus =
  | 'Perencanaan'
  | 'Berjalan'
  | 'Review'
  | 'Selesai'
  | 'Tertunda';

export type PriorityLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export interface ProjectMilestone {
  id: string;
  title: string;
  done: boolean;
}

export interface Project {
  id: string;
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
}

export type TaskStatus = 'To Do' | 'In Progress' | 'Review' | 'Done';

export interface TaskItem {
  id: string;
  projectId: string;
  title: string;
  description: string;
  pic: string;
  status: TaskStatus;
  priority: PriorityLevel;
  dueDate: string;
  estimatedHours: number;
  loggedHours: number;
  completedWeek?: string;
}

export interface KopSuratConfig {
  logoBase64: string | null;
  namaPerusahaan: string;
  bidangUsaha: string;
  alamat: string;
  telepon: string;
  email: string;
  website: string;
  npwp: string;
  kotaTerbit: string;
  tampilkanTanggalOtomatis: boolean;
  jabatanPenanggungJawab: string;
  namaPenanggungJawab: string;
}

export type AuditAction =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'EXPORT'
  | 'RESET'
  | 'LOGIN';

export type AuditEntity =
  | 'Proyek'
  | 'Task'
  | 'Kop Laporan'
  | 'User'
  | 'Sistem';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userName: string;
  userEmail: string;
  userRole: UserRole;
  action: AuditAction;
  entity: AuditEntity;
  detail: string;
}

export interface AIProjectDraftSubtask {
  title: string;
  pic: string;
  priority: PriorityLevel;
  estimatedHours: number;
}

export interface AIProjectDraft {
  name: string;
  client: string;
  category: string;
  priority: PriorityLevel;
  anggaran: number;
  durationDays: number;
  deadline: string;
  description: string;
  subtasks: AIProjectDraftSubtask[];
}

export type ActiveTab =
  | 'beranda'
  | 'proyek'
  | 'kanban'
  | 'analitik'
  | 'kop'
  | 'admin';
