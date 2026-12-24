# Cara membantu

Kamu tidak perlu bisa memprogram. Melaporkan kunci yang salah sudah sangat membantu.

## Aturan isi

**Boleh**

- Soal yang kamu tulis sendiri dari nol.
- Pola umum yang bukan milik siapa pun, misalnya 2, 4, 8, 16.
- Fakta dari dokumen resmi, dengan tautannya.

**Tidak boleh**

- Soal tes asli, termasuk yang kamu ingat setelah ikut tes.
- Teks atau gambar dari buku, PDF, kursus, situs lain, atau tes psikologi komersial, walaupun kata-katanya sudah diubah sedikit.
- Tangkapan layar tes apa pun.
- Nama atau logo perusahaan di soal dan pelajaran. Nama hanya boleh ada di halaman persiapan yang berisi info publik.
- Data pribadi peserta.

Kalau ragu, jangan dikirim.

## Menulis soal

Tambahkan ke file keterampilan yang sesuai di `content/questions/`:

```json
{
  "id": "num-deret-0001",
  "skill": "tiu-deret",
  "difficulty": 2,
  "cat": "Deret",
  "q": "3, 5, 9, 17, 33, …",
  "opts": [
    { "t": "57", "n": "Menambah 24, padahal selisihnya selalu berlipat dua." },
    { "t": "65", "n": "Tepat: selisih 2, 4, 8, 16, lalu 32." }
  ],
  "key": 1,
  "exp": "Selisihnya berlipat dua: 2, 4, 8, 16, 32. Jadi 33 + 32 = 65.",
  "origin": "asli",
  "author": "nama-github",
  "check": { "type": "expr", "value": "33 + 32" }
}
```

- `key` dihitung dari 0. Contoh di atas memakai dua pilihan supaya singkat; pakai lima kalau memungkinkan.
- Beri catatan `n` untuk setiap pilihan, terutama alasan mengapa pilihan itu keliru.
- Isi `check` kalau jawabannya bisa dihitung.
- Pembahasan mengajarkan caranya, bukan hanya menyebut jawabannya.
- Pakai nama orang, tempat, dan data yang dibuat sendiri.
- Tulis dalam bahasa Indonesia yang sederhana, dan jangan memakai tanda pisah panjang.

Lalu jalankan `python tools/build.py`.
