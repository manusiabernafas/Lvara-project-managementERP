# LvaraERPProjectM

Aplikasi web **ERP Project Management CRUD** berbahasa Indonesia berbasis **PWA (Progressive Web App)** dan database **SQLite** dengan nuansa desain **Retro Pixel-Art Ocean Cyan** (tanpa warna pink/magenta), menggunakan font **`Pixelify Sans`** dan **`Plus Jakarta Sans`**.

![Thumbnail LvaraERPProjectM](./Tampilan%20Asset/thumbnail-lvaraerpprojectm-1920x720.png)

---

## Fitur Utama

- **Beranda & AI Project Prompt Bar**: Buat draf proyek baru (nama, prioritas, estimasi anggaran, deadline, dan sub-tugas awal) otomatis dari perintah teks bahasa Indonesia, dilengkapi fallback parser lokal offline.
- **CRUD Proyek (Tabel & Grid View)**: Kelola proyek lengkap dengan Klien, Kategori, PIC/PM, Status, Prioritas, Progress (`0–100%`), Anggaran & Realisasi (`Rp`), Milestone interaktif, dan Modal Detail.
- **Papan Kanban Interaktif**: Papan 4 kolom (`To Do`, `In Progress`, `Review`, `Done`) dengan pindah status cepat, tambah, edit, dan hapus tugas.
- **Dashboard Analitik Proyek**:
  - 6 KPI Cards (*Total Proyek Aktif*, *Completion Rate %*, *On-Time Delivery %*, *Budget Utilization %*, *Task Overdue*, *Logged Hours*)
  - 5 Visualisasi SVG responsif (Status Tugas, Realisasi Budget vs Rencana, Beban Kerja Tim, Tren Velocity 6 Minggu, Breakdown Prioritas & Daftar Deadline ≤ 7 Hari).
- **Custom Kop & Logo Laporan**: Upload logo perusahaan (Base64), atur identitas perusahaan, NPWP, kota/tanggal terbit, dan tanda tangan otomatis dengan **Live Preview A4**.
- **Export Excel (`.xlsx`) & PDF (`.pdf`)**: Memakai `xlsx` (SheetJS) serta `jspdf` + `jspdf-autotable` yang otomatis memakai Kop & Logo aktif.
- **2 Role User & Keamanan Server**:
  - **Admin Proyek** (`admin`): Create/Read/Update proyek & tugas, lihat analitik, export laporan.
  - **Super Admin** (`super_admin`): Full CRUD (termasuk hapus permanen), atur Kop & Logo, ubah anggaran/realisasi, kelola akun pengguna, pantau Audit Log, dan Reset Data Demo.
- **Database SQLite + PWA Offline-First**: Data tersimpan permanen di file **`data/lvaraerp.db`** (mode `WAL`) dengan sinkronisasi cache `localStorage` untuk akses offline dan indikator `ONLINE` / `OFFLINE READY`.

---

## Prasyarat Sistem

- **Node.js** versi `18.18+` (disarankan **Node.js 20 LTS atau 22 LTS**)
- Package manager **`npm`** (atau **`bun`**)
- Build tools standar (`python3`, `make`, `g++` pada Linux; Xcode Command Line Tools pada macOS; Visual Studio Build Tools pada Windows) — diperlukan bila `better-sqlite3` perlu dikompilasi ulang untuk arsitektur perangkat Anda.

---

## How Instalasi (Cara Install & Menjalankan)

### 1. Clone atau Ekstrak Repositori

```bash
git clone <url-repositori-anda> lvaraerpprojectm
cd lvaraerpprojectm
```

### 2. Install Dependensi

```bash
npm install
```

*(Jika menggunakan Bun: `bun install`.)*

### 3. Konfigurasi Environment Variable

Salin file contoh `.env.example` menjadi `.env.local`:

```bash
cp .env.example .env.local
```

Isi variabel di dalam `.env.local`:

```env
# Opsional: API key Gemini untuk fitur AI Project Prompt Bar di server
# Jika dikosongkan, aplikasi otomatis menawarkan fallback Parser Lokal Offline
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"

# Opsional: URL aplikasi saat di-deploy
APP_URL="http://localhost:3000"

# Lokasi file database SQLite (otomatis dibuat & diisi data awal saat pertama kali diakses)
SQLITE_DB_PATH="data/lvaraerp.db"

# Aktifkan tombol cepat demo login di halaman login (set "false" saat produksi!)
DEMO_MODE="true"
```

> **Penting untuk Produksi:** Ubah `DEMO_MODE="false"` di server produksi agar endpoint quick-switch akun demo dinonaktifkan dan pengguna wajib login menggunakan Email + PIN.

### 4. Jalankan Aplikasi (Mode Pengembangan)

```bash
npm run dev
```

Buka browser ke **`http://localhost:3000`**.

Pada akses API pertama (`/api/erp/state`), aplikasi **otomatis membuat file `data/lvaraerp.db`** (lengkap dengan struktur tabel dan data awal proyek, tugas, akun demo, kop surat, dan audit log). Tidak perlu menjalankan migrasi manual.

### 5. Build & Jalankan untuk Produksi

```bash
npm run build
npm run start
```

Server akan berjalan di port `3000` (atau sesuai variabel `PORT`).

---

## Cara Install sebagai Aplikasi (PWA)

- **Desktop (Chrome / Edge):** Klik tombol **`Install Aplikasi (PWA)`** di pojok kanan atas Navbar (atau ikon install di address bar browser).
- **Android (Chrome):** Buka URL aplikasi, lalu klik **`Install`** di Navbar atau menu browser `⋮` → **Install app / Tambahkan ke layar utama**.
- **iOS (Safari):** Buka URL aplikasi di Safari, ketuk ikon **Share** → **Add to Home Screen**.

---

## Akun Login Demo

| Role | Email Demo | PIN | Hak Akses |
| --- | --- | --- | --- |
| **Admin Proyek** | `admin@lvaraerpprojectm.id` | `1111` | Create/Read/Update proyek, task & milestone, lihat analitik, export PDF/Excel. |
| **Super Admin** | `superadmin@lvaraerpprojectm.id` | `9999` | Akses penuh (Full CRUD, hapus proyek/task, ubah budget & realisasi, edit Kop & Logo, kelola akun, Audit Log, Reset Data Demo). |

> **Catatan Keamanan:** PIN pengguna disimpan di SQLite menggunakan hash **`scrypt`** (`salt:hash`) dan tidak pernah dikirim kembali ke browser. Token sesi disimpan hanya di memori React dan dikirim melalui header `Authorization: Bearer <token>`.

---

## Struktur Database SQLite

File database default berada di **`data/lvaraerp.db`** (mode `WAL`, `foreign_keys = ON`) dengan tabel:

1. **`projects`** — Data proyek ERP, klien, kategori, PIC, status, prioritas, progres, anggaran, realisasi, tanggal mulai/deadline, dan milestone JSON.
2. **`tasks`** — Tugas Kanban yang terelasi ke proyek (`project_id`), status kolom, prioritas, jam kerja, dan tenggat waktu.
3. **`users`** — Akun pengguna (`admin` / `super_admin`), jabatan, email unik, dan `pin_hash` (`scrypt`).
4. **`kop_surat`** — Konfigurasi Kop & Logo perusahaan (termasuk logo Base64 dan blok tanda tangan PDF).
5. **`audit_logs`** — Riwayat aktivitas login, create, update, delete, export, dan reset demo.
6. **`sessions`** — Token sesi Bearer sementara untuk autentikasi endpoint mutasi.

### Reset Database ke Data Awal

- Melalui UI: Login sebagai **Super Admin** → buka tab **Admin & Log** → klik **Reset Data Demo**.
- Manual melalui terminal (hentikan server terlebih dahulu):
  ```bash
  rm -f data/lvaraerp.db data/lvaraerp.db-shm data/lvaraerp.db-wal
  ```
  File database baru akan dibuat ulang secara otomatis saat aplikasi kembali diakses.

---

## Daftar Endpoint API Utama

| Method | Endpoint | Akses | Fungsi |
| --- | --- | --- | --- |
| `GET` | `/api/erp/state` | Publik (read) | Ambil data ERP (tanpa `pin`/`pin_hash`) & info ringkas SQLite. |
| `POST` | `/api/auth/login` | Publik | Login Email + PIN (verifikasi `scrypt`), mengembalikan token sesi. |
| `POST` | `/api/auth/switch-demo` | Demo Mode | Pindah role demo (nonaktif otomatis jika `DEMO_MODE="false"`). |
| `POST` | `/api/ai-project` | Publik | Generate draf proyek baru via Gemini API (`GEMINI_API_KEY` server-side). |
| `POST` | `/api/erp/projects` | Login | Tambah proyek baru (dan sub-tugas awal opsional). |
| `PUT` | `/api/erp/projects/[id]` | Login* | Perbarui proyek (*ubah `anggaran`/`realisasi` khusus Super Admin). |
| `DELETE` | `/api/erp/projects/[id]` | Super Admin | Hapus proyek beserta tugas terkait. |
| `POST` | `/api/erp/tasks` | Login | Tambah tugas Kanban baru. |
| `PUT` / `DELETE` | `/api/erp/tasks/[id]` | Login | Perbarui / hapus tugas Kanban. |
| `PUT` | `/api/erp/kop` | Super Admin | Simpan konfigurasi Kop & Logo laporan. |
| `POST` | `/api/erp/users` | Super Admin | Tambah akun Admin / Super Admin baru. |
| `PUT` / `DELETE` | `/api/erp/users/[id]` | Super Admin | Perbarui / hapus akun pengguna (blokir hapus akun sendiri). |
| `POST` | `/api/erp/audit` | Login | Catat log aktivitas export laporan. |
| `POST` | `/api/erp/reset` | Super Admin | Reset seluruh tabel SQLite ke data awal demo. |

---

## Galeri Logo, Thumbnail & Screenshot (`Tampilan Asset/`)

Seluruh aset visual tersimpan rapi di folder [`./Tampilan Asset/`](./Tampilan%20Asset/) beserta dokumentasi lengkapnya di [`./Tampilan Asset/TAMPILAN_ASSET.md`](./Tampilan%20Asset/TAMPILAN_ASSET.md):

- **Logo 1:1 dengan Nama:** [`Tampilan Asset/logo-lvaraerpprojectm-dan-nama-1x1.png`](./Tampilan%20Asset/logo-lvaraerpprojectm-dan-nama-1x1.png)
- **Logo/Emblem 1:1 tanpa Teks:** [`Tampilan Asset/logo-lvaraerpprojectm-1x1.png`](./Tampilan%20Asset/logo-lvaraerpprojectm-1x1.png)
- **Thumbnail Landscape (1920 × 720):** [`Tampilan Asset/thumbnail-lvaraerpprojectm-1920x720.png`](./Tampilan%20Asset/thumbnail-lvaraerpprojectm-1920x720.png)
- **Screenshot Tampilan (11 PNG):** `01-beranda-hero.png` hingga `11-tampilan-mobile-pwa.png`

<img src="./Tampilan%20Asset/logo-lvaraerpprojectm-dan-nama-1x1.png" alt="Logo LvaraERPProjectM 1:1 dengan Nama" width="280" />

---

## Perintah NPM

```bash
npm run dev     # Menjalankan server pengembangan Next.js
npm run build   # Membangun aplikasi untuk produksi
npm run start   # Menjalankan hasil build produksi
npm run lint    # Memeriksa kualitas kode dengan ESLint
```
