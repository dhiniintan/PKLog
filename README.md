# PKLog : Catat Jurnal PKL-mu

![Status](https://img.shields.io/badge/Status-Siap_Produksi-E85D4A?style=flat-square)
![HTML5](https://img.shields.io/badge/HTML5-Semantik-162B4D?style=flat-square)
![CSS3](https://img.shields.io/badge/CSS3-Responsive_%26_Print_A4-162B4D?style=flat-square)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla_JS-162B4D?style=flat-square)
![Hosting](https://img.shields.io/badge/Deploy-GitHub_Pages-10213E?style=flat-square)

Aplikasi web pencatat jurnal harian Praktik Kerja Lapangan (PKL) dan penyusun laporan otomatis berstandar cetak A4 bagi siswa Sekolah Menengah Kejuruan (SMK).

---

## Link Penggunaan

- **Akses Aplikasi (GitHub Pages):** `https://<username-github>.github.io/pklog/`
- **Mode Penggunaan:** Dapat diakses langsung melalui peramban (_browser_) ponsel maupun komputer tanpa perlu instalasi tambahan, serta mendukung pencetakan dokumen ke format **PDF** secara luring (_offline_).

> **Catatan:** Ganti `<username-github>` dengan nama pengguna akun GitHub tempat repositori ini di-deploy.

---

## Apa itu PKLog?

**PKLog** adalah aplikasi web _client-side_ yang dirancang untuk mendigitalisasi proses pencatatan aktivitas harian siswa selama melaksanakan Praktik Kerja Lapangan (PKL) hingga menyusunnya menjadi draf laporan akhir yang siap cetak.

Selama ini, siswa sering mengalami kendala berupa catatan harian yang tercecer, penggunaan bahasa yang kurang baku dalam uraian kegiatan, serta kesulitan mengatur format halaman saat menyusun laporan akhir. PKLog menyelesaikan masalah tersebut dengan menggabungkan buku catatan harian, asisten perapi kalimat otomatis, dan generator dokumen laporan A4 yang mengacu pada **Pedoman Penulisan Laporan PKL SMK Negeri 1 Gedangan**.

---

## Tujuan Pengembangan

1. **Mendigitalisasi Jurnal Harian:** Menyediakan sarana pencatatan kegiatan dan kendala PKL harian yang cepat, terstruktur, dan mudah diakses kapan saja melalui perangkat seluler maupun desktop.
2. **Menstandarkan Bahasa Laporan:** Membantu siswa mengonversi catatan aktivitas berbahasa sehari-hari menjadi kalimat efektif dan baku sesuai kaidah penulisan laporan formal secara otomatis.
3. **Mengotomatiskan Penyusunan Laporan A4:** Menyusun seluruh struktur laporan PKL—mulai dari halaman sampul hingga lampiran—ke dalam tata letak cetak standar kertas A4 tanpa perlu pengaturan margin dan tabel secara manual.

---

## Manfaat Aplikasi

- **Bagi Siswa PKL:**
  - Menghemat waktu dalam merekapitulasi kehadiran, jam kerja, dan uraian kegiatan bulanan.
  - Meminimalkan kesalahan format margin, penomoran halaman Romawi maupun angka, serta struktur bab laporan.
  - Memungkinkan penyuntingan teks langsung (_inline editing_) pada pratinjau lembar A4 sebelum disimpan sebagai PDF.
- **Bagi Guru Pembimbing & Sekolah:**
  - Mempermudah pemeriksaan keteraturan jurnal harian dan kesesuaian format laporan dengan pedoman akademik sekolah.
  - Memastikan kelengkapan identitas siswa, lembaga pendidikan, dan dunia kerja terdata secara sistematis.
- **Bagi Pembimbing Industri (DU/DI):**
  - Menyajikan tabel jurnal kegiatan bulanan yang rapi, jelas, dan dilengkapi kolom paraf verifikasi lapangan.

---

## Fitur Utama

- **Alur Masuk Cepat (_Onboarding_):** Tampilan sambutan singkat yang langsung mengarahkan pengguna mengisi identitas dasar untuk memulai pencatatan.
- **Manajemen Jurnal Harian (CRUD) & Statistik Otomatis:** Tambah, sunting, dan hapus catatan harian lengkap dengan kalkulasi otomatis jumlah hari aktif serta total akumulasi jam kerja.
- **Perapi Kalimat Otomatis (_Auto-Tidy_):** Mengubah kata kerja tidak baku dan singkatan teknis (seperti _setting_, _install_, _cek_, _benerin_, _yg_, _dgn_) menjadi kalimat laporan formal dalam satu ketukan, dilengkapi tombol **Urungkan (_Undo_)**.
- **Profil Terintegrasi & Kompresi Aset Gambar:** Menyimpan data diri siswa, sekolah, DU/DI, pembimbing, serta unggahan Logo Sekolah, Logo Jurusan, dan Pas Foto 3x4 yang dikompresi otomatis agar ringan di memori perangkat.
- **Generator Laporan A4 & _Inline Editing_:** Menyusun otomatis Cover Sampul, Cover Depan, Halaman Pengesahan, Identitas Peserta, Kata Pengantar, Daftar Isi, Daftar Tabel, Daftar Gambar, Bab I–V (termasuk tabel jurnal per bulan dan rekapitulasi jam), Daftar Pustaka, hingga Lampiran.
- **Cadangkan & Pulihkan Data (`.json`):** Ekspor seluruh data jurnal dan profil ke dalam berkas JSON untuk dicadangkan atau dipindahkan ke perangkat lain.
- **Tema Adaptif & Responsif:** Mendukung **Mode Terang**, **Mode Gelap**, dan **Otomatis** mengikuti sistem perangkat dengan tata letak _bottom navigation_ di ponsel serta _sidebar_ di layar lebar.

---

## Dibuat dengan Apa?

PKLog dibangun menggunakan arsitektur web statis yang ringan tanpa ketergantungan pada server maupun basis data eksternal:

| Teknologi              | Peran dalam Sistem                                                                                                                   | Keunggulan                                                                                         |
| :--------------------- | :----------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------- |
| **HTML5**              | Kerangka semantik aplikasi 4-tab (_Jurnal, Profil, Laporan, Setting_), modal dialog, dan struktur dokumen cetak A4.                  | Aksesibel, ringan, dan kompatibel di seluruh peramban modern.                                      |
| **CSS3**               | Sistem desain berbasis variabel (`:root`), efek _glassmorphism_, animasi transisi _spring_, serta aturan `@page` dan `@media print`. | Tampilan responsif lintas ukuran layar dan hasil cetak A4 presisi (`margin: 25mm 25mm 25mm 30mm`). |
| **Vanilla JavaScript** | Pengelolaan _state_, kalkulasi durasi kerja, kamus linguistik perapi kalimat, kompresi gambar `<canvas>`, dan pembangun DOM laporan. | Eksekusi instan tanpa _overhead framework_ eksternal.                                              |
| **Web Storage API**    | Penyimpanan data lokal (`localStorage`) pada peramban pengguna.                                                                      | Data tetap tersimpan aman secara luring tanpa memerlukan koneksi internet maupun biaya server.     |
| **Google Fonts**       | Tipografi _Plus Jakarta Sans_ untuk antarmuka aplikasi dan _Times New Roman_ untuk standar lembar cetak laporan.                     | Keterbacaan tinggi pada layar maupun dokumen fisik.                                                |
| **GitHub Pages**       | Layanan hosting statis untuk publikasi aplikasi web.                                                                                 | Deploy cepat, stabil, dan dapat diakses melalui tautan publik.                                     |

---

## Struktur Direktori Modular

```text
pklog/
├── index.html              # Kerangka utama halaman, modal onboarding, 4 tab & lembar cetak A4
├── assets/
│   ├── css/
│   │   └── style.css       # Design tokens, tema terang/gelap, responsif & aturan cetak A4
│   └── js/
│       └── app.js          # State management, CRUD jurnal, perapi kalimat & generator laporan
├── .nojekyll               # Konfigurasi agar GitHub Pages menyajikan file statis secara langsung
└── README.md               # Dokumentasi proyek
```

---

## Cara Menjalankan & Deploy

### Menjalankan Secara Lokal

1. Unduh atau _clone_ repositori ini ke perangkat Anda:
   ```bash
   git clone [https://github.com/](https://github.com/)<username-github>/pklog.git
   ```
2. Buka folder proyek dan jalankan berkas `index.html` langsung menggunakan peramban (_Chrome, Edge, Safari, atau Firefox_).

### Deploy ke GitHub Pages

1. Unggah seluruh struktur folder dan berkas ke repositori GitHub Anda.
2. Masuk ke menu **Settings** > **Pages** pada repositori tersebut.
3. Pada bagian **Build and deployment**, pilih sumber **Deploy from a branch**, tentukan branch `main` dan folder `/ (root)`, lalu klik **Save**.
4. Tunggu beberapa saat hingga tautan publik GitHub Pages aktif dan siap digunakan.
