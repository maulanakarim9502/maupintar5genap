# Dunia Belajar Kotak — MauPintar Kelas 5

Platform belajar interaktif dan ujian ketat **SD/MI Kelas 5 Semester Genap** (Kurikulum Merdeka Fase C, konteks lokal Kecamatan Porong, Sidoarjo, Jawa Timur).

## Fitur Utama

- **9 Mata Pelajaran Lengkap (36 Bab)**: PAI, Pendidikan Pancasila, Bahasa Indonesia, Matematika, IPAS, PJOK, Seni Rupa, Bahasa Inggris, dan Bahasa Jawa — total **720 soal Pilihan Ganda** (20/bab, kunci A/B/C/D seimbang) dan **360 soal Uraian** (10/bab, total skor 100).
- **Mode Ujian Lockdown Ketat**:
  - Layar penuh wajib (*Fullscreen API*), *Keyboard Lock API*, *Screen Wake Lock*, penekanan notifikasi dalam aplikasi, dan watermark dinamis anti-tangkapan layar.
  - Memantau pindah tab, kehilangan fokus jendela, keluar layar penuh, split-screen/floating window, tombol Back, klik kanan, salin-tempel, `PrintScreen`, dan pintasan keyboard terlarang.
  - Pelanggaran otomatis **mengunci perangkat** (tahan refresh via `localStorage`) hingga dibuka guru dengan sandi rahasia, sekaligus **mengacak ulang soal & opsi jawaban** untuk pengerjaan berikutnya.
- **Deteksi Kecurangan Berbasis AI (Real-Time)**: Endpoint server `POST /api/ai/proctor` menggunakan Gemini untuk menganalisis pola aktivitas layar, kecepatan menjawab, pelanggaran, dan tangkapan kamera opsional (dengan izin eksplisit).
- **Panel Guru & Pusat Cetak A4 Terkunci Sandi**:
  - Terlindung verifikasi server-side berbasis *timing-safe salted SHA-256* dengan pembatasan percobaan gagal (*rate limiting*). Sandi guru tidak pernah ditampilkan atau disimpan dalam bentuk teks biasa di antarmuka maupun kode klien.
  - Pusat Cetak A4 ketat (`Times New Roman 11 pt`, margin `20mm 15mm 20mm 20mm`) mendukung cetak Materi, Soal PG, Soal Uraian, dan **Paket Belajar Hafalan** (lengkap dengan lembar tulis ulang bergaris dan kunci jawaban terpisah).
- **Pemandu Suara MauPintar**: Narasi bahasa Indonesia (`id-ID`) dengan subtitle sinkron; otomatis hening selama soal ujian aktif dan saat mencetak.

## Perintah Pengembangan

```bash
npm install        # Pasang dependensi
npm run dev        # Jalankan server Express + Vite di port 3000
npm run validate   # Validasi 36 bab, 1.080 soal, dan audit keamanan sandi
npm run lint       # Pemeriksaan TypeScript (tsc --noEmit)
npm run build      # Bangun bundel produksi ke dist/
npm start          # Jalankan server produksi
```

## Batasan Sandbox Browser (Penguncian Tingkat OS)

Aplikasi web berjalan di dalam sandbox browser sehingga tidak dapat mematikan tombol Home fisik atau notifikasi sistem operasi secara langsung. Untuk penguncian penuh saat ujian di ponsel/tablet:

- **Android**: Aktifkan *Screen Pinning / Sematkan Aplikasi* di Pengaturan Keamanan serta mode *Jangan Ganggu (DND)* sebelum ujian dimulai.
- **iOS / iPadOS**: Aktifkan *Guided Access / Akses Terpandu* dan mode *Fokus / Jangan Ganggu*.
- **Laptop / PC**: Gunakan *Safe Exam Browser (SEB)* atau mode kiosk browser sekolah.

## Konfigurasi Lingkungan

Lihat `.env.example` untuk variabel lingkungan:
- `GEMINI_API_KEY`: Kunci API Gemini (sisi server) untuk fitur pengawasan AI real-time.
- `TEACHER_PASSWORD_HASH` (opsional): Override hash SHA-256 bersalt (`dbk_porong_v1:<sandi>`) untuk mengganti sandi guru melalui variabel lingkungan.
