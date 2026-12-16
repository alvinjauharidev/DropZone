<div align="center">

# Dropzone

### Clipboard Visual untuk Chrome

Seret, tempel, dan kelola gambar kamu — semuanya lokal, tanpa cloud.

[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-a3e635?style=for-the-badge&logo=googlechrome&logoColor=white)](https://github.com/malvinjauhari/DropZone)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285f4?style=for-the-badge)](https://developer.chrome.com/docs/extensions/mv3/)
[![Lisensi](https://img.shields.io/badge/Lisensi-MIT-blue?style=for-the-badge)](LICENSE)
[![Versi](https://img.shields.io/badge/Versi-1.1.0-a3e635?style=for-the-badge)](https://github.com/malvinjauhari/DropZone)
[![English](https://img.shields.io/badge/English-README-blue?style=for-the-badge&logo=googletranslate)](README.md)

</div>

---

## Apa itu Dropzone?

Dropzone adalah ekstensi Chrome ringan yang mengubah browser kamu menjadi **clipboard visual**. Seret gambar, tempel dari clipboard, atau pilih file — semuanya disimpan lokal di browser menggunakan IndexedDB. Tanpa server, tanpa cloud, tanpa daftar akun.

---

## Fitur

| Fitur | Deskripsi |
|---|---|
| **Drag & Drop** | Seret gambar langsung ke popup atau dashboard |
| **Tempel Clipboard** | Tempel gambar dengan `Ctrl+V` di mana saja |
| **Pilih File** | Pilih satu atau beberapa file gambar |
| **Galeri Dashboard** | Galeri penuh responsif dengan tata letak grid kartu |
| **Preview Lightbox** | Preview gambar layar penuh dengan metadata (ukuran, dimensi, tanggal) |
| **Multi-Select** | Pilih beberapa gambar untuk download atau hapus massal |
| **Salin ke Clipboard** | Salin gambar apa pun ke clipboard sebagai PNG |
| **Auto Download** | Opsi auto-download gambar ke folder lokal |
| **Jendela Mengambang** | Buka sebagai jendela Chrome terpisah yang bisa diubah ukurannya |
| **Sinkron Real-Time** | Popup dan dashboard tetap sinkron via BroadcastChannel |
| **Notifikasi Toast** | Feedback instan untuk setiap aksi |
| **Maks 25 MB** | Mendukung gambar resolusi tinggi |

---

## Tech Stack

| Layer | Teknologi |
|---|---|
| Platform | Chrome Extension (Manifest V3) |
| Bahasa | Vanilla JavaScript (ES6+) |
| Penyimpanan | IndexedDB (unlimited) |
| Styling | CSS kustom dengan design system |
| Ikon | Font Awesome 6.5 |

**Tanpa dependensi.** Tanpa npm, tanpa bundler, tanpa framework — murni browser API.

---

## Instalasi

1. Buka **Chrome** dan kunjungi `chrome://extensions/`
2. Aktifkan **Developer mode** (toggle di pojok kanan atas)
3. Klik **Load unpacked**
4. Pilih folder proyek **Pastein**
5. Klik ikon ekstensi di toolbar kamu untuk mulai

> Membutuhkan Chrome 88+ dengan dukungan Manifest V3.

---

## Cara Penggunaan

### Mode Popup
Klik ikon ekstensi untuk membuka popup dropzone. Seret, tempel, atau pilih gambar. 6 gambar terbaru ditampilkan sebagai thumbnail.

### Mode Dashboard
Klik **Buka Dashboard** untuk meluncurkan galeri penuh di tab baru dengan:
- Grid kartu responsif
- Preview lightbox
- Multi-select untuk aksi massal
- Panel pengaturan

### Jendela Mengambang
Gunakan tombol **jendela mengambang** untuk membuka Dropzone sebagai jendela terpisah yang bisa diubah ukurannya dan selalu di atas.

---

## Izin

| Izin | Tujuan |
|---|---|
| `unlimitedStorage` | Menyimpan gambar tanpa batas di IndexedDB |
| `clipboardWrite` | Menyalin gambar kembali ke clipboard |
| `downloads` | Mengunduh gambar ke filesystem lokal |

---

## Struktur Proyek

```
DropZone/
├── manifest.json       # Manifest Chrome Extension
├── popup.html          # UI popup ekstensi
├── popup.js            # Logika popup & event handler
├── dashboard.html      # Halaman galeri penuh
├── dashboard.js        # Logika galeri, lightbox, multi-select
├── db.js               # Layer IndexedDB, sinkron, utilitas
├── style.css           # Design system & semua gaya UI
└── icons/              # Ikon ekstensi (16-512px)
```

---

## Pengembangan

Tidak perlu build step. Edit file langsung dan reload ekstensi dari `chrome://extensions/`.

### Pengembangan Lokal

```bash
# Clone repo
git clone https://github.com/malvinjauhari/DropZone.git

# Load di Chrome
# 1. Buka chrome://extensions/
# 2. Aktifkan Developer mode
# 3. Klik "Load unpacked"
# 4. Pilih folder yang sudah di-clone
```

### Ikhtisar Codebase

- **`db.js`** — Wrapper IndexedDB dengan operasi CRUD, sinkron BroadcastChannel, manajemen pengaturan, dan utilitas formatter
- **`popup.js`** — Penanganan event popup untuk drag/drop, paste, input file, pengaturan, dan tampilan gambar terbaru
- **`dashboard.js`** — Rendering galeri, modal lightbox, mode multi-select, operasi massal, dan modal pengaturan
- **`style.css`** — Design system lengkap dengan tema gelap, glassmorphism, grid responsif, dan animasi

---

## Design System

| Token | Nilai | Kegunaan |
|---|---|---|
| Background | `#0f172a` | Permukaan gelap dasar |
| Aksen | `#a3e635` | Aksi utama & highlight |
| Bahaya | `#ef4444` | Hapus & aksi destruktif |
| Surface | `#1e293b` | Kartu & elemen terangkat |
| Border | `#334155` | Pemisah & garis tepi |

---

## Kontribusi

Kontribusi sangat diterima! Jangan ragu untuk membuka issue atau submit pull request.

1. Fork repository
2. Buat branch fitur (`git checkout -b feature/fitur-luar-biasa`)
3. Commit perubahan kamu (`git commit -m 'Tambah fitur luar biasa'`)
4. Push ke branch (`git push origin feature/fitur-luar-biasa`)
5. Buka Pull Request

---

## Lisensi

Proyek ini dilisensikan di bawah Lisensi MIT. Lihat file [LICENSE](LICENSE) untuk detailnya.

---

<div align="center">

**Dibuat dengan sepenuh hati di Indonesia**

[![GitHub](https://img.shields.io/badge/GitHub-malvinjauhari-181717?style=for-the-badge&logo=github)](https://github.com/malvinjauhari)

</div>
