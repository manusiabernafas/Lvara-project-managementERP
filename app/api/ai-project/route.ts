import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';
import { addDaysISO, getTodayISO } from '@/lib/format';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';

    if (!prompt) {
      return NextResponse.json(
        { error: 'Perintah proyek tidak boleh kosong.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return NextResponse.json(
        {
          error:
            'Kunci API Gemini belum dikonfigurasi di server. Gunakan mode parser lokal atau atur GEMINI_API_KEY di Settings > Secrets.',
          code: 'MISSING_API_KEY',
        },
        { status: 503 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const today = getTodayISO();

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: `Tanggal hari ini: ${today}.\nPermintaan pengguna: "${prompt}"\n\nBuatlah draf proyek ERP berbahasa Indonesia yang terstruktur, realistis, dengan estimasi anggaran (IDR), durasi hari, deadline ISO (YYYY-MM-DD), dan 4 hingga 5 sub-tugas awal.`,
      system_instruction:
        'Anda adalah perencana proyek ERP senior di Indonesia. Balas hanya JSON sesuai skema. Gunakan bahasa Indonesia profesional. Pilih nama PIC dari salah satu anggota tim: "Bima Pratama", "Nadia Kusuma", "Raka Wijaya", atau "Sinta Maharani". Pilih kategori dari: "Sistem ERP", "Aplikasi Web", "Mobile & UI/UX", "Infrastruktur Cloud", atau "Data & BI".',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            name: { type: 'string', description: 'Nama proyek singkat dan jelas.' },
            client: { type: 'string', description: 'Nama klien atau divisi.' },
            category: {
              type: 'string',
              description:
                'Salah satu dari: Sistem ERP, Aplikasi Web, Mobile & UI/UX, Infrastruktur Cloud, Data & BI',
            },
            priority: {
              type: 'string',
              description: 'Salah satu dari: Critical, High, Medium, Low',
            },
            anggaran: {
              type: 'integer',
              description: 'Estimasi anggaran dalam Rupiah (angka penuh, misal 40000000).',
            },
            durationDays: {
              type: 'integer',
              description: 'Durasi pengerjaan dalam hari (misal 30).',
            },
            description: {
              type: 'string',
              description: 'Ringkasan ruang lingkup proyek 1-2 kalimat.',
            },
            subtasks: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  pic: { type: 'string' },
                  priority: { type: 'string' },
                  estimatedHours: { type: 'integer' },
                },
                required: ['title', 'pic', 'priority', 'estimatedHours'],
              },
            },
          },
          required: [
            'name',
            'client',
            'category',
            'priority',
            'anggaran',
            'durationDays',
            'description',
            'subtasks',
          ],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      return NextResponse.json(
        { error: 'Model AI tidak mengembalikan draf proyek.', code: 'EMPTY_OUTPUT' },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText);
    const durationDays = Math.max(3, Math.min(365, Number(parsed.durationDays) || 30));
    const validPriorities = ['Critical', 'High', 'Medium', 'Low'];
    const normalizePriority = (p: unknown) =>
      typeof p === 'string' && validPriorities.includes(p) ? p : 'High';

    const draft = {
      name: String(parsed.name || 'Proyek Baru'),
      client: String(parsed.client || 'Klien Internal'),
      category: String(parsed.category || 'Aplikasi Web'),
      priority: normalizePriority(parsed.priority),
      anggaran: Math.max(1_000_000, Number(parsed.anggaran) || 40_000_000),
      durationDays,
      deadline: addDaysISO(today, durationDays),
      description: String(parsed.description || ''),
      subtasks: Array.isArray(parsed.subtasks)
        ? parsed.subtasks.slice(0, 6).map((t: Record<string, unknown>) => ({
            title: String(t.title || 'Sub-tugas Proyek'),
            pic: String(t.pic || 'Bima Pratama'),
            priority: normalizePriority(t.priority),
            estimatedHours: Math.max(2, Number(t.estimatedHours) || 8),
          }))
        : [],
    };

    return NextResponse.json({ draft, source: 'gemini' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menghubungi layanan AI.';
    return NextResponse.json(
      { error: message, code: 'AI_ERROR' },
      { status: 500 }
    );
  }
}
