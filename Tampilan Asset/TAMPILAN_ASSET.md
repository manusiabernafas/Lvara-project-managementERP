# Tampilan Asset — LvaraERPProjectM

Dokumentasi lengkap seluruh aset visual **LvaraERPProjectM** (ERP Project Management CRUD berbasis PWA & SQLite) dengan tema **Retro Pixel-Art Ocean Cyan** (tanpa warna pink/magenta), font **`Pixelify Sans`** dan **`Plus Jakarta Sans`**.

---

## 1. Logo & Thumbnail Utama

| File | Dimensi / Rasio | Format | Deskripsi |
| --- | --- | --- | --- |
| [`logo-lvaraerpprojectm-dan-nama-1x1.png`](./logo-lvaraerpprojectm-dan-nama-1x1.png) | **1024 × 1024 px (1:1)** | PNG | **Logo utama lengkap dengan nama aplikasi `LvaraERPProjectM`**, emblem papan klip + roket pixel art berbingkai `#083344`, latar micro-grid `#F5FBFD`, gelombang piksel Ocean Cyan `#0E7490` & `#67E8F9`, serta tagline *ERP Manajemen Proyek · PWA Offline-First · SQLite · AI Assistant*. |
| [`logo-lvaraerpprojectm-1x1.png`](./logo-lvaraerpprojectm-1x1.png) | **1024 × 1024 px (1:1)** | PNG | Emblem/ikon aplikasi rasio 1:1 tanpa teks (cocok untuk ikon aplikasi/favicon/kop laporan). |
| [`logo-lvaraerpprojectm-1x1.jpg`](./logo-lvaraerpprojectm-1x1.jpg) | **1024 × 1024 px (1:1)** | JPG | Sumber gambar emblem 1:1 yang dioptimalkan untuk upload Base64 Kop & Logo PDF. |
| [`thumbnail-lvaraerpprojectm-1920x720.png`](./thumbnail-lvaraerpprojectm-1920x720.png) | **1920 × 720 px (landscape)** | PNG | Banner/thumbnail fitur lengkap menampilkan emblem pixel art asli, headline *Proyek tertata. Deadline tepat.*, stepped pixel divider, dan 6 kartu fitur utama termasuk **Database SQLite (`data/lvaraerp.db`)**. |

### Pratinjau Logo & Thumbnail

![Logo LvaraERPProjectM 1:1 dengan Nama](./logo-lvaraerpprojectm-dan-nama-1x1.png)

![Thumbnail LvaraERPProjectM 1920x720](./thumbnail-lvaraerpprojectm-1920x720.png)

---

## 2. Daftar Screenshot Tampilan & Fitur

Seluruh screenshot diambil ulang langsung dari aplikasi yang terhubung ke database **SQLite (`data/lvaraerp.db`)** pada viewport desktop **1440 × 900** dan mobile **390 × 844**.

| No | File | Tampilan / Fitur yang Ditampilkan |
| --- | --- | --- |
| 01 | [`01-beranda-hero.png`](./01-beranda-hero.png) | Beranda penuh: Navbar (role switcher, status `ONLINE`/`OFFLINE READY`, tombol Install PWA), Hero grid dengan maskot piksel, AI Project Prompt Bar, Stepped Pixel Divider, 3 kartu fitur utama, ringkasan Analitik, dan footer dengan indikator `SQLite (data/lvaraerp.db)`. |
| 02 | [`02-beranda-ai-draft.png`](./02-beranda-ai-draft.png) | Hasil pembuatan draf proyek otomatis dari **AI Project Prompt Bar** (termasuk fallback parser lokal offline). |
| 03 | [`03-proyek-tabel.png`](./03-proyek-tabel.png) | Modul **CRUD Proyek — Tampilan Tabel** lengkap dengan pencarian, filter, export Excel/PDF, klien, PIC, status, prioritas, progres, anggaran, dan realisasi. |
| 04 | [`04-proyek-grid.png`](./04-proyek-grid.png) | Modul **CRUD Proyek — Tampilan Grid Kartu** dengan progress bar visual, ringkasan anggaran & deadline. |
| 05 | [`05-proyek-detail-modal.png`](./05-proyek-detail-modal.png) | **Modal Detail Proyek** menampilkan deskripsi, anggaran vs realisasi, milestone interaktif (klik ubah status), dan daftar tugas terkait di Kanban. |
| 06 | [`06-kanban-board.png`](./06-kanban-board.png) | **Papan Kanban Interaktif** dengan 4 kolom status (`To Do`, `In Progress`, `Review`, `Done`), pindah status cepat, tambah/edit/hapus tugas. |
| 07 | [`07-analitik-dashboard.png`](./07-analitik-dashboard.png) | **Dashboard Analitik Proyek (full-page)**: 6 KPI Cards + 5 visualisasi SVG (Status Tugas Kanban, Realisasi Budget vs Rencana, Distribusi Beban Kerja Tim, Tren Velocity 6 Minggu, Breakdown Prioritas & Daftar Deadline ≤ 7 Hari). |
| 08 | [`08-kop-dan-logo.png`](./08-kop-dan-logo.png) | Modul **Custom Kop & Logo Laporan** dengan logo yang sudah diunggah (Base64), form identitas perusahaan, tanda tangan otomatis PDF, tombol uji export Excel/PDF, dan **Live Preview A4**. |
| 09 | [`09-admin-audit-log.png`](./09-admin-audit-log.png) | Panel **Super Admin & Audit Log**: ringkasan **Database SQLite (`data/lvaraerp.db`)** (jumlah Proyek, Tugas, Akun, Audit Log), manajemen akun dengan status PIN **`Terenkripsi (scrypt)`**, riwayat Audit Log aktivitas, dan tombol **Reset Data Demo**. |
| 10 | [`10-login-role-modal.png`](./10-login-role-modal.png) | **Modal Login & Role Switcher Cepat** (`Admin` / `Super Admin`) dengan catatan verifikasi PIN server-side menggunakan hash `scrypt`. |
| 11 | [`11-tampilan-mobile-pwa.png`](./11-tampilan-mobile-pwa.png) | **Tampilan Mobile PWA (390 × 844 px)** dengan header responsif yang rapi (logo, badge role singkat `SUPER`/`ADMIN`, tombol Login, dan tombol `Install` tidak terpotong). |

---

## 3. Sistem Warna Ocean Cyan

| Token | Kode Hex | Penggunaan |
| --- | --- | --- |
| `bg-hero-grid` | `#F5FBFD` | Latar hero dengan micro-grid `20px × 20px` |
| `bg-section-cyan` | `#0E7490` | Blok fitur bawah, tombol utama, bingkai AI Prompt Bar, dan header laporan |
| `bg-card-mist` | `#ECFEFF` | Kartu fitur, panel sorotan lembut, dan badge informasi |
| `accent-aqua` | `#67E8F9` | Aksen bukit piksel, awan, shadow piksel, dan dekorasi |
| `pixel-outline-abyss` / `ink-primary` | `#083344` | Garis tepi piksel, teks utama, dan bayangan tegas |
| Status Selesai | `#10B981` | Task Done & proyek selesai |
| Status In Progress | `#0E7490` | Proyek & tugas berjalan |
| Status Review / Pending | `#F59E0B` | Review & deadline dekat |
| Status Overdue / Blocker | `#EF4444` | Tugas terlambat & risiko tinggi |

---

## 4. Ringkasan Database SQLite

- **Engine**: SQLite via `better-sqlite3` (mode `WAL`, `foreign_keys = ON`)
- **Lokasi File Default**: `data/lvaraerp.db` (dapat diatur lewat `SQLITE_DB_PATH` di `.env.local`)
- **Tabel Utama**: `projects`, `tasks`, `users`, `kop_surat`, `audit_logs`, `sessions`
- **Keamanan**: PIN akun disimpan sebagai hash `scrypt` (tanpa plaintext), sesi menggunakan Bearer token acak yang hanya disimpan di memori React, dan fallback `localStorage` hanya menyimpan cache tampilan offline tanpa token maupun PIN.

Panduan instalasi lengkap tersedia di [`../README.md`](../README.md).
