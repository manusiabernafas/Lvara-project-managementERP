import { addDaysISO, getTodayISO } from './format';
import { AIProjectDraft, PriorityLevel } from './types';

export function parseIndonesianProjectPrompt(prompt: string): AIProjectDraft {
  const clean = prompt.trim();
  const lower = clean.toLowerCase();

  // Extract duration in days
  let durationDays = 30;
  const dayMatch = lower.match(/(\d+)\s*hari/);
  const weekMatch = lower.match(/(\d+)\s*minggu/);
  const monthMatch = lower.match(/(\d+)\s*bulan/);
  if (dayMatch) {
    durationDays = Math.max(3, Math.min(365, parseInt(dayMatch[1], 10)));
  } else if (weekMatch) {
    durationDays = Math.max(7, Math.min(365, parseInt(weekMatch[1], 10) * 7));
  } else if (monthMatch) {
    durationDays = Math.max(14, Math.min(365, parseInt(monthMatch[1], 10) * 30));
  }

  // Extract budget in IDR
  let anggaran = 45_000_000;
  const jtMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:jt|juta)/);
  const mMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:m|miliar|milyar)/);
  const rbMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:rb|ribu)/);
  if (mMatch) {
    anggaran = Math.round(parseFloat(mMatch[1].replace(',', '.')) * 1_000_000_000);
  } else if (jtMatch) {
    anggaran = Math.round(parseFloat(jtMatch[1].replace(',', '.')) * 1_000_000);
  } else if (rbMatch) {
    anggaran = Math.round(parseFloat(rbMatch[1].replace(',', '.')) * 1_000);
  }

  // Detect priority
  let priority: PriorityLevel = 'High';
  if (/(kritis|critical|darurat|segera|urgent)/.test(lower)) {
    priority = 'Critical';
  } else if (/(rendah|low|santai)/.test(lower)) {
    priority = 'Low';
  } else if (/(sedang|medium|normal)/.test(lower)) {
    priority = 'Medium';
  }

  // Detect category
  let category = 'Aplikasi Web';
  if (/(erp|gudang|inventori|akuntansi|hris|payroll)/.test(lower)) {
    category = 'Sistem ERP';
  } else if (/(mobile|android|ios|aplikasi hp|flutter)/.test(lower)) {
    category = 'Mobile & UI/UX';
  } else if (/(redesign|ui|ux|desain|branding)/.test(lower)) {
    category = 'Mobile & UI/UX';
  } else if (/(cloud|migrasi|server|keamanan|devops)/.test(lower)) {
    category = 'Infrastruktur Cloud';
  } else if (/(data|analitik|bi|dashboard|laporan)/.test(lower)) {
    category = 'Data & BI';
  }

  // Extract clean project title
  let extractedName = clean
    .replace(/^(buat(?:kan)?|rencanakan|tambahkan|bikin)\s+(proyek|project|tugas)\s+/i, '')
    .replace(/\b(deadline|tenggat|durasi|waktu)\s+\d+\s*(hari|minggu|bulan)\b/gi, '')
    .replace(/\b(budget|anggaran|biaya|dana)\s+(?:rp\.?\s*)?\d+(?:[.,]\d+)?\s*(jt|juta|m|miliar|rb|ribu)?\b/gi, '')
    .replace(/\b(prioritas\s+(?:tinggi|kritis|sedang|rendah)|urgent|kritis)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (!extractedName || extractedName.length < 4) {
    extractedName = 'Inisiatif Proyek Digital Terstruktur';
  } else {
    extractedName = extractedName.charAt(0).toUpperCase() + extractedName.slice(1);
  }

  // Extract client if mentioned
  let client = 'Klien Korporasi Internal';
  const clientMatch = clean.match(/(?:untuk|klien|client)\s+([A-Za-z0-9.\s]{3,32}?)(?=\s+(?:deadline|budget|anggaran|dengan|prioritas|$))/i);
  if (clientMatch && clientMatch[1]) {
    client = clientMatch[1].trim();
  }

  const deadline = addDaysISO(getTodayISO(), durationDays);

  return {
    name: extractedName,
    client,
    category,
    priority,
    anggaran,
    durationDays,
    deadline,
    description: `Proyek "${extractedName}" dengan target penyelesaian dalam ${durationDays} hari dan estimasi anggaran ${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(anggaran)}.`,
    subtasks: [
      {
        title: `Kickoff & spesifikasi ruang lingkup ${extractedName}`,
        pic: 'Nadia Kusuma',
        priority: 'High',
        estimatedHours: 8,
      },
      {
        title: `Desain arsitektur & wireframe utama ${category}`,
        pic: 'Sinta Maharani',
        priority,
        estimatedHours: 16,
      },
      {
        title: `Implementasi modul inti & integrasi data`,
        pic: 'Bima Pratama',
        priority,
        estimatedHours: 24,
      },
      {
        title: `Pengujian QA, UAT klien & serah terima`,
        pic: 'Raka Wijaya',
        priority: 'High',
        estimatedHours: 12,
      },
    ],
  };
}
