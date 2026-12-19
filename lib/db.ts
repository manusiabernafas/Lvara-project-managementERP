import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_KOP_SURAT,
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_USERS,
} from './seed-data';
import {
  AuditAction,
  AuditEntity,
  AuditLogEntry,
  DatabaseInfo,
  KopSuratConfig,
  PriorityLevel,
  Project,
  ProjectMilestone,
  ProjectStatus,
  TaskItem,
  TaskStatus,
  UserAccount,
  UserRole,
} from './types';

function resolveSafeDbPath(): string {
  const baseDir = path.resolve(process.cwd());
  const rawRel = (process.env.SQLITE_DB_PATH || 'data/lvaraerp.db').trim();
  const resolved = path.resolve(baseDir, rawRel);
  if (!resolved.startsWith(baseDir + path.sep)) {
    throw new Error('SQLITE_DB_PATH harus berada di dalam direktori proyek.');
  }
  return resolved;
}

export function hashPin(pin: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pin, salt, 32).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPin(pin: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derivedBuf = crypto.scryptSync(pin, salt, 32);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

let cachedDb: Database.Database | null = null;
let cachedDbPath = '';

export function getDbPathRelative(): string {
  const baseDir = path.resolve(process.cwd());
  const full = resolveSafeDbPath();
  return path.relative(baseDir, full) || 'data/lvaraerp.db';
}

export function getDb(): Database.Database {
  const dbPath = resolveSafeDbPath();
  if (cachedDb && cachedDbPath === dbPath) {
    return cachedDb;
  }

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  initSchema(db);
  seedIfEmpty(db);

  cachedDb = db;
  cachedDbPath = dbPath;
  return db;
}

function initSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      name TEXT NOT NULL,
      client TEXT NOT NULL,
      category TEXT NOT NULL,
      pic TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('Perencanaan','Berjalan','Review','Selesai','Tertunda')),
      priority TEXT NOT NULL CHECK (priority IN ('Critical','High','Medium','Low')),
      progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
      anggaran INTEGER NOT NULL DEFAULT 0,
      realisasi INTEGER NOT NULL DEFAULT 0,
      start_date TEXT NOT NULL,
      deadline TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      milestones_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      pic TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('To Do','In Progress','Review','Done')),
      priority TEXT NOT NULL CHECK (priority IN ('Critical','High','Medium','Low')),
      due_date TEXT NOT NULL,
      estimated_hours REAL NOT NULL DEFAULT 8,
      logged_hours REAL NOT NULL DEFAULT 0,
      completed_week TEXT,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL CHECK (role IN ('admin','super_admin')),
      pin_hash TEXT NOT NULL,
      jabatan TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS kop_surat (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      logo_base64 TEXT,
      nama_perusahaan TEXT NOT NULL,
      bidang_usaha TEXT NOT NULL DEFAULT '',
      alamat TEXT NOT NULL DEFAULT '',
      telepon TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      website TEXT NOT NULL DEFAULT '',
      npwp TEXT NOT NULL DEFAULT '',
      kota_terbit TEXT NOT NULL DEFAULT 'Jakarta',
      tampilkan_tanggal_otomatis INTEGER NOT NULL DEFAULT 1,
      jabatan_penanggung_jawab TEXT NOT NULL DEFAULT '',
      nama_penanggung_jawab TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL,
      user_name TEXT NOT NULL,
      user_email TEXT NOT NULL,
      user_role TEXT NOT NULL CHECK (user_role IN ('admin','super_admin')),
      action TEXT NOT NULL,
      entity TEXT NOT NULL,
      detail TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
}

function seedCoreData(db: Database.Database): void {
  const insertProject = db.prepare(`
    INSERT INTO projects (
      id, code, name, client, category, pic, status, priority,
      progress, anggaran, realisasi, start_date, deadline, description, milestones_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertTask = db.prepare(`
    INSERT INTO tasks (
      id, project_id, title, description, pic, status, priority,
      due_date, estimated_hours, logged_hours, completed_week
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, role, pin_hash, jabatan)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertKop = db.prepare(`
    INSERT INTO kop_surat (
      id, logo_base64, nama_perusahaan, bidang_usaha, alamat, telepon,
      email, website, npwp, kota_terbit, tampilkan_tanggal_otomatis,
      jabatan_penanggung_jawab, nama_penanggung_jawab
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertAudit = db.prepare(`
    INSERT INTO audit_logs (
      id, timestamp, user_name, user_email, user_role, action, entity, detail
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const p of INITIAL_PROJECTS) {
    insertProject.run(
      p.id,
      p.code,
      p.name,
      p.client,
      p.category,
      p.pic,
      p.status,
      p.priority,
      p.progress,
      p.anggaran,
      p.realisasi,
      p.startDate,
      p.deadline,
      p.description,
      JSON.stringify(p.milestones)
    );
  }

  for (const t of INITIAL_TASKS) {
    insertTask.run(
      t.id,
      t.projectId,
      t.title,
      t.description,
      t.pic,
      t.status,
      t.priority,
      t.dueDate,
      t.estimatedHours,
      t.loggedHours,
      t.completedWeek ?? null
    );
  }

  for (const u of INITIAL_USERS) {
    insertUser.run(
      u.id,
      u.name,
      u.email.toLowerCase(),
      u.role,
      hashPin(u.pin || '1111'),
      u.jabatan
    );
  }

  insertKop.run(
    INITIAL_KOP_SURAT.logoBase64,
    INITIAL_KOP_SURAT.namaPerusahaan,
    INITIAL_KOP_SURAT.bidangUsaha,
    INITIAL_KOP_SURAT.alamat,
    INITIAL_KOP_SURAT.telepon,
    INITIAL_KOP_SURAT.email,
    INITIAL_KOP_SURAT.website,
    INITIAL_KOP_SURAT.npwp,
    INITIAL_KOP_SURAT.kotaTerbit,
    INITIAL_KOP_SURAT.tampilkanTanggalOtomatis ? 1 : 0,
    INITIAL_KOP_SURAT.jabatanPenanggungJawab,
    INITIAL_KOP_SURAT.namaPenanggungJawab
  );

  for (const a of INITIAL_AUDIT_LOGS) {
    insertAudit.run(
      a.id,
      a.timestamp,
      a.userName,
      a.userEmail,
      a.userRole,
      a.action,
      a.entity,
      a.detail
    );
  }
}

function seedIfEmpty(db: Database.Database): void {
  const row = db.prepare('SELECT COUNT(*) AS count FROM users').get() as {
    count: number;
  };
  if (row.count === 0) {
    const tx = db.transaction(() => seedCoreData(db));
    tx();
  }
}

interface ProjectRow {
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
  start_date: string;
  deadline: string;
  description: string;
  milestones_json: string;
}

interface TaskRow {
  id: string;
  project_id: string;
  title: string;
  description: string;
  pic: string;
  status: TaskStatus;
  priority: PriorityLevel;
  due_date: string;
  estimated_hours: number;
  logged_hours: number;
  completed_week: string | null;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  pin_hash?: string;
  jabatan: string;
}

interface KopRow {
  logo_base64: string | null;
  nama_perusahaan: string;
  bidang_usaha: string;
  alamat: string;
  telepon: string;
  email: string;
  website: string;
  npwp: string;
  kota_terbit: string;
  tampilkan_tanggal_otomatis: number;
  jabatan_penanggung_jawab: string;
  nama_penanggung_jawab: string;
}

interface AuditRow {
  id: string;
  timestamp: string;
  user_name: string;
  user_email: string;
  user_role: UserRole;
  action: AuditAction;
  entity: AuditEntity;
  detail: string;
}

function mapProject(row: ProjectRow): Project {
  let milestones: ProjectMilestone[] = [];
  try {
    const parsed = JSON.parse(row.milestones_json);
    if (Array.isArray(parsed)) milestones = parsed;
  } catch {
    milestones = [];
  }
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    client: row.client,
    category: row.category,
    pic: row.pic,
    status: row.status,
    priority: row.priority,
    progress: row.progress,
    anggaran: row.anggaran,
    realisasi: row.realisasi,
    startDate: row.start_date,
    deadline: row.deadline,
    description: row.description,
    milestones,
  };
}

function mapTask(row: TaskRow): TaskItem {
  return {
    id: row.id,
    projectId: row.project_id,
    title: row.title,
    description: row.description,
    pic: row.pic,
    status: row.status,
    priority: row.priority,
    dueDate: row.due_date,
    estimatedHours: row.estimated_hours,
    loggedHours: row.logged_hours,
    completedWeek: row.completed_week ?? undefined,
  };
}

function mapUser(row: UserRow): UserAccount {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    jabatan: row.jabatan,
  };
}

function mapKop(row: KopRow | undefined): KopSuratConfig {
  if (!row) return INITIAL_KOP_SURAT;
  return {
    logoBase64: row.logo_base64,
    namaPerusahaan: row.nama_perusahaan,
    bidangUsaha: row.bidang_usaha,
    alamat: row.alamat,
    telepon: row.telepon,
    email: row.email,
    website: row.website,
    npwp: row.npwp,
    kotaTerbit: row.kota_terbit,
    tampilkanTanggalOtomatis: Boolean(row.tampilkan_tanggal_otomatis),
    jabatanPenanggungJawab: row.jabatan_penanggung_jawab,
    namaPenanggungJawab: row.nama_penanggung_jawab,
  };
}

function mapAudit(row: AuditRow): AuditLogEntry {
  return {
    id: row.id,
    timestamp: row.timestamp,
    userName: row.user_name,
    userEmail: row.user_email,
    userRole: row.user_role,
    action: row.action,
    entity: row.entity,
    detail: row.detail,
  };
}

export function getFullErpState(): {
  projects: Project[];
  tasks: TaskItem[];
  kop: KopSuratConfig;
  users: UserAccount[];
  auditLogs: AuditLogEntry[];
  dbInfo: DatabaseInfo;
} {
  const db = getDb();
  const projects = (
    db.prepare('SELECT * FROM projects ORDER BY rowid DESC').all() as ProjectRow[]
  ).map(mapProject);
  const tasks = (
    db.prepare('SELECT * FROM tasks ORDER BY rowid DESC').all() as TaskRow[]
  ).map(mapTask);
  const kop = mapKop(
    db.prepare('SELECT * FROM kop_surat WHERE id = 1').get() as
      | KopRow
      | undefined
  );
  const users = (
    db
      .prepare('SELECT id, name, email, role, jabatan FROM users ORDER BY rowid ASC')
      .all() as UserRow[]
  ).map(mapUser);
  const auditLogs = (
    db
      .prepare('SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 150')
      .all() as AuditRow[]
  ).map(mapAudit);

  return {
    projects,
    tasks,
    kop,
    users,
    auditLogs,
    dbInfo: {
      engine: 'SQLite',
      dbFile: getDbPathRelative(),
      projectsCount: projects.length,
      tasksCount: tasks.length,
      usersCount: users.length,
      auditCount: auditLogs.length,
    },
  };
}

export function appendAuditLog(
  actor: UserAccount,
  action: AuditAction,
  entity: AuditEntity,
  detail: string
): AuditLogEntry {
  const db = getDb();
  const entry: AuditLogEntry = {
    id: `log-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`,
    timestamp: new Date().toISOString(),
    userName: actor.name,
    userEmail: actor.email,
    userRole: actor.role,
    action,
    entity,
    detail,
  };
  db.prepare(
    `INSERT INTO audit_logs (id, timestamp, user_name, user_email, user_role, action, entity, detail)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    entry.id,
    entry.timestamp,
    entry.userName,
    entry.userEmail,
    entry.userRole,
    entry.action,
    entry.entity,
    entry.detail
  );
  return entry;
}

export function createSession(userId: string): string {
  const db = getDb();
  const token = crypto.randomBytes(32).toString('hex');
  db.prepare(
    'INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)'
  ).run(token, userId, new Date().toISOString());
  return token;
}

export function getUserBySessionToken(token: string | null): UserAccount | null {
  if (!token) return null;
  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, u.jabatan
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token) as UserRow | undefined;
  return row ? mapUser(row) : null;
}

export function getUserWithHashByEmail(
  email: string
): { user: UserAccount; pinHash: string } | null {
  const db = getDb();
  const row = db
    .prepare(
      'SELECT id, name, email, role, pin_hash, jabatan FROM users WHERE lower(email) = lower(?)'
    )
    .get(email.trim()) as (UserRow & { pin_hash: string }) | undefined;
  if (!row) return null;
  return { user: mapUser(row), pinHash: row.pin_hash };
}

export function getProjectById(id: string): Project | null {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM projects WHERE id = ?')
    .get(id) as ProjectRow | undefined;
  return row ? mapProject(row) : null;
}

export function upsertProject(project: Project, actor: UserAccount): Project {
  const db = getDb();
  db.prepare(
    `INSERT INTO projects (
      id, code, name, client, category, pic, status, priority,
      progress, anggaran, realisasi, start_date, deadline, description, milestones_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      code = excluded.code,
      name = excluded.name,
      client = excluded.client,
      category = excluded.category,
      pic = excluded.pic,
      status = excluded.status,
      priority = excluded.priority,
      progress = excluded.progress,
      anggaran = excluded.anggaran,
      realisasi = excluded.realisasi,
      start_date = excluded.start_date,
      deadline = excluded.deadline,
      description = excluded.description,
      milestones_json = excluded.milestones_json`
  ).run(
    project.id,
    project.code,
    project.name,
    project.client,
    project.category,
    project.pic,
    project.status,
    project.priority,
    Math.max(0, Math.min(100, Math.round(project.progress))),
    Math.max(0, Math.round(project.anggaran)),
    Math.max(0, Math.round(project.realisasi)),
    project.startDate,
    project.deadline,
    project.description,
    JSON.stringify(project.milestones || [])
  );
  void actor;
  return project;
}

export function deleteProjectById(id: string): boolean {
  const db = getDb();
  const res = db.prepare('DELETE FROM projects WHERE id = ?').run(id);
  return res.changes > 0;
}

export function upsertTask(task: TaskItem): TaskItem {
  const db = getDb();
  db.prepare(
    `INSERT INTO tasks (
      id, project_id, title, description, pic, status, priority,
      due_date, estimated_hours, logged_hours, completed_week
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      project_id = excluded.project_id,
      title = excluded.title,
      description = excluded.description,
      pic = excluded.pic,
      status = excluded.status,
      priority = excluded.priority,
      due_date = excluded.due_date,
      estimated_hours = excluded.estimated_hours,
      logged_hours = excluded.logged_hours,
      completed_week = excluded.completed_week`
  ).run(
    task.id,
    task.projectId,
    task.title,
    task.description,
    task.pic,
    task.status,
    task.priority,
    task.dueDate,
    Math.max(0, Number(task.estimatedHours) || 0),
    Math.max(0, Number(task.loggedHours) || 0),
    task.completedWeek ?? null
  );
  return task;
}

export function deleteTaskById(id: string): boolean {
  const db = getDb();
  const res = db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  return res.changes > 0;
}

export function saveKopConfig(kop: KopSuratConfig): KopSuratConfig {
  const db = getDb();
  db.prepare(
    `INSERT INTO kop_surat (
      id, logo_base64, nama_perusahaan, bidang_usaha, alamat, telepon,
      email, website, npwp, kota_terbit, tampilkan_tanggal_otomatis,
      jabatan_penanggung_jawab, nama_penanggung_jawab
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      logo_base64 = excluded.logo_base64,
      nama_perusahaan = excluded.nama_perusahaan,
      bidang_usaha = excluded.bidang_usaha,
      alamat = excluded.alamat,
      telepon = excluded.telepon,
      email = excluded.email,
      website = excluded.website,
      npwp = excluded.npwp,
      kota_terbit = excluded.kota_terbit,
      tampilkan_tanggal_otomatis = excluded.tampilkan_tanggal_otomatis,
      jabatan_penanggung_jawab = excluded.jabatan_penanggung_jawab,
      nama_penanggung_jawab = excluded.nama_penanggung_jawab`
  ).run(
    kop.logoBase64,
    kop.namaPerusahaan,
    kop.bidangUsaha,
    kop.alamat,
    kop.telepon,
    kop.email,
    kop.website,
    kop.npwp,
    kop.kotaTerbit,
    kop.tampilkanTanggalOtomatis ? 1 : 0,
    kop.jabatanPenanggungJawab,
    kop.namaPenanggungJawab
  );
  return kop;
}

export function createUserAccount(input: {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  pin: string;
  jabatan: string;
}): UserAccount {
  const db = getDb();
  db.prepare(
    'INSERT INTO users (id, name, email, role, pin_hash, jabatan) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(
    input.id,
    input.name,
    input.email.toLowerCase(),
    input.role,
    hashPin(input.pin),
    input.jabatan
  );
  return {
    id: input.id,
    name: input.name,
    email: input.email.toLowerCase(),
    role: input.role,
    jabatan: input.jabatan,
  };
}

export function updateUserAccount(input: {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  jabatan: string;
  pin?: string;
}): UserAccount | null {
  const db = getDb();
  const existing = db
    .prepare('SELECT id FROM users WHERE id = ?')
    .get(input.id) as { id: string } | undefined;
  if (!existing) return null;

  if (input.pin && input.pin.trim().length >= 4) {
    db.prepare(
      'UPDATE users SET name = ?, email = ?, role = ?, jabatan = ?, pin_hash = ? WHERE id = ?'
    ).run(
      input.name,
      input.email.toLowerCase(),
      input.role,
      input.jabatan,
      hashPin(input.pin.trim()),
      input.id
    );
  } else {
    db.prepare(
      'UPDATE users SET name = ?, email = ?, role = ?, jabatan = ? WHERE id = ?'
    ).run(input.name, input.email.toLowerCase(), input.role, input.jabatan, input.id);
  }

  return {
    id: input.id,
    name: input.name,
    email: input.email.toLowerCase(),
    role: input.role,
    jabatan: input.jabatan,
  };
}

export function deleteUserById(id: string): boolean {
  const db = getDb();
  const res = db.prepare('DELETE FROM users WHERE id = ?').run(id);
  return res.changes > 0;
}

export function resetAllDemoData(actor: UserAccount): {
  token: string;
  user: UserAccount;
} {
  const db = getDb();
  const tx = db.transaction(() => {
    db.exec(`
      DELETE FROM sessions;
      DELETE FROM audit_logs;
      DELETE FROM tasks;
      DELETE FROM projects;
      DELETE FROM kop_surat;
      DELETE FROM users;
    `);
    seedCoreData(db);
    appendAuditLog(
      actor,
      'RESET',
      'Sistem',
      'Mengembalikan seluruh database SQLite ke data demo awal.'
    );
  });
  tx();

  const superUser = mapUser(
    db
      .prepare('SELECT id, name, email, role, jabatan FROM users WHERE role = ? LIMIT 1')
      .get('super_admin') as UserRow
  );
  const token = createSession(superUser.id);
  return { token, user: superUser };
}
