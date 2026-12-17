# Product Requirements Document (PRD)
## LvaraERPProjectM — Aplikasi ERP Manajemen Proyek (PWA)

* **Nama Produk:** LvaraERPProjectM
* **Versi Dokumen:** 1.0
* **Bahasa Aplikasi:** Bahasa Indonesia
* **Platform:** Web & Progressive Web App (bisa dipasang di HP Android/iOS dan Komputer)

---

## 1. Ringkasan Produk
**LvaraERPProjectM** adalah aplikasi manajemen proyek bisnis (*Project Management ERP*) yang membantu tim merencanakan, mencatat, memperbarui, dan memantau seluruh proyek serta tugas harian (*CRUD*) secara terpusat—mulai dari jadwal *deadline*, pembagian beban kerja tim, hingga pengawasan anggaran (*budget*).

Dilengkapi fitur **Custom Kop & Logo Laporan**, setiap laporan PDF maupun Excel yang diunduh otomatis menampilkan logo resmi perusahaan, alamat, kontak, NPWP, dan kolom tanda tangan penanggung jawab. Sebagai **PWA (Progressive Web App)**, aplikasi ini dapat dipasang langsung ke layar utama ponsel atau komputer.

---

## 2. Masalah Bisnis yang Diselesaikan
1. **Deadline proyek sering terlewat:** Tanpa pemantauan progres dan prioritas secara langsung, keterlambatan baru disadari saat batas waktu sudah dekat.
2. **Pembengkakan biaya (*overbudget*):** Sulit membandingkan anggaran awal dengan biaya aktual yang sudah terpakai selama proyek berjalan.
3. **Beban kerja tim tidak merata:** Sebagian anggota tim kewalahan dengan terlalu banyak tugas, sementara yang lain masih memiliki ruang kerja.
4. **Laporan progres untuk klien/manajemen memakan waktu:** Tim harus menyusun ulang file Excel atau PDF secara manual untuk menambahkan logo, kop surat, dan tanda tangan resmi.

---

## 3. Peran Pengguna & Hak Akses (2 Level User)

| Aktivitas / Hak Akses | Admin Proyek | Super Admin |
| :--- | :---: | :---: |
| Menambah, melihat & mengubah proyek (*Create/Read/Update*) | ✅ | ✅ |
| Mengelola tugas harian (*Kanban Board / Task CRUD*) | ✅ | ✅ |
| Melihat Dashboard Analitik & progres anggaran | ✅ | ✅ |
| Mengunduh laporan Excel & PDF ber-kop & logo resmi | ✅ | ✅ |
| Menghapus proyek utama secara permanen (*Delete*) | ❌ | ✅ |
| Mengatur & mengubah **Custom Kop & Logo Laporan** | ❌ (Lihat saja) | ✅ |
| Mengubah batas anggaran proyek yang dikunci | ❌ | ✅ |
| Mengelola akun pengguna (Admin & Super Admin) | ❌ | ✅ |
| Melihat riwayat aktivitas lengkap (*Audit Log*) | ❌ | ✅ |

---

## 4. Fitur Utama & Analitik
* **Asisten Perintah Pintar (AI Prompt Bar):** Ketik perintah dalam bahasa biasa (contoh: *"Buat proyek Redesign Web deadline 30 hari budget 40jt"*), dan sistem langsung menyiapkan draf proyek baru.
* **Dashboard Analitik Proyek Mendalam:**
  * **6 Indikator Utama (KPI):** Proyek aktif, tingkat penyelesaian (%), ketepatan waktu (*On-Time Delivery %*), realisasi anggaran (%), tugas terlambat (*overdue*), dan total jam kerja.
  * **Grafik Status Tugas & Budget vs Aktual:** Memudahkan evaluasi progres serta efisiensi biaya tiap proyek.
  * **Beban Kerja Tim & Produktivitas Mingguan:** Memantau distribusi tugas dan kecepatan penyelesaian tim dari minggu ke minggu.
* **Pengaturan Custom Kop & Logo Laporan:** Unggah logo perusahaan, isi nama usaha, alamat, kontak, NPWP, dan kolom tanda tangan dengan pratinjau langsung (*live preview*).
* **Export Laporan Instan:** Unduh ke **Excel (`.xlsx`)** multi-lembar dan **PDF (`.pdf`)** resmi ber-kop & logo siap cetak.

---

## 5. Ukuran Keberhasilan Produk
* Tingkat ketepatan waktu penyelesaian proyek (*On-Time Delivery*) meningkat menjadi **≥ 90%**.
* Penyimpangan anggaran proyek (*budget variance*) terkendali di bawah **5%**.
* Waktu pembuatan laporan progres proyek ber-kop resmi turun menjadi **kurang dari 3 menit**.