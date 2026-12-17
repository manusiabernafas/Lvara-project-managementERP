'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Plus,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { formatRupiah, formatTanggalID } from '@/lib/format';
import { parseIndonesianProjectPrompt } from '@/lib/local-ai-parser';
import { ActiveTab, AIProjectDraft, PriorityLevel } from '@/lib/types';
import {
  PixelCloudsBackdrop,
  PixelFeatureIcon,
  PixelMascot,
  SteppedPixelDivider,
} from './pixel-art';

interface HeroSectionProps {
  onNavigate: (tab: ActiveTab) => void;
  onAcceptDraft: (draft: AIProjectDraft) => void;
  projectCount: number;
  taskCount: number;
}

const SAMPLE_PROMPTS = [
  'Buat proyek Redesign Web E-Commerce untuk PT Nusantara deadline 30 hari budget 40jt',
  'Bangun Sistem ERP Inventori Gudang deadline 45 hari budget 85jt prioritas tinggi',
  'Migrasi Cloud Keamanan Data Klinik deadline 21 hari budget 55jt urgent',
];

export function HeroSection({
  onNavigate,
  onAcceptDraft,
  projectCount,
  taskCount,
}: HeroSectionProps) {
  const [promptInput, setPromptInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [draftSource, setDraftSource] = useState<'gemini' | 'lokal' | null>(null);
  const [draft, setDraft] = useState<AIProjectDraft | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = promptInput.trim();
    if (!trimmed) return;

    setLoading(true);
    setErrorMsg(null);
    setDraft(null);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const localDraft = parseIndonesianProjectPrompt(trimmed);
      setDraft(localDraft);
      setDraftSource('lokal');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/ai-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: trimmed }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(
          data?.error ||
            'Gagal memproses perintah dengan Gemini API. Anda dapat membuat draf melalui parser lokal.'
        );
        setLoading(false);
        return;
      }

      setDraft(data.draft);
      setDraftSource('gemini');
    } catch {
      setErrorMsg(
        'Koneksi ke server AI terputus. Gunakan draf cepat parser lokal agar tetap produktif.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleUseLocalParser = () => {
    if (!promptInput.trim()) return;
    const localDraft = parseIndonesianProjectPrompt(promptInput.trim());
    setDraft(localDraft);
    setDraftSource('lokal');
    setErrorMsg(null);
  };

  const handleSaveDraft = () => {
    if (!draft) return;
    onAcceptDraft(draft);
    setDraft(null);
    setPromptInput('');
    setDraftSource(null);
    setErrorMsg(null);
  };

  return (
    <section className="w-full">
      {/* Top Hero Micro-Grid Canvas */}
      <div className="relative bg-hero-grid pt-10 pb-8 sm:pt-14 sm:pb-12 overflow-hidden">
        <PixelCloudsBackdrop />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
          {/* Mascot + Headline */}
          <div className="flex justify-center mb-4">
            <div className="inline-flex items-center justify-center p-2.5 bg-white border-2 border-[#083344] rounded-2xl pixel-shadow-sm">
              <PixelMascot className="w-16 h-16 sm:w-20 sm:h-20" />
            </div>
          </div>

          <h1 className="font-pixel text-4xl sm:text-5xl lg:text-6xl font-bold text-[#083344] leading-[1.08] tracking-tight text-balance">
            Proyek tertata.
            <br />
            Deadline tepat.
          </h1>

          <p className="mt-4 max-w-2xl mx-auto text-sm sm:text-base text-[#475569] leading-relaxed">
            Kendalikan proyek ERP, papan Kanban, anggaran, hingga analitik beban tim
            dalam satu ruang kerja PWA yang siap offline dengan ekspor PDF & Excel ber-Kop
            perusahaan.
          </p>

          {/* Interactive AI Project Prompt Bar */}
          <form onSubmit={handleSubmit} className="mt-7 max-w-3xl mx-auto">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white rounded-2xl border-[1.5px] border-[#0E7490] p-2 pixel-shadow-sm">
              <div className="flex items-center gap-2.5 flex-1 px-2">
                <Sparkles className="w-5 h-5 text-[#0E7490] shrink-0" />
                <input
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="Ketik perintah, misal: Buat proyek Redesign Web deadline 30 hari budget 40jt..."
                  className="w-full py-2 text-sm sm:text-base text-[#083344] placeholder:text-[#475569]/70 bg-transparent focus:outline-none"
                  aria-label="Perintah AI Pembuat Draf Proyek"
                />
              </div>
              <button
                type="submit"
                disabled={loading || !promptInput.trim()}
                className="px-5 py-2.5 bg-[#0E7490] hover:bg-[#083344] disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menyusun...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Buat Draf</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick Prompt Suggestions */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-medium text-[#475569]">Contoh cepat:</span>
            {SAMPLE_PROMPTS.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setPromptInput(sample)}
                className="text-xs text-[#0E7490] hover:text-[#083344] bg-[#ECFEFF] hover:bg-[#67E8F9]/40 border border-[#0E7490]/25 rounded-lg px-2.5 py-1 transition-colors truncate max-w-[260px] cursor-pointer"
                title={sample}
              >
                {sample}
              </button>
            ))}
          </div>

          {/* API Key / Connection Notice + Local Parser Option */}
          {errorMsg && (
            <div className="mt-5 max-w-2xl mx-auto bg-white border border-[#0E7490] rounded-xl p-4 text-left">
              <p className="text-xs sm:text-sm text-[#083344] font-medium">
                {errorMsg}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleUseLocalParser}
                  className="px-3.5 py-1.5 bg-[#0E7490] hover:bg-[#083344] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Buat Draf via Parser Lokal Offline
                </button>
                <button
                  type="button"
                  onClick={() => setErrorMsg(null)}
                  className="px-3 py-1.5 text-xs font-semibold text-[#475569] hover:text-[#083344] cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          )}

          {/* AI Generated Draft Preview & Editor */}
          {draft && (
            <div className="mt-6 max-w-3xl mx-auto bg-white border-2 border-[#083344] rounded-2xl p-5 text-left pixel-shadow">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#083344]/15">
                <div>
                  <h2 className="font-pixel text-lg font-bold text-[#083344]">
                    Pratinjau Draf Proyek Otomatis
                  </h2>
                  <p className="text-xs text-[#475569]">
                    Sumber:{' '}
                    {draftSource === 'gemini'
                      ? 'AI Agent (Gemini)'
                      : 'Parser Lokal Offline'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDraft(null)}
                  className="text-xs font-semibold text-[#475569] hover:text-[#EF4444] cursor-pointer"
                >
                  Batalkan
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Nama Proyek
                  </label>
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    className="w-full px-3 py-1.5 text-sm border border-[#083344]/25 rounded-lg text-[#083344]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Klien / Divisi
                  </label>
                  <input
                    type="text"
                    value={draft.client}
                    onChange={(e) => setDraft({ ...draft, client: e.target.value })}
                    className="w-full px-3 py-1.5 text-sm border border-[#083344]/25 rounded-lg text-[#083344]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Prioritas & Kategori
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={draft.priority}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          priority: e.target.value as PriorityLevel,
                        })
                      }
                      className="px-2.5 py-1.5 text-sm border border-[#083344]/25 rounded-lg text-[#083344] bg-white"
                    >
                      <option value="Critical">Critical</option>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                    <input
                      type="text"
                      value={draft.category}
                      onChange={(e) =>
                        setDraft({ ...draft, category: e.target.value })
                      }
                      className="flex-1 px-2.5 py-1.5 text-sm border border-[#083344]/25 rounded-lg text-[#083344]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Estimasi Anggaran & Deadline ({formatTanggalID(draft.deadline)})
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={draft.anggaran}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          anggaran: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-sm border border-[#083344]/25 rounded-lg text-[#083344] tabular-nums"
                    />
                    <input
                      type="date"
                      value={draft.deadline}
                      onChange={(e) =>
                        setDraft({ ...draft, deadline: e.target.value })
                      }
                      className="px-2.5 py-1.5 text-sm border border-[#083344]/25 rounded-lg text-[#083344] tabular-nums"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#475569]">
                    Daftar Sub-Tugas Awal ({draft.subtasks.length} task ·{' '}
                    {formatRupiah(draft.anggaran)})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        subtasks: [
                          ...draft.subtasks,
                          {
                            title: 'Sub-tugas tambahan',
                            pic: 'Bima Pratama',
                            priority: 'Medium',
                            estimatedHours: 8,
                          },
                        ],
                      })
                    }
                    className="text-xs font-semibold text-[#0E7490] hover:text-[#083344] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tambah Sub-Tugas
                  </button>
                </div>

                <div className="space-y-1.5">
                  {draft.subtasks.map((st, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 bg-[#F5FBFD] border border-[#083344]/10 rounded-lg px-3 py-1.5 text-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0E7490] shrink-0" />
                      <input
                        type="text"
                        value={st.title}
                        onChange={(e) => {
                          const next = [...draft.subtasks];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setDraft({ ...draft, subtasks: next });
                        }}
                        className="flex-1 bg-transparent text-[#083344] font-medium focus:outline-none"
                      />
                      <span className="text-[#475569] hidden sm:inline">
                        {st.pic} · {st.estimatedHours}j
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = draft.subtasks.filter((_, i) => i !== idx);
                          setDraft({ ...draft, subtasks: next });
                        }}
                        className="text-[#475569] hover:text-[#EF4444] cursor-pointer"
                        aria-label="Hapus sub-tugas"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="px-4 py-2 bg-[#0E7490] hover:bg-[#083344] text-white text-sm font-semibold rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Simpan ke Proyek & Kanban</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stepped Pixel Divider */}
      <SteppedPixelDivider />

      {/* Ocean Cyan Feature Cards Block */}
      <div className="bg-[#0E7490] pb-12 pt-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Card 1 */}
            <div className="bg-[#ECFEFF] border-2 border-[#083344] rounded-2xl p-5 flex items-start gap-4 pixel-shadow-sm">
              <PixelFeatureIcon kind="projects" />
              <div className="min-w-0">
                <h2 className="font-pixel text-lg font-bold text-[#083344]">
                  CRUD Proyek & Anggaran
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#475569] leading-relaxed">
                  Kelola {projectCount} proyek aktif lengkap dengan klien,
                  milestone, progres, dan kontrol realisasi biaya Rupiah.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('proyek')}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#0E7490] hover:text-[#083344] cursor-pointer"
                >
                  <span>Buka Daftar Proyek</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-[#ECFEFF] border-2 border-[#083344] rounded-2xl p-5 flex items-start gap-4 pixel-shadow-sm">
              <PixelFeatureIcon kind="kanban" />
              <div className="min-w-0">
                <h2 className="font-pixel text-lg font-bold text-[#083344]">
                  Papan Kanban Tugas
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#475569] leading-relaxed">
                  Pantau {taskCount} tugas lintas kolom To Do, In Progress,
                  Review, dan Done dengan pindah status cepat.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('kanban')}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#0E7490] hover:text-[#083344] cursor-pointer"
                >
                  <span>Kelola Papan Kanban</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-[#ECFEFF] border-2 border-[#083344] rounded-2xl p-5 flex items-start gap-4 pixel-shadow-sm">
              <PixelFeatureIcon kind="analytics" />
              <div className="min-w-0">
                <h2 className="font-pixel text-lg font-bold text-[#083344]">
                  Analitik & Kop Laporan
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#475569] leading-relaxed">
                  6 metrik KPI mendalam, visualisasi beban tim, serta cetak
                  laporan Excel (.xlsx) & PDF ber-Kop dan Logo perusahaan.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('analitik')}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#0E7490] hover:text-[#083344] cursor-pointer"
                >
                  <span>Lihat Analitik & Export</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
