# Latihan Soal

Situs gratis untuk berlatih tes kerja: perusahaan swasta, management trainee, BUMN, dan CPNS. Tanpa akun, tanpa pembayaran, tanpa pelacakan.

> Semua soal disusun sendiri untuk latihan. Tidak ada soal asli dari perusahaan atau lembaga tes mana pun, dan situs ini tidak berafiliasi dengan BKN maupun KemenPANRB.

**Buka situsnya:** https://ardianbagusan.github.io/latihansoal/

**Status: versi awal.** Yang masih perlu dikerjakan ada di bagian "Yang masih perlu dikerjakan" di bawah.

## Membuka situs

Klik dua kali `index.html`. Tidak perlu memasang apa pun.

## Isi

| Bagian | Jumlah |
|---|---|
| Jalur | Swasta, MT dan ODP, BUMN, CPNS. Jalur menentukan materi dan simulasi yang ditampilkan |
| Pelajaran | 46, dalam 9 keterampilan |
| Soal tetap | 212 |
| Jenis soal yang dibuat otomatis | 23, masing-masing dengan 3 tingkat |
| Simulasi | Enam siap pakai, tes diagnostik, dan tryout SKD CPNS |
| Rakit simulasi | Pengguna menyusun bagian, jumlah soal, dan waktu sendiri, lalu bisa membagikan tautannya |

## Struktur

```
index.html
css/  js/                 kode situs
  js/gen/                 pembuat soal otomatis, satu file per keterampilan
  js/config.js            alamat repositori untuk tombol laporan
  js/icons.js             ikon garis
content/                  EDIT DI SINI
  modules.json            daftar keterampilan dan topik yang punya pembuat soal
  jalur.json              jalur, keterampilan, dan simulasi untuk setiap jalur
  kosakata.json           bahan sinonim, antonim, analogi, dan kata berbeda
  kepribadian.json        pernyataan untuk mengenal bentuk tes kepribadian
  lessons/                satu file per keterampilan
  questions/              satu file per keterampilan
  simulations/            satu file per simulasi
  undangan.json           kata dalam undangan dan tes yang cocok
  panduan.json            panduan hari tes
  halaman.json            halaman per jenis tes dan per perusahaan, untuk mesin pencari
data/  tes/                dibuat otomatis, jangan diedit
tools/                    pembuat data dan pemeriksa
```

## Mengubah isi

1. Edit file di `content/`.
2. Jalankan `python tools/build.py`. Perlu Python 3.9 ke atas, tanpa pustaka tambahan.
3. Buka `index.html` untuk melihat hasilnya.

Build berhenti kalau ada kunci ganda, pilihan yang sama, topik tanpa pelajaran, simulasi yang kekurangan soal, kunci yang tidak merata, `check` yang tidak cocok, atau kata terlarang.

Setelah mengubah file di `js/gen/`, buka `tools/cek-generator.html` lalu tekan **Periksa**. Naikkan `VERSION` di `js/gen/base.js` kalau soal dari ID lama berubah.

## Menambah simulasi

Salin salah satu file di `content/simulations/`, ganti `id`, `title`, dan `sections`, lalu jalankan build. Jumlah di `mix` harus sama dengan `count`.

Selain bagian biasa, ada tiga jenis khusus lewat `type`: `kolom` (penjumlahan berwaktu), `memori` (menghafal lalu menjawab), dan `gaya` (bentuk tes kepribadian, tanpa nilai).

## Halaman untuk mesin pencari

Setiap entri di `content/halaman.json` menjadi satu halaman di `tes/` dengan alamat, judul, dan deskripsi sendiri. Isi `situs` dengan alamat lengkap situs, misalnya `https://nama-akun.github.io/latihan-soal/`, lalu jalankan build supaya `sitemap.xml` dan alamat kanonis ikut dibuat.

Aturan halaman perusahaan:

- Judul wajib memuat "Tidak Resmi", dan halaman wajib menyatakan soalnya bukan soal asli.
- Hanya info publik, dengan tautan sumber dan tanggal pemeriksaan. Tulis juga apa yang belum diketahui.
- Tidak ada logo. Nama perusahaan tidak boleh ada di soal, pelajaran, atau kode. Build akan berhenti kalau ada.
- Isi setiap halaman harus benar-benar berbeda, bukan halaman yang sama dengan nama yang diganti.

## Privasi

Progres disimpan di `localStorage` peramban. Tidak ada server, analitik, atau skrip dari luar.

## Yang masih perlu dikerjakan

- Daftarkan `sitemap.xml` di Google Search Console.
- Tambahkan formulir laporan di `.github/`.
- Tinjau ulang 212 soal tetap sesuai aturan isi. Soal situasi kerja, melengkapi kalimat, bacaan, dan kosakata perlu dibaca oleh orang lain.
- Periksa lagi aturan SKD tahun berjalan (terakhir diperiksa 9 November 2026).
- Uji dengan beberapa pencari kerja sungguhan.

## Ikut membantu

Lihat [CONTRIBUTING.md](CONTRIBUTING.md). Lisensi: [MIT](LICENSE).
