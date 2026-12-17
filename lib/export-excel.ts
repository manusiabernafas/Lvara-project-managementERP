import * as XLSX from 'xlsx';
import { computeProjectAnalytics } from './analytics';
import {
  formatRupiah,
  formatTanggalID,
  formatTanggalLengkapID,
  formatTimestampID,
  getTodayISO,
} from './format';
import {
  AuditLogEntry,
  KopSuratConfig,
  Project,
  TaskItem,
  UserAccount,
} from './types';

function buildKopHeaderRows(
  kop: KopSuratConfig,
  sheetTitle: string,
  user: UserAccount
): (string | number)[][] {
  const roleLabel = user.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN';
  const contactLine = [
    kop.telepon ? `Telp: ${kop.telepon}` : '',
    kop.email ? `Email: ${kop.email}` : '',
    kop.website ? `Web: ${kop.website}` : '',
  ]
    .filter(Boolean)
    .join('  |  ');

  const rows: (string | number)[][] = [
    [kop.namaPerusahaan.toUpperCase()],
    [kop.bidangUsaha],
    [kop.alamat],
    [contactLine + (kop.npwp ? `  |  NPWP: ${kop.npwp}` : '')],
    [
      `Laporan: ${sheetTitle}`,
      `Tanggal Cetak: ${formatTanggalLengkapID()}`,
      `Dicetak oleh: ${user.name} (${roleLabel})`,
    ],
    [],
  ];
  return rows;
}

export function exportERPToExcel(params: {
  projects: Project[];
  tasks: TaskItem[];
  kop: KopSuratConfig;
  auditLogs: AuditLogEntry[];
  currentUser: UserAccount;
}): string {
  const { projects, tasks, kop, auditLogs, currentUser } = params;
  const analytics = computeProjectAnalytics(projects, tasks);
  const wb = XLSX.utils.book_new();
  const projectMap = new Map(projects.map((p) => [p.id, p]));

  // Sheet 1: Daftar_Proyek
  const proyekHeader = buildKopHeaderRows(
    kop,
    'Daftar Proyek ERP',
    currentUser
  );
  const proyekCols = [
    'Kode Proyek',
    'Nama Proyek',
    'Klien',
    'Kategori',
    'PIC / PM',
    'Status',
    'Prioritas',
    'Progres (%)',
    'Anggaran (Rp)',
    'Realisasi (Rp)',
    'Tanggal Mulai',
    'Deadline',
  ];
  const proyekRows = projects.map((p) => [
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
    formatTanggalID(p.startDate),
    formatTanggalID(p.deadline),
  ]);
  const wsProyek = XLSX.utils.aoa_to_sheet([
    ...proyekHeader,
    proyekCols,
    ...proyekRows,
  ]);
  wsProyek['!cols'] = [
    { wch: 15 },
    { wch: 38 },
    { wch: 26 },
    { wch: 20 },
    { wch: 18 },
    { wch: 14 },
    { wch: 12 },
    { wch: 12 },
    { wch: 18 },
    { wch: 18 },
    { wch: 14 },
    { wch: 14 },
  ];
  XLSX.utils.book_append_sheet(wb, wsProyek, 'Daftar_Proyek');

  // Sheet 2: Daftar_Tugas_Kanban
  const taskHeader = buildKopHeaderRows(
    kop,
    'Daftar Tugas Kanban',
    currentUser
  );
  const taskCols = [
    'ID Tugas',
    'Proyek',
    'Judul Tugas',
    'PIC',
    'Status Kanban',
    'Prioritas',
    'Batas Waktu',
    'Estimasi (Jam)',
    'Jam Tercatat',
    'Deskripsi',
  ];
  const taskRows = tasks.map((t) => {
    const p = projectMap.get(t.projectId);
    return [
      t.id,
      p ? `${p.code} - ${p.name}` : t.projectId,
      t.title,
      t.pic,
      t.status,
      t.priority,
      formatTanggalID(t.dueDate),
      t.estimatedHours,
      t.loggedHours,
      t.description,
    ];
  });
  const wsTasks = XLSX.utils.aoa_to_sheet([
    ...taskHeader,
    taskCols,
    ...taskRows,
  ]);
  wsTasks['!cols'] = [
    { wch: 14 },
    { wch: 32 },
    { wch: 36 },
    { wch: 18 },
    { wch: 14 },
    { wch: 12 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 42 },
  ];
  XLSX.utils.book_append_sheet(wb, wsTasks, 'Daftar_Tugas_Kanban');

  // Sheet 3: Analitik_Budget_KPI
  const kpiHeader = buildKopHeaderRows(
    kop,
    'Analitik Budget & KPI Proyek',
    currentUser
  );
  const kpiRows: (string | number)[][] = [
    ['Metrik KPI Utama', 'Nilai'],
    ['Total Proyek', analytics.totalProjects],
    ['Proyek Aktif', analytics.activeProjects],
    ['Proyek Selesai', analytics.completedProjects],
    ['Tingkat Penyelesaian Task (Completion Rate)', `${analytics.completionRate}%`],
    ['Ketepatan Waktu (On-Time Delivery)', `${analytics.onTimeDeliveryRate}%`],
    ['Total Anggaran Rencana', formatRupiah(analytics.totalAnggaran)],
    ['Total Realisasi Biaya', formatRupiah(analytics.totalRealisasi)],
    ['Utilisasi Budget', `${analytics.budgetUtilization}%`],
    ['Total Tugas Overdue', analytics.overdueTasksCount],
    ['Total Jam Kerja Tercatat', `${analytics.totalLoggedHours} jam`],
    [],
    ['Perbandingan Anggaran vs Realisasi per Proyek'],
    ['Kode', 'Nama Proyek', 'Anggaran (Rp)', 'Realisasi (Rp)', 'Selisih (%)'],
    ...analytics.budgetPerProject.map((b) => [
      b.code,
      b.name,
      b.anggaran,
      b.realisasi,
      `${b.variancePct}%`,
    ]),
    [],
    ['Distribusi Beban Kerja Tim'],
    ['Nama PIC', 'Tugas Aktif', 'Tugas Selesai', 'Total Tugas', 'Jam Tercatat'],
    ...analytics.teamWorkload.map((w) => [
      w.pic,
      w.activeTasks,
      w.doneTasks,
      w.totalTasks,
      w.loggedHours,
    ]),
  ];
  const wsKPI = XLSX.utils.aoa_to_sheet([...kpiHeader, ...kpiRows]);
  wsKPI['!cols'] = [
    { wch: 42 },
    { wch: 36 },
    { wch: 20 },
    { wch: 20 },
    { wch: 16 },
  ];
  XLSX.utils.book_append_sheet(wb, wsKPI, 'Analitik_Budget_KPI');

  // Sheet 4: Audit_Log (khusus Super Admin)
  if (currentUser.role === 'super_admin') {
    const auditHeader = buildKopHeaderRows(
      kop,
      'Audit Log Sistem (Super Admin)',
      currentUser
    );
    const auditCols = [
      'Waktu',
      'Nama Pengguna',
      'Email',
      'Role',
      'Aksi',
      'Entitas',
      'Detail Perubahan',
    ];
    const auditRows = auditLogs.map((log) => [
      formatTimestampID(log.timestamp),
      log.userName,
      log.userEmail,
      log.userRole === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN',
      log.action,
      log.entity,
      log.detail,
    ]);
    const wsAudit = XLSX.utils.aoa_to_sheet([
      ...auditHeader,
      auditCols,
      ...auditRows,
    ]);
    wsAudit['!cols'] = [
      { wch: 20 },
      { wch: 22 },
      { wch: 28 },
      { wch: 14 },
      { wch: 12 },
      { wch: 16 },
      { wch: 50 },
    ];
    XLSX.utils.book_append_sheet(wb, wsAudit, 'Audit_Log');
  }

  const filename = `lvaraerpprojectm-laporan-${getTodayISO()}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
}
