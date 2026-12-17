import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { computeProjectAnalytics } from './analytics';
import {
  formatRupiah,
  formatTanggalID,
  formatTanggalLengkapID,
  getTodayISO,
} from './format';
import { KopSuratConfig, Project, TaskItem, UserAccount } from './types';

function detectImageFormat(dataUrl: string): 'PNG' | 'JPEG' | 'WEBP' {
  const lower = dataUrl.toLowerCase();
  if (lower.startsWith('data:image/jpeg') || lower.startsWith('data:image/jpg')) {
    return 'JPEG';
  }
  if (lower.startsWith('data:image/webp')) {
    return 'WEBP';
  }
  return 'PNG';
}

interface JsPDFWithAutoTable extends jsPDF {
  lastAutoTable: { finalY: number };
}

export function exportERPToPDF(params: {
  projects: Project[];
  tasks: TaskItem[];
  kop: KopSuratConfig;
  currentUser: UserAccount;
}): string {
  const { projects, tasks, kop, currentUser } = params;
  const analytics = computeProjectAnalytics(projects, tasks);
  const roleLabel = currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN';

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  }) as JsPDFWithAutoTable;

  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 14;
  let cursorY = 14;

  // Custom Kop & Logo Header
  const hasLogo = Boolean(kop.logoBase64);
  if (hasLogo && kop.logoBase64) {
    try {
      const fmt = detectImageFormat(kop.logoBase64);
      doc.addImage(kop.logoBase64, fmt, marginX, cursorY, 20, 20);
    } catch {
      // Fallback safely if image format cannot be decoded
    }
  }

  const textStartX = hasLogo ? marginX + 24 : marginX;
  const textMaxWidth = pageWidth - textStartX - marginX;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(8, 51, 68); // #083344
  doc.text(kop.namaPerusahaan.toUpperCase(), textStartX, cursorY + 5, {
    maxWidth: textMaxWidth,
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(14, 116, 144); // #0E7490
  doc.text(kop.bidangUsaha, textStartX, cursorY + 10.5, {
    maxWidth: textMaxWidth,
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105); // #475569
  doc.text(kop.alamat, textStartX, cursorY + 15, {
    maxWidth: textMaxWidth,
  });

  const kontakItems = [
    kop.telepon ? `Telp: ${kop.telepon}` : '',
    kop.email ? `Email: ${kop.email}` : '',
    kop.website ? `Web: ${kop.website}` : '',
    kop.npwp ? `NPWP: ${kop.npwp}` : '',
  ]
    .filter(Boolean)
    .join('  |  ');

  doc.text(kontakItems, textStartX, cursorY + 19.5, {
    maxWidth: textMaxWidth,
  });

  cursorY += 24;

  // Double horizontal divider lines (#083344 & #0E7490)
  doc.setDrawColor(8, 51, 68);
  doc.setLineWidth(0.8);
  doc.line(marginX, cursorY, pageWidth - marginX, cursorY);

  doc.setDrawColor(14, 116, 144);
  doc.setLineWidth(0.35);
  doc.line(marginX, cursorY + 1.3, pageWidth - marginX, cursorY + 1.3);

  cursorY += 7;

  // Title & Metadata
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(8, 51, 68);
  doc.text('LAPORAN REKAPITULASI PROYEK & KINERJA ERP', marginX, cursorY);

  cursorY += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Tanggal Cetak: ${formatTanggalLengkapID()}   |   Dicetak oleh: ${currentUser.name} (${roleLabel})`,
    marginX,
    cursorY
  );

  cursorY += 5;

  // KPI Summary Table
  autoTable(doc, {
    startY: cursorY,
    margin: { left: marginX, right: marginX },
    head: [
      [
        'Proyek Aktif',
        'Completion Rate',
        'On-Time Delivery',
        'Total Anggaran',
        'Total Realisasi',
        'Utilisasi & Overdue',
      ],
    ],
    body: [
      [
        `${analytics.activeProjects} / ${analytics.totalProjects} proyek`,
        `${analytics.completionRate}%`,
        `${analytics.onTimeDeliveryRate}%`,
        formatRupiah(analytics.totalAnggaran),
        formatRupiah(analytics.totalRealisasi),
        `${analytics.budgetUtilization}% (${analytics.overdueTasksCount} overdue)`,
      ],
    ],
    theme: 'grid',
    headStyles: {
      fillColor: [14, 116, 144],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: {
      fillColor: [236, 254, 255],
      textColor: [8, 51, 68],
      fontSize: 8,
      fontStyle: 'bold',
    },
  });

  cursorY = doc.lastAutoTable.finalY + 7;

  // Daftar Proyek
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(8, 51, 68);
  doc.text('1. Daftar Proyek & Anggaran', marginX, cursorY);
  cursorY += 2.5;

  autoTable(doc, {
    startY: cursorY,
    margin: { left: marginX, right: marginX },
    head: [
      [
        'Kode',
        'Nama Proyek & Klien',
        'PIC',
        'Status / Prioritas',
        'Progres',
        'Anggaran vs Realisasi',
        'Deadline',
      ],
    ],
    body: projects.map((p) => [
      p.code,
      `${p.name}\n(${p.client})`,
      p.pic,
      `${p.status} · ${p.priority}`,
      `${p.progress}%`,
      `${formatRupiah(p.anggaran)}\nReal: ${formatRupiah(p.realisasi)}`,
      formatTanggalID(p.deadline),
    ]),
    theme: 'striped',
    headStyles: {
      fillColor: [14, 116, 144],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    alternateRowStyles: {
      fillColor: [236, 254, 255],
    },
    styles: {
      fontSize: 7.5,
      textColor: [8, 51, 68],
      cellPadding: 2.2,
    },
  });

  cursorY = doc.lastAutoTable.finalY + 7;

  // Daftar Task Kanban
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(8, 51, 68);
  doc.text('2. Ringkasan Tugas Kanban', marginX, cursorY);
  cursorY += 2.5;

  const projectMap = new Map(projects.map((p) => [p.id, p]));

  autoTable(doc, {
    startY: cursorY,
    margin: { left: marginX, right: marginX },
    head: [['Proyek', 'Judul Tugas', 'PIC', 'Status', 'Prioritas', 'Jam', 'Tenggat']],
    body: tasks.map((t) => {
      const p = projectMap.get(t.projectId);
      return [
        p ? p.code : '-',
        t.title,
        t.pic,
        t.status,
        t.priority,
        `${t.loggedHours}/${t.estimatedHours}j`,
        formatTanggalID(t.dueDate),
      ];
    }),
    theme: 'striped',
    headStyles: {
      fillColor: [14, 116, 144],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    alternateRowStyles: {
      fillColor: [236, 254, 255],
    },
    styles: {
      fontSize: 7.5,
      textColor: [8, 51, 68],
      cellPadding: 2,
    },
  });

  // Signature block at bottom right
  let sigY = doc.lastAutoTable.finalY + 12;
  const pageHeight = doc.internal.pageSize.getHeight();
  if (sigY + 34 > pageHeight - 14) {
    doc.addPage();
    sigY = 20;
  }

  const sigX = pageWidth - marginX - 66;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(8, 51, 68);
  const dateLine = kop.tampilkanTanggalOtomatis
    ? `${kop.kotaTerbit}, ${formatTanggalLengkapID()}`
    : kop.kotaTerbit;
  doc.text(dateLine, sigX, sigY);
  doc.text(kop.jabatanPenanggungJawab, sigX, sigY + 4.5);

  doc.setDrawColor(8, 51, 68);
  doc.setLineWidth(0.3);
  doc.line(sigX, sigY + 22, sigX + 60, sigY + 22);

  doc.setFont('helvetica', 'bold');
  doc.text(kop.namaPenanggungJawab, sigX, sigY + 26.5);

  // Page footer on all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `LvaraERPProjectM · Dicetak oleh ${currentUser.name} (${roleLabel})`,
      marginX,
      pageHeight - 8
    );
    doc.text(
      `Halaman ${i} dari ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 8,
      { align: 'right' }
    );
  }

  const filename = `lvaraerpprojectm-laporan-${getTodayISO()}.pdf`;
  doc.save(filename);
  return filename;
}
