import { NAMA_PEMANDU } from '../config';

export interface VoiceScriptLine {
  id: string;
  emosi: 'ceria' | 'tenang' | 'penasaran' | 'semangat' | 'lembut';
  teks: string;
}

export const SUARA_SCRIPTS: Record<string, VoiceScriptLine[]> = {
  sambutan: [
    {
      id: 'sambutan-1',
      emosi: 'ceria',
      teks: `Halo teman-teman hebat kelas lima! Aku ${NAMA_PEMANDU}, pemandu belajarmu di Dunia Belajar Kotak.`,
    },
    {
      id: 'sambutan-2',
      emosi: 'semangat',
      teks: 'Wah, seru banget! Di sini semua mata pelajaran semester genap sudah lengkap dengan materi, hafalan, uraian, dan ujian aman.',
    },
    {
      id: 'sambutan-3',
      emosi: 'tenang',
      teks: 'Ketuk tombol Mulai Belajar untuk memilih dunia mata pelajaran, ya! Tak perlu ragu, prestasi menunggu!',
    },
  ],
  caraBelajar: [
    {
      id: 'cara-1',
      emosi: 'ceria',
      teks: 'Ayo ikuti enam langkah jitu MauPintar supaya kamu cepat hafal dan paham!',
    },
    {
      id: 'cara-2',
      emosi: 'tenang',
      teks: 'Pertama, baca materi pelan-pelan dan dengarkan penjelasannya.',
    },
    {
      id: 'cara-3',
      emosi: 'tenang',
      teks: 'Kedua, hafalkan isi kotak Hafalkan sedikit demi sedikit.',
    },
    {
      id: 'cara-4',
      emosi: 'penasaran',
      teks: 'Ketiga, tutup materi lalu tulis ulang dengan kata-katamu sendiri pada soal uraian.',
    },
    {
      id: 'cara-5',
      emosi: 'tenang',
      teks: 'Keempat, cocokkan dengan materi dan perbaiki bagian yang masih lupa.',
    },
    {
      id: 'cara-6',
      emosi: 'semangat',
      teks: 'Kelima, kerjakan latihan pilihan ganda dengan jujur tanpa bantuan AI atau buku. Keenam, ulangi sampai percaya diri! Semangat!',
    },
  ],
  pilihMapel: [
    {
      id: 'mapel-1',
      emosi: 'ceria',
      teks: 'Pilih dunia mata pelajaran yang ingin kamu pelajari hari ini! Semua mapel kelas lima semester genap sudah lengkap termasuk Seni Musik, Bahasa Jawa, dan BTQ.',
    },
  ],
  pilihBab: [
    {
      id: 'bab-1',
      emosi: 'penasaran',
      teks: 'Keren! Sekarang pilih bab atau level yang mau kamu taklukkan. Kumpulkan tiga bintang di setiap bab, ya!',
    },
  ],
  halamanMateri: [
    {
      id: 'materi-1',
      emosi: 'tenang',
      teks: 'Baca kotak Pengertian, Contoh, dan Hafalkan dengan teliti. Kamu bisa menekan tombol Bacakan Materi kapan saja.',
    },
  ],
  aturanUjian: [
    {
      id: 'ujian-1',
      emosi: 'tenang',
      teks: 'Perhatian ya, teman-teman! Kamu akan masuk Mode Ujian Aman dengan penguncian layar ketat dan pemantau kejujuran AI.',
    },
    {
      id: 'ujian-2',
      emosi: 'lembut',
      teks: 'Jangan keluar dari layar penuh, jangan pindah tab, jangan membuka aplikasi lain, dan jangan menyalin teks.',
    },
    {
      id: 'ujian-3',
      emosi: 'semangat',
      teks: 'Jika terjadi pelanggaran, layar langsung terkunci otomatis dan soal akan diacak ulang! Kerjakan dengan jujur, pasti bisa!',
    },
  ],
  pelanggaran: [
    {
      id: 'langgar-1',
      emosi: 'lembut',
      teks: 'Ups! Terdeteksi keluar dari area ujian. Sistem mengunci layar untuk menjaga kejujuran. Panggil Bapak atau Ibu Guru ya.',
    },
  ],
  hasilTinggi: [
    {
      id: 'hasil-hi',
      emosi: 'semangat',
      teks: 'Wah, hebat sekali! Nilaimu sangat tinggi dan kamu berhasil meraih tiga bintang! Pertahankan prestasimu ya!',
    },
  ],
  hasilSedang: [
    {
      id: 'hasil-mid',
      emosi: 'ceria',
      teks: 'Bagus! Kamu sudah berusaha dengan jujur. Coba baca ulang kotak Hafalkan dan pembahasan supaya nilaimu makin tinggi!',
    },
  ],
  hasilRendah: [
    {
      id: 'hasil-lo',
      emosi: 'lembut',
      teks: 'Tidak apa-apa, jangan sedih ya! Belajar memang butuh latihan. Ayo ulangi membaca materi dan menulis ulang kotak Hafalkan, lalu coba lagi!',
    },
  ],
};
