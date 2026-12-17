'use client';

import React, { useRef, useState } from 'react';
import {
  Building2,
  Check,
  FileSpreadsheet,
  FileText,
  ImagePlus,
  Lock,
  Save,
  Trash2,
} from 'lucide-react';
import { formatTanggalLengkapID } from '@/lib/format';
import { KopSuratConfig, UserAccount } from '@/lib/types';

interface KopViewProps {
  kop: KopSuratConfig;
  currentUser: UserAccount;
  onSaveKop: (nextKop: KopSuratConfig) => void;
  onExportExcel: () => void;
  onExportPDF: () => void;
}

export function KopView({
  kop,
  currentUser,
  onSaveKop,
  onExportExcel,
  onExportPDF,
}: KopViewProps) {
  const [draft, setDraft] = useState<KopSuratConfig>(kop);
  const [savedNotice, setSavedNotice] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isSuperAdmin = currentUser.role === 'super_admin';

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, logoBase64: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    onSaveKop(draft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#083344]/15">
        <div>
          <h1 className="font-pixel text-2xl sm:text-3xl font-bold text-[#083344]">
            Custom Kop & Logo Laporan
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            Atur identitas perusahaan, logo Base64, serta blok tanda tangan
            otomatis untuk seluruh dokumen ekspor PDF dan Excel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportExcel}
            className="px-3.5 py-2 text-xs font-semibold bg-white hover:bg-[#ECFEFF] text-[#083344] border border-[#083344]/25 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#10B981]" />
            <span>Uji Export Excel</span>
          </button>
          <button
            type="button"
            onClick={onExportPDF}
            className="px-3.5 py-2 text-xs font-semibold bg-[#0E7490] hover:bg-[#083344] text-white rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>Uji Export PDF</span>
          </button>
        </div>
      </div>

      {/* Role Notice */}
      {!isSuperAdmin && (
        <div className="mt-5 bg-[#ECFEFF] border border-[#0E7490]/40 rounded-xl px-4 py-3 flex items-center gap-3 text-xs sm:text-sm text-[#083344]">
          <Lock className="w-4 h-4 text-[#0E7490] shrink-0" />
          <span>
            <strong>Mode Pratinjau (Hanya Baca):</strong> Anda login sebagai{' '}
            <strong>Admin</strong>. Ekspor PDF & Excel tetap otomatis memakai
            Kop di bawah ini, namun perubahan hanya dapat dilakukan oleh{' '}
            <strong>Super Admin</strong>.
          </span>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Configuration */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 bg-white border border-[#083344]/20 rounded-2xl p-5 space-y-4 text-sm"
        >
          <h2 className="font-pixel text-lg font-bold text-[#083344]">
            Konfigurasi Identitas Kop Surat
          </h2>

          {/* Logo Upload */}
          <div className="p-3.5 bg-[#F5FBFD] border border-[#083344]/15 rounded-xl flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-white border border-[#083344]/20 rounded-xl flex items-center justify-center overflow-hidden shrink-0">
                {draft.logoBase64 ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={draft.logoBase64}
                    alt="Logo Perusahaan"
                    className="w-full h-full object-contain p-1"
                  />
                ) : (
                  <Building2 className="w-6 h-6 text-[#0E7490]" />
                )}
              </div>
              <div>
                <p className="text-xs font-bold text-[#083344]">
                  Logo Perusahaan (PNG/JPG/SVG)
                </p>
                <p className="text-[11px] text-[#475569]">
                  Disimpan lokal (Base64) untuk kop PDF
                </p>
              </div>
            </div>

            {isSuperAdmin && (
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#ECFEFF] hover:bg-[#67E8F9]/40 text-[#083344] border border-[#0E7490]/30 rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-[#0E7490]" />
                  <span>{draft.logoBase64 ? 'Ganti Logo' : 'Unggah Logo'}</span>
                </button>
                {draft.logoBase64 && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, logoBase64: null })}
                    className="p-1.5 rounded-lg text-[#EF4444] hover:bg-red-50 cursor-pointer"
                    title="Hapus Logo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#083344] mb-1">
                Nama Perusahaan / Agensi
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                required
                value={draft.namaPerusahaan}
                onChange={(e) =>
                  setDraft({ ...draft, namaPerusahaan: e.target.value })
                }
                className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm disabled:bg-slate-50"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#083344] mb-1">
                Bidang Usaha / Tagline
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={draft.bidangUsaha}
                onChange={(e) =>
                  setDraft({ ...draft, bidangUsaha: e.target.value })
                }
                className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm disabled:bg-slate-50"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#083344] mb-1">
                Alamat Lengkap
              </label>
              <textarea
                rows={2}
                disabled={!isSuperAdmin}
                value={draft.alamat}
                onChange={(e) => setDraft({ ...draft, alamat: e.target.value })}
                className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm disabled:bg-slate-50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#083344] mb-1">
                Telepon / WhatsApp
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={draft.telepon}
                onChange={(e) =>
                  setDraft({ ...draft, telepon: e.target.value })
                }
                className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm disabled:bg-slate-50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#083344] mb-1">
                Email Resmi
              </label>
              <input
                type="email"
                disabled={!isSuperAdmin}
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm disabled:bg-slate-50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#083344] mb-1">
                Website
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={draft.website}
                onChange={(e) =>
                  setDraft({ ...draft, website: e.target.value })
                }
                className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm disabled:bg-slate-50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#083344] mb-1">
                NPWP (Opsional)
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={draft.npwp}
                onChange={(e) => setDraft({ ...draft, npwp: e.target.value })}
                className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm tabular-nums disabled:bg-slate-50"
              />
            </div>
          </div>

          {/* Signature settings */}
          <div className="pt-3 border-t border-[#083344]/10">
            <h3 className="text-xs font-bold text-[#083344] uppercase tracking-wide mb-3">
              Pengaturan Tanda Tangan Bawah PDF
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#083344] mb-1">
                  Kota Terbit
                </label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={draft.kotaTerbit}
                  onChange={(e) =>
                    setDraft({ ...draft, kotaTerbit: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm disabled:bg-slate-50"
                />
              </div>

              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-xs font-medium text-[#083344] cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={!isSuperAdmin}
                    checked={draft.tampilkanTanggalOtomatis}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        tampilkanTanggalOtomatis: e.target.checked,
                      })
                    }
                    className="accent-[#0E7490]"
                  />
                  <span>Tampilkan tanggal cetak otomatis</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#083344] mb-1">
                  Jabatan Penanggung Jawab
                </label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={draft.jabatanPenanggungJawab}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      jabatanPenanggungJawab: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm disabled:bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#083344] mb-1">
                  Nama Penanggung Jawab
                </label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={draft.namaPenanggungJawab}
                  onChange={(e) =>
                    setDraft({ ...draft, namaPenanggungJawab: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg text-xs sm:text-sm disabled:bg-slate-50"
                />
              </div>
            </div>
          </div>

          {isSuperAdmin && (
            <div className="pt-2 flex items-center justify-between gap-3">
              {savedNotice ? (
                <span className="text-xs font-semibold text-[#10B981] flex items-center gap-1">
                  <Check className="w-4 h-4" />
                  Konfigurasi Kop Laporan disimpan.
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#0E7490] hover:bg-[#083344] text-white text-xs font-semibold rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Kop & Logo</span>
              </button>
            </div>
          )}
        </form>

        {/* Live Preview Kop Laporan */}
        <div className="lg:col-span-6">
          <div className="bg-white border-2 border-[#083344] rounded-2xl p-6 sm:p-8 pixel-shadow">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#083344]/10">
              <span className="text-xs font-bold text-[#0E7490]">
                LIVE PREVIEW KOP LAPORAN (A4)
              </span>
              <span className="text-[11px] text-[#475569]">
                Sinkron dengan PDF & Excel
              </span>
            </div>

            {/* Simulated Paper Header */}
            <div className="flex items-start gap-4">
              {draft.logoBase64 ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={draft.logoBase64}
                  alt="Logo Kop"
                  className="w-16 h-16 object-contain border border-[#083344]/15 rounded-lg p-1 shrink-0"
                />
              ) : (
                <div className="w-16 h-16 bg-[#ECFEFF] border border-[#0E7490]/30 rounded-lg flex items-center justify-center shrink-0">
                  <Building2 className="w-8 h-8 text-[#0E7490]" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <h3 className="text-base sm:text-lg font-extrabold text-[#083344] uppercase tracking-tight">
                  {draft.namaPerusahaan || 'NAMA PERUSAHAAN'}
                </h3>
                <p className="text-xs font-semibold text-[#0E7490] mt-0.5">
                  {draft.bidangUsaha}
                </p>
                <p className="text-[11px] text-[#475569] mt-1 leading-snug">
                  {draft.alamat}
                </p>
                <p className="text-[11px] text-[#475569] mt-0.5">
                  {[
                    draft.telepon ? `Telp: ${draft.telepon}` : '',
                    draft.email ? `Email: ${draft.email}` : '',
                    draft.website ? `Web: ${draft.website}` : '',
                    draft.npwp ? `NPWP: ${draft.npwp}` : '',
                  ]
                    .filter(Boolean)
                    .join('  |  ')}
                </p>
              </div>
            </div>

            {/* Double Divider Line #083344 / #0E7490 */}
            <div className="mt-4 space-y-1">
              <div className="h-[3px] w-full bg-[#083344]" />
              <div className="h-[1.5px] w-full bg-[#0E7490]" />
            </div>

            {/* Sample Body */}
            <div className="mt-5">
              <h4 className="text-xs font-bold text-[#083344] uppercase">
                Laporan Rekapitulasi Proyek & Kinerja ERP
              </h4>
              <p className="text-[11px] text-[#475569] mt-1">
                Dicetak oleh: {currentUser.name} (
                {currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'})
              </p>

              <div className="mt-3 border border-[#083344]/20 rounded-lg overflow-hidden text-[11px]">
                <div className="grid grid-cols-4 bg-[#0E7490] text-white font-semibold px-3 py-1.5">
                  <span>Kode</span>
                  <span className="col-span-2">Nama Proyek</span>
                  <span className="text-right">Progres</span>
                </div>
                <div className="grid grid-cols-4 px-3 py-2 bg-[#ECFEFF]/50 text-[#083344] tabular-nums">
                  <span className="font-mono">LVR-2026-01</span>
                  <span className="col-span-2">Modernisasi Portal ERP</span>
                  <span className="text-right font-semibold">74%</span>
                </div>
                <div className="grid grid-cols-4 px-3 py-2 bg-white text-[#083344] tabular-nums">
                  <span className="font-mono">LVR-2026-02</span>
                  <span className="col-span-2">Redesign Mobile Banking</span>
                  <span className="text-right font-semibold">88%</span>
                </div>
              </div>
            </div>

            {/* Signature Preview */}
            <div className="mt-8 flex justify-end">
              <div className="w-56 text-xs text-[#083344]">
                <p>
                  {draft.kotaTerbit || 'Jakarta'}
                  {draft.tampilkanTanggalOtomatis
                    ? `, ${formatTanggalLengkapID()}`
                    : ''}
                </p>
                <p className="text-[#475569]">
                  {draft.jabatanPenanggungJawab || 'Project Management Director'}
                </p>
                <div className="h-12 border-b border-[#083344] my-2" />
                <p className="font-bold">
                  {draft.namaPenanggungJawab || 'Nama Penanggung Jawab'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
