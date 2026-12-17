import { SubBabData } from '../types';
import { enrichLiteracyAndKnowledge } from './literacyStimulusEnricher';

export interface SiberExtra {
  artikelPemahaman: {
    judul: string;
    paragraf: string[];
  };
  aktivitasSiber: {
    profilP5: string[];
    tugasMandiri: string[];
    tugasKelompok: string;
    perbaikan: string;
    pengayaan: string;
  };
}

const SIBER_MAP: Record<string, SiberExtra> = {
  // === 1. PAI & BUDI PEKERTI (BAB 6 - 10) ===
  'pai-b6-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Rukun Berdampingan Seperti Warga Sekampung di Porong',
      paragraf: [
        'Bayangkan suasana halaman SD saat jam istirahat. Ada teman yang berasal dari Jawa, Madura, Bali, atau daerah lain dengan kebiasaan dan ibadah masing-masing. Meski berbeda, semua tetap dapat bermain kasti, berbagi cerita, dan membersihkan kelas bersama-sama.',
        'Al-Qur’an memberi pedoman sangat jelas melalui Q.S. Ali Imran ayat 64 (mengajak pada kalimatun sawa atau titik temu kebaikan tanpa menyekutukan Allah) dan Q.S. Al-Baqarah ayat 256 ("Laa ikraaha fid-diin" — tidak ada paksaan dalam beragama). Artinya, persaudaraan sosial dijaga dengan damai, sementara keyakinan dan ibadah tetap dijalankan masing-masing tanpa saling mengganggu.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Beriman, Bertakwa kepada Tuhan YME & Berakhlak Mulia', 'Berkebinekaan Global'],
      tugasMandiri: [
        'Salinlah arti Q.S. Al-Baqarah ayat 256 potongan "Laa ikraaha fid-diin" di buku tugasmu beserta 2 contoh penerapan toleransi di sekolah.',
        'Tuliskan 3 huruf contoh bacaan Idzhar Syafawi, Ikhfa Syafawi, dan Idgham Mimi yang kamu temui saat mengaji.',
      ],
      tugasKelompok: 'Bersama 3 temanmu, susunlah poster kecil berisi 5 aturan menjaga kerukunan dan toleransi di kelas 5 agar suasana belajar selalu damai.',
      perbaikan: 'Bacalah kembali perbedaan batas toleransi sosial dan akidah pada tabel materi, lalu jelaskan arti istilah tasamuh dengan bahasamu sendiri.',
      pengayaan: 'Carilah kisah Piagam Madinah pada masa Rasulullah saw. lalu tuliskan 3 aturan kerukunan warga yang paling kamu kagumi!',
    },
  },
  'pai-b7-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Mengapa Kita Percaya Adanya Hari Akhir?',
      paragraf: [
        'Segala sesuatu di dunia ini memiliki batas waktu. Bunga mekar lalu layu, dan bangunan tua pun dapat lapuk. Itu adalah gambaran kecil bahwa kehidupan dunia bersifat sementara, dan kelak akan tiba Hari Akhir (kiamat kubra) saat seluruh alam semesta berakhir atas kehendak Allah Swt.',
        'Mempercayai Hari Akhir bukan untuk membuat kita takut bermalas-malasan, melainkan justru memotivasi kita agar berbuat baik setiap hari. Setiap amal sekecil membantu ibu, jujur saat ujian, hingga menyingkirkan duri di jalan akan ditimbang dengan sangat adil di Yaumul Mizan.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Beriman, Bertakwa kepada Tuhan YME & Berakhlak Mulia', 'Mandiri'],
      tugasMandiri: [
        'Bedakan kiamat sugra dan kiamat kubra masing-masing dengan 2 contoh peristiwa nyata.',
        'Tuliskan urutan 4 tahapan setelah hari kiamat: Yaumul Ba’ats → Yaumul Mahsyar → Yaumul Hisab → Yaumul Mizan.',
      ],
      tugasKelompok: 'Diskusikan bersama kelompokmu: mengapa amal saleh seperti jujur dan menyayangi orang tua menjadi bekal terpenting menuju Hari Akhir?',
      perbaikan: 'Hafalkan kembali arti Yaumul Ba’ats, Mahsyar, Hisab, Mizan, dan Jaza beserta artinya agar tidak tertukar.',
      pengayaan: 'Buatlah catatan "Target 3 Amal Kebaikan Harian" selama satu pekan (salat tepat waktu, membantu orang tua, dan bersedekah semampunya).',
    },
  },
  'pai-b8-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Indahnya Berteman Tanpa Pilih Kasih',
      paragraf: [
        'Pernahkah kamu melihat regu piket kelas yang cepat selesai? Rahasianya adalah kerja sama dan persaudaraan (ukhuwah) yang hangat! Dalam Islam, berteman tidak boleh memandang kaya-miskin, warna kulit, atau suku bangsa.',
        'Kita mengenal tiga lingkup persaudaraan: Ukhuwah Islamiyah (sesama Muslim), Ukhuwah Wathaniyah (sesama warga bangsa Indonesia), dan Ukhuwah Basyariyah (sesama seluruh umat manusia). Menjaga lisan agar tidak mengejek dan mudah memaafkan adalah kunci persahabatan yang awet.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Berakhlak Mulia', 'Bergotong Royong', 'Berkebinekaan Global'],
      tugasMandiri: [
        'Jelaskan arti Ukhuwah Islamiyah, Ukhuwah Wathaniyah, dan Ukhuwah Basyariyah beserta masing-masing 1 contoh sikap di sekitar Porong.',
        'Tuliskan 4 adab berteman yang baik saat jam istirahat maupun saat belajar kelompok.',
      ],
      tugasKelompok: 'Lakukan bermain peran singkat (roleplay) cara menengahi dua teman yang berselisih dengan ramah tanpa menyakiti hati.',
      perbaikan: 'Ulangi membaca perbedaan tiga macam ukhuwah dan tuliskan 2 larangan dalam berteman (ghibah/mengolok-olok).',
      pengayaan: 'Tuliskan kartu ucapan semangat atau doa kebaikan untuk teman sebangkumu sebagai wujud kasih sayang sesama sahabat!',
    },
  },
  'pai-b9-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Memaknai Ketulusan Ibadah Haji dan Kurban',
      paragraf: [
        'Setiap bulan Zulhijah, jutaan umat Islam dari seluruh dunia berkumpul di Makkah dengan mengenakan pakaian ihram putih sederhana. Hal ini mengajarkan bahwa di hadapan Allah semua manusia setara—tidak dibedakan oleh jabatan maupun kekayaan.',
        'Sementara di tanah air, umat Islam yang mampu merayakan Iduladha dengan berkurban kambing, domba, sapi, atau unta. Daging kurban dibagikan kepada fakir miskin dan tetangga—sebagian panitia di Sidoarjo kini memakai besek bambu agar lebih ramah lingkungan dan membantu pengrajin lokal.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Beriman, Bertakwa kepada Tuhan YME', 'Peduli Sosial & Lingkungan'],
      tugasMandiri: [
        'Urutkan 6 rukun haji secara tepat (Ihram → Wukuf → Tawaf Ifadah → Sa’i → Tahallul → Tertib).',
        'Hitunglah: jika ada 28 warga desa ingin berkurban sapi patungan (maksimal 7 orang per ekor), berapa ekor sapi minimal yang diperlukan?',
      ],
      tugasKelompok: 'Bandingkan syarat hewan kurban yang sah (sehat, cukup umur, tidak cacat) dalam tabel sederhana bersama kelompokmu.',
      perbaikan: 'Pelajari kembali perbedaan rukun haji (wukuf, tawaf, sa’i, tahallul) serta tanggal Hari Tasyrik (11, 12, 13 Zulhijah).',
      pengayaan: 'Wawancarai orang tuamu tentang pengalaman kegiatan pembagian daging kurban di masjid dekat rumahmu dan tuliskan 3 hikmahnya.',
    },
  },
  'pai-b10-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Belajar Kepemimpinan dari Empat Khulafaurrasyidin',
      paragraf: [
        'Setelah Nabi Muhammad saw. wafat, kepemimpinan umat diteruskan oleh empat sahabat mulia bernama Khulafaurrasyidin. Mereka memimpin bukan untuk mencari kemewahan, melainkan melayani rakyat dengan amanah dan kesederhanaan.',
        'Dari Abu Bakar As-Siddiq kita belajar kejujuran; dari Umar bin Khattab (Al-Faruq) kita belajar ketegasan dan keadilan; dari Utsman bin Affan (Dzunnurain) kita belajar kedermawanan membeli Sumur Raumah dan membukukan Mushaf Utsmani; serta dari Ali bin Abi Thalib (Babul Ilmi) kita belajar keberanian dan cinta ilmu pengetahuan.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Berakhlak Mulia', 'Bernalar Kritis'],
      tugasMandiri: [
        'Pasangkan 4 nama Khulafaurrasyidin dengan gelar dan jasa besarnya masing-masing tanpa melihat buku.',
        'Tuliskan 1 kebiasaan jujur dan adil yang dapat kamu praktikkan sebagai siswa kelas 5 di sekolah.',
      ],
      tugasKelompok: 'Susun peta konsep kecil di kertas A4 mengenai urutan masa kepemimpinan keempat khalifah dan nilai keteladanan utamanya.',
      perbaikan: 'Bacalah kembali tabel gelar dan jasa Khulafaurrasyidin agar tidak tertukar antara Abu Bakar dan Utsman dalam hal Mushaf Al-Qur’an.',
      pengayaan: 'Ceritakan kembali secara singkat kisah keteladanan Sumur Raumah Utsman bin Affan di depan keluargamu di rumah.',
    },
  },

  // === 2. PENDIDIKAN PANCASILA (BAB 3 - 4) ===
  'pp-b3-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Satu Indonesia dalam Ribuan Warna Budaya',
      paragraf: [
        'Indonesia membentang lebih dari 17.000 pulau, dari Aceh di barat hingga Papua di timur. Karena kondisi alam, pantai, dataran rendah, dan pegunungannya berbeda-beda, setiap daerah melahirkan rumah adat, tarian, bahasa, pakaian, serta kuliner khasnya sendiri.',
        'Di Sidoarjo kita memiliki Tari Banjar Kemuning, Batik Tulis Jetis, serta lontong kupang dan bandeng asap. Semua keragaman ini bukan alasan untuk saling merendahkan (etnosentrisme), melainkan kekayaan bersama yang dipersatukan oleh semboyan Bhinneka Tunggal Ika dari Kitab Sutasoma karya Mpu Tantular.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Berkebinekaan Global', 'Bergotong Royong'],
      tugasMandiri: [
        'Sebutkan masing-masing 1 contoh rumah adat, tarian daerah, dan makanan khas dari Provinsi Jawa Timur, Sumatera Barat, Aceh, Bali, dan Papua.',
        'Tuliskan 3 langkah nyata kamu sebagai pelajar kelas 5 untuk melestarikan budaya lokal Sidoarjo.',
      ],
      tugasKelompok: 'Bersama kelompok, rancanglah daftar mini-ekspo budaya Nusantara (nama daerah, pakaian/tarian, dan cara menghargai budaya teman).',
      perbaikan: 'Pelajari kembali arti semboyan Bhinneka Tunggal Ika dan bahaya sikap etnosentrisme bagi persatuan bangsa.',
      pengayaan: 'Cari tahu makna filosofi Tari Banjar Kemuning khas Sidoarjo yang menggambarkan kehidupan keluarga nelayan pesisir.',
    },
  },
  'pp-b4-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Aku Bagian dari Sidoarjo dan NKRI',
      paragraf: [
        'Tempat tinggal kita tertata rapi dalam susunan pemerintahan dari desa/kelurahan, kecamatan, kabupaten/kota, hingga provinsi sebagai bagian utuh dari NKRI. Kecamatan Porong berada di selatan Kabupaten Sidoarjo yang dijuluki "Kota Delta" karena diapit Kali Mas dan Kali Porong.',
        'Fasilitas umum seperti jalan, puskesmas, alun-alun, taman desa, dan gedung sekolah dibangun untuk dinikmati bersama. Oleh karena itu, merawat fasilitas umum, menjaga kebersihan sungai, dan ikut bergotong royong kerja bakti merupakan wujud nyata cinta tanah air dan bela negara bagi siswa SD.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Bergotong Royong', 'Berkebinekaan Global', 'Mandiri'],
      tugasMandiri: [
        'Tuliskan alamat wilayah tempat tinggalmu secara lengkap berurutan: Desa/Kelurahan → Kecamatan → Kabupaten → Provinsi → Negara.',
        'Sebutkan 4 batas wilayah Kabupaten Sidoarjo (Utara, Timur, Selatan, Barat) dengan tepat.',
      ],
      tugasKelompok: 'Buatlah daftar cek kondisi fasilitas umum di kelas/sekolah (meja, keran air, tempat sampah, perpustakaan) lalu lakukan aksi merapikannya bersama.',
      perbaikan: 'Hafalkan kembali nama pemimpin tiap tingkat pemerintahan: Gubernur, Bupati, Wali Kota, Camat, dan Kepala Desa/Lurah.',
      pengayaan: 'Amati 1 contoh kegiatan gotong royong (kerja bakti/sambatan) di lingkungan RT/RW tempat tinggalmu dan catat manfaat sosialnya.',
    },
  },

  // === 3. BAHASA INDONESIA (BAB 5 - 8) ===
  'bi-b5-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Cerdas Memilah Fakta dan Opini di Dunia Digital',
      paragraf: [
        'Saat berselancar di internet atau melihat iklan camilan daerah di papan reklame, kita sering membaca kata pendek seperti SDN, KTP, puskesmas, atau posyandu. Singkatan dilafalkan huruf per huruf, sedangkan akronim dilafalkan layaknya kata biasa seperti daring, luring, dan surel.',
        'Sebagai warga dunia yang cakap digital, kita juga harus cermat memisahkan fakta (data nyata yang dapat dibuktikan, seperti harga dan berat bersih) dengan opini (kalimat pujian seperti "paling enak sedunia"). Saat menulis surel tugas ke guru, gunakan bahasa sopan serta jangan pernah membagikan kata sandi kepada siapa pun.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Bernalar Kritis', 'Mandiri'],
      tugasMandiri: [
        'Kumpulkan 4 contoh singkatan dan 4 contoh akronim dari koran, brosur, atau papan nama di sekitar Porong.',
        'Tulislah draf surel (email) santun di buku tulis untuk menanyakan jadwal pengumpulan tugas kepada wali kelasmu.',
      ],
      tugasKelompok: 'Bawalah 1 gambar iklan produk makanan/kerajinan, lalu lingkari bagian mana yang berupa fakta dan bagian mana yang berupa opini.',
      perbaikan: 'Latih kembali aturan penulisan singkatan resmi EYD V (Yth., dkk., hlm., Rp15.000,00) agar tidak salah tanda titik dan spasi.',
      pengayaan: 'Susunlah poster mini "5 Aturan Aman Anak Indonesia Berinternet" bersama orang tuamu di rumah.',
    },
  },
  'bi-b6-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Menulis Rapi dengan EYD saat Mengenal Nusantara',
      paragraf: [
        'Ketika berkunjung ke tempat bersejarah seperti Museum Mpu Tantular di Buduran atau Candi Pari di Porong, kita membaca brosur wisata, papan petunjuk larangan, dan pengumuman resmi. Untuk menggali informasi cepat dari brosur, kita dapat memakai teknik memindai (scanning) dan kata tanya ADIKSIMBA.',
        'Menulis nama geografis yang diikuti nama diri harus menggunakan huruf kapital (Sungai Porong, Pulau Madura). Sebaliknya, kata "sungai" tanpa nama tempat serta nama jenis makanan seperti "gula jawa" dan "jeruk bali" tetap ditulis menggunakan huruf kecil.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Berkebinekaan Global', 'Kreatif'],
      tugasMandiri: [
        'Perbaiki 5 kalimat yang huruf kapitalnya masih salah, lalu tuliskan kembali dengan EYD V yang rapi.',
        'Buatlah 1 teks pengumuman kegiatan piket akbar sekolah lengkap dengan hari, tanggal, waktu, tempat, dan sasaran pembaca.',
      ],
      tugasKelompok: 'Rancanglah brosur lipat 2 halaman tentang wisata sejarah lokal Sidoarjo (Candi Pari atau Museum Mpu Tantular) lengkap dengan informasi ADIKSIMBA.',
      perbaikan: 'Tinjau ulang aturan penulisan bilangan di awal kalimat dan penulisan nilai mata uang rupiah (Rp25.000,00).',
      pengayaan: 'Bacalah pengumuman lomba kebersihan kelas dengan lafal dan intonasi lantang seolah menjadi pembawa acara sekolah.',
    },
  },
  'bi-b7-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Mengungkap Masalah Bumi Lewat Teks Eksposisi',
      paragraf: [
        'Mengapa setelah hujan deras terkadang selokan meluap? Karena aliran air tersumbat oleh sampah plastik! Hubungan sebab-akibat seperti ini membentuk kalimat majemuk bertingkat dengan kata hubung karena, sebab, sehingga, atau akibatnya.',
        'Dalam Bab Sayangi Bumi, kita juga melatih membaca sekilas (skimming) untuk menemukan ide pokok, mengenali makna awalan pe-an (proses, tempat, hasil) termasuk aturan peluluhan K-T-S-P, lalu menuliskan gagasan kepedulian lingkungan dalam teks eksposisi yang dilengkapi alasan dan fakta meyakinkan.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Berakhlak Mulia terhadap Alam', 'Bernalar Kritis'],
      tugasMandiri: [
        'Buatlah 3 kalimat majemuk bertingkat sebab-akibat bertema menjaga Sungai Porong.',
        'Kelompokkan 6 kata berimbuhan pe-an (penghijauan, pelabuhan, pemandangan, pemotongan, perumahan, penulisan) ke dalam makna proses, tempat, atau hasil.',
      ],
      tugasKelompok: 'Bacalah artikel pendek tentang daur ulang sampah, temukan ide pokok tiap paragraf, lalu rangkai menjadi ringkasan satu paragraf bersama teman.',
      perbaikan: 'Latih kembali aturan peluluhan huruf K-T-S-P pada imbuhan pe-an (sapu → penyapuan, tulis → penulisan, potong → pemotongan).',
      pengayaan: 'Tulislah teks eksposisi sepanjang 3 paragraf (Tesis – Argumentasi – Penegasan Ulang) mengajak teman membawa tumbler ke sekolah.',
    },
  },
  'bi-b8-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Berani Berbicara Santun & Tolak Perundungan',
      paragraf: [
        'Setiap anak berhak merasa aman dan dihargai di sekolah. Mengejek teman, memberi julukan buruk, atau mengucilkan seseorang—baik langsung maupun lewat pesan daring—termasuk tindakan perundungan (bullying) yang harus dihentikan bersama.',
        'Melalui pantun nasihat bersajak a-b-a-b, kalimat saran yang santun ("sebaiknya", "alangkah baiknya"), serta pidato yang runtut (Pembukaan – Isi – Penutup), siswa kelas 5 dilatih berani menyuarakan kebaikan dengan bahasa Indonesia yang tertib dan menyejukkan.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Bergotong Royong', 'Kreatif', 'Berakhlak Mulia'],
      tugasMandiri: [
        'Ciptakan 1 bait pantun nasihat bersajak a-b-a-b (8–12 suku kata/baris) tentang persahabatan atau rajin belajar.',
        'Susunlah 4 kalimat menggunakan awalan ter- dengan makna berbeda (paling, tidak sengaja, dapat di-, dan keadaan).',
      ],
      tugasKelompok: 'Tulislah naskah pidato singkat berdurasi 2 menit bertema "Sekolah Ramah Tanpa Perundungan" lalu latihkan pembawaannya secara bergantian.',
      perbaikan: 'Pastikan penggunaan tanda koma (,) tepat setelah konjungsi antarkalimat di awal kalimat seperti "Namun," dan "Oleh karena itu,".',
      pengayaan: 'Tampilkan pidato singkatmu di hadapan orang tua atau kelompok belajarmu dengan suara lantang, jelas, dan kontak mata ramah.',
    },
  },

  // === 4. MATEMATIKA (BAB 5 - 9) ===
  'mtk-b5-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Mengapa Rumus Segitiga Memakai Setengah (½)?',
      paragraf: [
        'Pernahkah kamu memotong kertas persegi panjang tepat sepanjang garis diagonalnya? Kamu akan mendapatkan dua buah segitiga yang sama persis! Itulah alasan mengapa luas satu segitiga selalu tepat setengah dari luas persegi panjang atau jajargenjang (L = ½ × a × t).',
        'Hal terpenting yang wajib diingat saat menghitung luas bangun datar adalah alas (a) dan tinggi (t) harus SELALU saling tegak lurus membentuk sudut siku-siku 90°. Untuk bangun datar gabungan berbentuk rumah atau huruf L, pecahlah (dekomposisi) menjadi bangun sederhana lalu jumlahkan luasnya.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Bernalar Kritis', 'Mandiri'],
      tugasMandiri: [
        'Hitunglah luas buku tulismu sendiri dengan mengukur panjang dan lebarnya memakai penggaris (satuan cm²).',
        'Kerjakan 3 soal cerita mencari luas tambak persegi panjang, layar segitiga, dan layang-layang lengkap dengan rumus serta satuannya.',
      ],
      tugasKelompok: 'Potonglah kertas origami menjadi jajar genjang dan segitiga, lalu susun ulang untuk membuktikan rumus luasnya bersama teman sebangkumu.',
      perbaikan: 'Hafalkan kembali 6 rumus luas bangun datar serta latihan soal kebalikan (mencari alas atau tinggi bila luasnya sudah diketahui).',
      pengayaan: 'Rancanglah gambar denah taman sekolah gabungan dari persegi panjang dan trapesium beserta ukuran dan perhitungan total luasnya.',
    },
  },
  'mtk-b6-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Membaca Busur Derajat Tanpa Salah Skala',
      paragraf: [
        'Sudut terbentuk saat dua sinar garis bertemu di satu titik pangkal. Di sekitar kita banyak sekali sudut: pojok buku tulis membentuk sudut siku-siku (90°), atap rumah membentuk sudut lancip (< 90°) atau tumpul (> 90°), dan permukaan meja datar membentuk sudut lurus (180°).',
        'Kesalahan paling sering saat memakai busur derajat adalah membaca skala luar dan skala dalam secara terbalik! Tips mudahnya: pastikan pusat busur tepat di titik sudut, garis dasar berhimpit dengan angka 0°, lalu ikuti deretan angka yang dimulai dari 0° sampai berhimpit dengan kaki sudut kedua.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Bernalar Kritis', 'Mandiri'],
      tugasMandiri: [
        'Ukurlah 4 sudut benda di sekitarmu (pojok meja, penggaris segitiga, gunting terbuka, jam dinding) memakai busur derajat.',
        'Gambarlah sudut lancip 50°, sudut siku-siku 90°, dan sudut tumpul 125° secara tepat di buku berpetak.',
      ],
      tugasKelompok: 'Amati jarum jam dinding pukul 02.00, 04.00, dan 05.00, lalu hitung besar sudut terkecilnya (ingat 1 langkah jam = 30°).',
      perbaikan: 'Latih membaca skala nol pada busur derajat dari arah kanan maupun kiri agar tidak tertukar antara 60° dan 120°.',
      pengayaan: 'Hitunglah besar sudut terkecil jarum jam pada pukul 03.30 (perhatikan pergerakan jarum pendek di antara angka 3 dan 4!).',
    },
  },
  'mtk-b7-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Membedah Sifat Unik Segitiga dan Segiempat',
      paragraf: [
        'Mengapa persegi dapat disebut sebagai persegi panjang yang istimewa, tetapi tidak semua persegi panjang bisa disebut persegi? Karena persegi memenuhi semua sifat persegi panjang (4 sudut siku-siku, 2 pasang sisi sejajar) ditambah satu keistimewaan: keempat sisinya sama panjang!',
        'Memahami ciri panjang sisi, kesejajaran sisi, besar sudut, simetri lipat, dan sifat diagonal (apakah sama panjang atau berpotongan tegak lurus) membantu kita membedakan bangun belah ketupat, layang-layang, jajargenjang, dan trapesium dengan sangat cepat dan tepat.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Bernalar Kritis', 'Kreatif'],
      tugasMandiri: [
        'Buatlah tabel checklist sifat sisi, sudut, dan diagonal untuk persegi, belah ketupat, layang-layang, dan trapesium.',
        'Tentukan jenis segitiga dengan besar sudut: (a) 60°, 60°, 60°; (b) 90°, 45°, 45°; (c) 110°, 40°, 30°.',
      ],
      tugasKelompok: 'Gunakan lidi atau sedotan berbeda ukuran untuk membentuk segitiga sama sisi, sama kaki, dan sembarang, lalu ukur besar sudutnya.',
      perbaikan: 'Ingat sifat mutlak jumlah ketiga sudut dalam segitiga = 180°, dan jumlah keempat sudut segiempat = 360°.',
      pengayaan: 'Buktikan dengan melipat kertas persegi bahwa persegi memiliki 4 simetri lipat sedangkan persegi panjang hanya 2 simetri lipat.',
    },
  },
  'mtk-b8-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Bercerita Melalui Data, Piktogram, dan Diagram Batang',
      paragraf: [
        'Bayangkan petugas UKS ingin mengetahui buah kesukaan 35 siswa kelas 5. Jika ditulis berderet sebagai daftar acak, datanya sulit dibaca. Namun bila dirapikan ke tabel frekuensi (memakai turus), piktogram (gambar mewakili jumlah tertentu), atau diagram batang, kita langsung melihat mana yang terbanyak dalam sekejap!',
        'Rahasia ketelitian membaca piktogram terletak pada KETERANGAN SKALA di bagian bawah. Jika satu gambar ikan bandeng mewakili 10 kg panen tambak, maka 4 gambar utuh dan 1 setengah gambar berarti (4 × 10) + 5 = 45 kg.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Bernalar Kritis', 'Bergotong Royong'],
      tugasMandiri: [
        'Kumpulkan data usia atau bulan lahir 10 anggota keluarga/teman, buat tabel turus dan frekuensinya.',
        'Gambarlah diagram batang vertikal rapi berdasarkan data tabel nilai atau hobi pada kertas berpetak.',
      ],
      tugasKelompok: 'Lakukan survei cepat makanan khas Sidoarjo favorit (bandeng presto, lontong kupang, sate kerang, ote-ote porong) pada 15 teman lalu sajikan dalam piktogram skala 1 gambar = 2 siswa.',
      perbaikan: 'Latih kembali membaca tinggi batang pada sumbu tegak berskala kelipatan 5 atau 10 dan menghitung selisih data tertinggi dan terendah.',
      pengayaan: 'Tuliskan 3 kalimat kesimpulan analisis (terbanyak, tersedikit, jumlah total, dan selisih) dari diagram batang panen tambak Sidoarjo.',
    },
  },
  'mtk-b9-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Menguasai Bilangan Besar hingga Satu Juta',
      paragraf: [
        'Dalam kehidupan nyata—seperti melihat harga sepeda, biaya daftar lomba, atau jumlah penduduk Kabupaten Sidoarjo—kita sering bertemu bilangan ratusan ribu hingga 1.000.000. Kunci memahaminya adalah membaca per kelompok tiga angka dari belakang (satuan–puluhan–ratusan, lalu ribuan–puluh ribuan–ratus ribuan).',
        'Saat membandingkan dua bilangan, periksa dulu jumlah digitnya; jika sama banyak, bandingkan dari angka paling kiri (nilai tempat terbesar). Dekomposisi bilangan juga sangat berguna saat menghitung uang belanja Rp275.500 secara cepat!',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Mandiri', 'Bernalar Kritis'],
      tugasMandiri: [
        'Tuliskan lambang dan nama bilangan: (a) 408.750, (b) 912.005, dan (c) dekomposisi 634.280 menurut nilai tempatnya.',
        'Urutkan harga 4 perlengkapan sekolah dari yang paling murah hingga paling mahal menggunakan tanda < dan >.',
      ],
      tugasKelompok: 'Bermain peran "Kasir Toko Buku Porong": susun kombinasi lembar uang pecahan Rp100.000, Rp50.000, Rp20.000, Rp10.000, dan Rp5.000 untuk membayar belanjaan Rp385.000.',
      perbaikan: 'Gunakan tabel nilai tempat (Jutaan | Ratus Ribuan | Puluh Ribuan | Ribuan | Ratusan | Puluhan | Satuan) untuk mengecek angka nol di tengah bilangan.',
      pengayaan: 'Cari tahu jumlah penduduk Kabupaten Sidoarjo dari data terbaru dan tuliskan nama bilangannya dengan ejaan bahasa Indonesia yang benar.',
    },
  },

  // === 5. IPAS (BAB 5 - 8) ===
  'ipas-b5-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Pabrik Canggih Bernama Tubuh Manusia',
      paragraf: [
        'Setiap detik tanpa kita sadari, tubuh kita menjalankan kerja sama dua sistem hebat. Sistem pernapasan mengalirkan oksigen mulai dari hidung hingga terjadi pertukaran gas di gelembung halus alveolus dalam paru-paru dengan bantuan otot diafragma.',
        'Sementara itu, makanan seperti nasi dan ikan bandeng diolah oleh sistem pencernaan secara mekanis dan kimiawi dengan 5 zat/enzim kunci (Amilase, HCl, Pepsin, Tripsin, dan Lipase). Agar tubuh tumbuh sehat menuju masa pubertas, ikutilah panduan gizi seimbang "Isi Piringku" setiap hari!',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Mandiri', 'Beriman, Bertakwa kepada Tuhan YME & Berakhlak Mulia'],
      tugasMandiri: [
        'Gambarlah bagan alur urutan organ pernapasan dan urutan organ pencernaan lengkap dengan tanda panah.',
        'Tuliskan menu sarapan dan makan siangmu hari ini lalu evaluasi apakah sudah memenuhi prinsip Isi Piringku.',
      ],
      tugasKelompok: 'Susunlah kartu pasangan 5 enzim/zat pencernaan (Amilase, HCl, Pepsin, Tripsin, Lipase), organ penghasilnya, serta fungsinya.',
      perbaikan: 'Hafalkan perbedaan fungsi usus halus (menyerap sari makanan) dan usus besar (menyerap air dan membentuk feses).',
      pengayaan: 'Lakukan percobaan menghitung frekuensi napas selama 30 detik sebelum dan sesudah lari di tempat 1 menit, lalu jelaskan mengapa napas menjadi lebih cepat.',
    },
  },
  'ipas-b6-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Mengapa Indonesia Dijuluki Zamrud Khatulistiwa?',
      paragraf: [
        'Pada peta dunia, Indonesia tampak strategis di antara dua benua (Asia dan Australia) serta dua samudra (Hindia dan Pasifik). Wilayah lautannya amat luas (negara maritim) dan tanah vulkaniknya subur (negara agraris).',
        'Kekayaan alam ini melahirkan tiga tipe fauna unik yang dipisahkan Garis Wallace dan Weber: tipe Asiatis (barat), Peralihan (tengah seperti Komodo dan Anoa), serta Australis (timur seperti Cenderawasih). Oleh karena itu, sumber daya alam terbarukan maupun tak terbarukan harus dimanfaatkan secara bijak agar tidak punah.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Berakhlak Mulia terhadap Alam', 'Bernalar Kritis'],
      tugasMandiri: [
        'Kelompokkan 8 contoh sumber daya alam di rumahmu ke dalam SDA dapat diperbarui dan tidak dapat diperbarui.',
        'Sebutkan 5 komponen peta beserta arti warna biru, hijau, kuning, dan cokelat pada peta kenampakan alam.',
      ],
      tugasKelompok: 'Buatlah tabel pengelompokan fauna tipe Asiatis, Peralihan, dan Australis masing-masing 3 hewan beserta daerah asalnya.',
      perbaikan: 'Ingat batas garis khayal: Garis Wallace memisahkan Asiatis–Peralihan, Garis Weber memisahkan Peralihan–Australis.',
      pengayaan: 'Tuliskan laporan singkat mengapa hutan mangrove di pesisir timur Sidoarjo penting untuk mencegah abrasi pantai dan menjaga habitat kepiting/bandeng.',
    },
  },
  'ipas-b7-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Bangga Warisan Sejarah & UMKM Unggulan Sidoarjo',
      paragraf: [
        'Kecamatan Porong dan Kabupaten Sidoarjo menyimpan kebanggaan sejarah sekaligus penggerak ekonomi kreatif. Kita memiliki warisan budaya benda seperti Candi Pari dan Candi Sumur peninggalan era Majapahit serta Batik Tulis Jetis, dan warisan budaya tak benda seperti Tari Banjar Kemuning.',
        'Dalam kehidupan ekonomi, kondisi alam delta sungai mendorong lahirnya produk unggulan bandeng presto/asap, kerupuk udang, petis udang, lontong kupang, serta kerajinan tas kulit Tanggulangin. Rantai produksi, distribusi, hingga konsumsi berjalan lancar saat kita bangga membeli karya pengrajin lokal.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Berkebinekaan Global', 'Kreatif', 'Gotong Royong'],
      tugasMandiri: [
        'Bedakan warisan budaya benda dan tak benda yang ada di Kabupaten Sidoarjo dengan masing-masing 3 contoh.',
        'Tuliskan contoh nyata alur Produksi → Distribusi → Konsumsi dari satu produk UMKM di sekitar tempat tinggalmu.',
      ],
      tugasKelompok: 'Rancanglah mini-poster promosi satu produk unggulan Sidoarjo (misal Kerupuk Udang atau Tas Tanggulangin) lengkap dengan keunggulan dan cara menjaganya.',
      perbaikan: 'Pahami kembali perbedaan profesi penghasil barang (petambak, pengrajin) dan profesi di bidang jasa (guru, dokter, kurir).',
      pengayaan: 'Ajak keluargamu berdiskusi tentang sejarah singkat Candi Pari atau tradisi nyadran nelayan di pesisir Sidoarjo.',
    },
  },
  'ipas-b8-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Menyelamatkan Bumi Mulai dari Tempat Sampah Kelas',
      paragraf: [
        'Bumi tempat kita berpijak terus berubah, baik oleh faktor alam (gempa bumi, gunung meletus) maupun perbuatan manusia (membuang sampah ke sungai, membakar plastik, dan penebangan liar). Sungai Porong yang tersumbat sampah tidak hanya mencemari air, tetapi juga memicu banjir saat hujan lebat.',
        'Solusi paling nyata bagi siswa kelas 5 adalah memilah sampah organik (hijau → kompos), anorganik (kuning → daur ulang/bank sampah), dan B3 (merah → baterai/kaca berbahaya), serta menerapkan prinsip 3R (Reduce, Reuse, Recycle) setiap hari.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Berakhlak Mulia terhadap Alam', 'Bergotong Royong', 'Kreatif'],
      tugasMandiri: [
        'Catatlah sampah yang dihasilkan keluargamu selama 1 hari, lalu golongkan ke sampah organik, anorganik, atau B3.',
        'Tuliskan masing-masing 2 contoh aksi Reduce, Reuse, dan Recycle yang dapat langsung kamu lakukan di sekolah.',
      ],
      tugasKelompok: 'Lakukan aksi "Kelas Bersih 3R": cek kesiapan 3 tempat sampah terpilah kelas dan rapikan sudut tanaman di teras kelas.',
      perbaikan: 'Hafalkan perbedaan arti Reduce (mengurangi), Reuse (menggunakan ulang), dan Recycle (mendaur ulang menjadi barang baru).',
      pengayaan: 'Cari tahu cara kerja lubang resapan biopori dan bagaimana sekolah Adiwiyata mengolah daun gugur menjadi pupuk kompos.',
    },
  },

  // === 6. PJOK (BAB 5 - 9) ===
  'pjok-b5-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Kunci Aman Senam Lantai Ada pada Teknik & Matras',
      paragraf: [
        'Gerakan indah seorang pesenam lantai ternyata dibangun dari 8 pola gerak dominan: bertumpu, bergantung, keseimbangan, berpindah/tolakan, putaran, ayunan, melayang, dan mendarat. Semua anak kelas 5 dapat berlatih gerak dasar ini secara aman di sekolah.',
        'Dua kunci keselamatan terpenting: pertama, saat guling depan tempelkan dagu ke dada agar tengkuk—bukan ubun-ubun kepala—yang menyentuh matras busa empuk. Kedua, saat mendarat dari lompat kangkang, tekuk kedua lutut ringan (mengeper) agar benturan terserap aman.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Mandiri', 'Gotong Royong'],
      tugasMandiri: [
        'Tuliskan 8 pola gerak dominan senam beserta masing-masing 1 contoh gerakannya.',
        'Jelaskan secara tertulis mengapa dagu harus menempel dada saat melakukan guling depan dan lutut mengeper saat mendarat.',
      ],
      tugasKelompok: 'Praktikkan sikap keseimbangan pesawat terbang (berdiri satu kaki 10 detik) dan sikap lilin berpasangan saling mengawasi di atas matras bersama guru PJOK.',
      perbaikan: 'Ulangi membaca tahapan awalan, tolakan, melayang, dan mendarat agar urutan gerak ketangkasan senam benar-benar dikuasai.',
      pengayaan: 'Amati video pembelajaran kejuaraan senam lantai pelajar SD bersama guru dan catat pola gerak dominan apa saja yang tampak.',
    },
  },
  'pjok-b6-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Bergerak Sehat dan Kompak Mengikuti Irama',
      paragraf: [
        'Senam pagi hari Jumat di halaman sekolah terasa jauh lebih menyenangkan karena diiringi musik yang ceria! Gerak berirama memadukan langkah kaki (seperti looppas atau bijtrekpas) dan ayunan lengan secara luwes, berkesinambungan, dan tepat ketukan.',
        'Agar tubuh terhindar dari cedera otot dan kram, setiap sesi senam wajib melalui tiga tahapan berurutan: Pemanasan (5–10 menit menaikkan suhu otot), Gerakan Inti aktif, dan Pendinginan yang lambat agar denyut jantung kembali tenang.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Bergotong Royong', 'Kreatif'],
      tugasMandiri: [
        'Tuliskan tujuan pemanasan sebelum olahraga dan tujuan pendinginan setelah olahraga.',
        'Hafalkan 3 unsur utama penilaian gerak berirama: keluwesan, kesinambungan (kontinuitas), dan ketepatan irama.',
      ],
      tugasKelompok: 'Buatlah rangkaian sederhana 2 × 8 hitungan kombinasi langkah biasa/rapat dan ayunan lengan bersama kelompok senam kelasmu.',
      perbaikan: 'Pelajari kembali istilah langkah biasa (looppas) dan langkah rapat (bijtrekpas) agar tidak tertukar.',
      pengayaan: 'Pimpin pemanasan atau pendinginan ringan selama 2 menit di kelompok PJOK dengan hitungan 1–8 yang lantang.',
    },
  },
  'pjok-b7-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Teknik Renang Gaya Dada dan Aturan Selamat di Air',
      paragraf: [
        'Renang gaya dada atau gaya katak merupakan gaya renang paling populer dan aman dipelajari siswa SD karena kepala dapat terangkat jelas melihat ke depan dan gerakannya hemat tenaga. Latihan dimulai dari pengenalan air, meluncur lurus (streamline), kaki katak, lengan, lalu pernapasan.',
        'Aturan terpenting di air adalah KESELAMATAN: wajib pemanasan, berenang di kolam dangkal didampingi guru atau orang tua, memakai kacamata renang, dilarang keras berlari atau saling mendorong di tepi kolam licin, dan jangan pernah berenang di sungai berarus deras seperti Kali Porong tanpa pengamanan.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Mandiri', 'Bernalar Kritis'],
      tugasMandiri: [
        'Tuliskan 4 urutan gerak kaki renang gaya dada (tarik tumit – buka kaki – dorong melingkar – rapatkan lurus).',
        'Buatlah daftar 5 aturan keselamatan wajib sebelum dan saat berada di kolam renang.',
      ],
      tugasKelompok: 'Peragakan simulasi koordinasi tarikan lengan dan gerak ambil napas lewat mulut secara kering (di darat/lapangan) dipandu guru.',
      perbaikan: 'Ingat cara bernapas renang gaya dada: ambil napas lewat MULUT saat kepala di atas air, lalu embuskan perlahan di dalam air.',
      pengayaan: 'Pelajari teknik menolong darurat dari tepi kolam (memanggil petugas & melempar pelampung/galah, bukan melompat sembarangan).',
    },
  },
  'pjok-b8-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Ukur Kebugaranmu Lewat Denyut Nadi Sendiri!',
      paragraf: [
        'Anak kelas 5 yang bugar sanggup belajar dengan konsentrasi penuh hingga jam pulang sekolah tanpa kelelahan berlebihan. Kebugaran jasmani dilatih melalui daya tahan jantung-paru (joging, skipping, bersepeda), kekuatan otot (push-up, sit-up, squat), kelincahan (shuttle run), dan kelenturan.',
        'Cara sederhana mengecek kerja jantung adalah mengukur denyut nadi menggunakan jari telunjuk dan jari tengah (bukan ibu jari!) di pergelangan tangan atau samping leher selama 15 detik lalu dikalikan 4 untuk memperoleh denyut per menit.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Mandiri', 'Bernalar Kritis'],
      tugasMandiri: [
        'Ukurlah denyut nadimu saat duduk santai (15 detik × 4) lalu catat hasilnya di buku tugas.',
        'Pasangkan latihan push-up, sit-up, squat, shuttle run, dan mencium lutut dengan bagian otot/komponen kebugaran yang dilatih.',
      ],
      tugasKelompok: 'Lakukan pos latihan kebugaran aman (30 detik jalan cepat di tempat, 10 kali squat, peregangan bahu) lalu bandingkan nadi sebelum dan sesudah latihan.',
      perbaikan: 'Latih kembali perkalian hitung denyut nadi (hasil 15 detik × 4 atau hasil 30 detik × 2) dan hafalkan alasan tidak memakai ibu jari.',
      pengayaan: 'Susun jadwal olahraga ringan 60 menit/hari dan target jam tidur sehat (8–10 jam) selama satu minggu.',
    },
  },
  'pjok-b9-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Berani Berkata TIDAK demi Masa Depan Sehat',
      paragraf: [
        'Tubuh yang sehat adalah anugerah Tuhan yang wajib kita jaga. Rokok (termasuk rokok elektrik/vape), minuman keras beralkohol, dan penyalahgunaan NAPZA (Narkotika, Psikotropika, dan Zat Adiktif) mengancam kesehatan jantung, paru-paru, hati, serta otak kita.',
        'Rokok mengandung nikotin penyebab kecanduan, tar pemicu kanker paru, dan gas karbon monoksida yang menghambat oksigen darah. Anak kelas 5 yang cerdas dan pemberani akan menjauhi asap rokok (menolak menjadi perokok pasif), mengisi waktu dengan hobi positif, dan tegas berkata TIDAK pada ajakan buruk.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Beriman, Bertakwa kepada Tuhan YME & Berakhlak Mulia', 'Mandiri'],
      tugasMandiri: [
        'Jelaskan 3 zat berbahaya utama dalam rokok (Nikotin, Tar, Karbon Monoksida) beserta dampaknya pada tubuh.',
        'Tuliskan 2 kalimat penolakan yang tegas, sopan, dan percaya diri jika ada teman mengajak mencoba hal berbahaya.',
      ],
      tugasKelompok: 'Buatlah poster bertema "Sekolah Kita Kawasan Tanpa Rokok (KTR)" dengan pesan ajakan berolahraga dan hidup sehat.',
      perbaikan: 'Pelajari kembali perbedaan perokok aktif dan perokok pasif serta kepanjangan NAPZA beserta bahayanya.',
      pengayaan: 'Buatlah daftar 4 aktivitas positif mingguanmu (olahraga, mengaji, membaca buku, membantu orang tua) sebagai benteng pergaulan sehat.',
    },
  },

  // === 7. SENI RUPA (UNIT 7 - 12) ===
  'seni-u7-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Menata Keseimbangan dan Warna Saat Berekspresi',
      paragraf: [
        'Mengapa gambar yang rapi terasa enak dilihat mata? Rahasianya adalah prinsip keseimbangan (balance). Keseimbangan simetris menempatkan kiri-kanan sama persis seperti sayap kupu-kupu; asimetris tetap setara meski bentuk kiri-kanan berbeda; sedangkan radial memusat melingkar seperti bunga matahari.',
        'Dalam gambar ekspresif, pilihan warna juga menyampaikan perasaan kita: warna hangat (merah, jingga, kuning) memancarkan semangat dan keceriaan, sedangkan warna dingin (biru, hijau, ungu) menghadirkan ketenangan dan kesejukan alam.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Kreatif', 'Mandiri'],
      tugasMandiri: [
        'Buatlah 3 sketsa kotak kecil di buku gambar yang masing-masing menunjukkan keseimbangan simetris, asimetris, dan radial.',
        'Warnailah gambar ekspresif bertema suasana hatimu minggu ini memakai paduan warna hangat atau warna dingin.',
      ],
      tugasKelompok: 'Campurkan cat air/krayon 3 warna primer (merah, kuning, biru) berpasangan untuk membuktikan terbentuknya warna sekunder jingga, hijau, dan ungu.',
      perbaikan: 'Hafalkan kembali perbedaan warna primer vs sekunder serta arti nilai raba permukaan benda (tekstur).',
      pengayaan: 'Amati foto tampak depan Candi Pari Porong dan temukan garis sumbu simetrisnya.',
    },
  },
  'seni-u8-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Mengamati Proporsi Nyata Sebelum Menggambar Tumbuhan',
      paragraf: [
        'Bayangkan kamu menggambar tanaman bunga melati dalam pot, tetapi ukuran bunganya lebih besar daripada seluruh pot dan batangnya setebal batang kelapa! Gambar seperti itu terasa aneh karena melanggar prinsip proporsi (perbandingan ukuran yang wajar antarbagian objek).',
        'Saat menggambar objek tumbuhan dari pengamatan langsung, mulailah dengan menentukan batas komposisi di kertas, membuat sketsa pensil tipis dari pot dan batang pokok yang kokoh ke cabang serta daun yang ramping, lalu tambahkan gradasi hijau tua-muda atau arsiran gelap-terang agar tampak nyata.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Kreatif', 'Mandiri', 'Bernalar Kritis'],
      tugasMandiri: [
        'Amati satu tanaman pot di halaman rumah atau sekolahmu selama 3 menit, lalu buatlah sketsa tipisnya dengan perbandingan ukuran pot, batang, dan daun yang wajar.',
        'Tambahkan arsiran pensil atau gradasi warna pada sisi daun yang terkena cahaya dan sisi bayangan.',
      ],
      tugasKelompok: 'Pajang karya gambar tumbuhan milik kelompok di papan kelas lalu saling berikan catatan pujian dan saran sopan mengenai proporsinya.',
      perbaikan: 'Tinjau kembali perbedaan makna Proporsi (perbandingan ukuran bagian) dan Komposisi (tata letak di bidang kertas).',
      pengayaan: 'Coba gambar dua tanaman berbeda jarak (satu di depan besar, satu di belakang lebih kecil) untuk melatih kesan ruang.',
    },
  },
  'seni-u9-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Mengagumi Ragam Hias Nusantara dan Batik Jetis Sidoarjo',
      paragraf: [
        'Di kain batik, ukiran pintu kayu, hingga gerabah tanah liat Indonesia tersimpan kekayaan ragam hias (ornamen) tradisional. Ragam hias terbagi menjadi motif flora (tumbuhan), fauna (hewan), geometris (pola segitiga/lingkaran seperti tumpal dan kawung), dan figuratif (sosok manusia).',
        'Sebagai warga Sidoarjo, kita patut bangga memiliki sentra Batik Tulis Jetis yang terkenal dengan warna pesisiran cerah serta motif khas udang, bandeng, beras kutah, dan kembang tebu! Setiap 2 Oktober bangsa Indonesia memperingati Hari Batik Nasional.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Berkebinekaan Global', 'Kreatif'],
      tugasMandiri: [
        'Sebutkan 4 jenis motif ragam hias beserta asal daerahnya masing-masing (Sidoarjo, Cirebon, Papua, Jawa).',
        'Amati motif seragam batik sekolahmu lalu identifikasi unsur flora, fauna, atau geometris yang ada di dalamnya.',
      ],
      tugasKelompok: 'Susunlah kliping mini berisi 4 gambar atau sketsa motif batik Nusantara beserta keterangan makna dan asal daerahnya.',
      perbaikan: 'Hafalkan perbedaan alat canting & malam serta contoh motif geometris (kawung, parang, tumpal) agar tidak tertukar dengan motif flora.',
      pengayaan: 'Ceritakan mengapa pengrajin Batik Jetis Sidoarjo mengangkat gambar udang dan ikan bandeng ke dalam kain batik.',
    },
  },
  'seni-u10-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Menjadi Desainer Pola Ragam Hias Lewat Teknik Stilasi',
      paragraf: [
        'Bagaimana seniman mengubah bentuk ikan bandeng atau daun mangga biasa menjadi pola batik yang teratur dan memesona? Rahasianya adalah teknik stilasi—menggayakan bentuk alam agar artistik tanpa menghilangkan ciri aslinya—lalu mengisi ruang kosong dengan titik-titik atau garis halus (isen-isen).',
        'Agar pengulangan motif tidak miring atau besar sebelah, desainer membuat garis bantu kotak-kotak (grid) tipis dengan penggaris, mengulang motif pada pola beraturan, simetris, tepi/sudut, atau memusat (radial), lalu memberi warna kontras yang serasi.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Kreatif', 'Mandiri'],
      tugasMandiri: [
        'Buatlah garis bantu grid ukuran 4 cm × 4 cm secara tipis di buku gambar, lalu kreasikan pola ragam hias berulang bertema daun dan udang.',
        'Tambahkan detail isen-isen titik (cecek) dan garis lengkung halus sebelum mewarnai karyamu dengan warna kontras.',
      ],
      tugasKelompok: 'Rancanglah pembatas buku karton dengan pola ragam hias tepi dan sudut simetris untuk saling bertukar hadiah antaranggota kelompok.',
      perbaikan: 'Ingat fungsi garis grid digambar tipis saja dengan pensil agar mudah dihapus bersih setelah motif selesai ditebalkan.',
      pengayaan: 'Cobalah membuat pola memusat (radial) di dalam lingkaran piring kertas bertema bunga dan sulur tanaman air.',
    },
  },
  'seni-u11-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Menyulap Limbah Rumah Tangga Menjadi Karya 3R',
      paragraf: [
        'Setiap hari di rumah selalu ada botol air mineral kosong, tutup botol aneka warna, atau kardus sepatu bekas. Sebelum berakhir menumpuk di tempat sampah, barang bekas anorganik yang bersih dapat diolah menjadi karya seni rupa terapan tiga dimensi yang indah sekaligus berguna!',
        'Kunci berkarya dengan bahan daur ulang adalah keselamatan dan kebersihan: cuci dan keringkan botol plastik terlebih dahulu, hindari bahan berbahaya seperti pecahan kaca tajam atau kaleng bekas bahan kimia/berkarat, lalu rakit dengan rapi menerapkan prinsip 3R (Reduce, Reuse, Recycle).',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Berakhlak Mulia terhadap Alam', 'Kreatif', 'Gotong Royong'],
      tugasMandiri: [
        'Buatlah rancangan sketsa 1 karya seni terapan dari limbah rumah tangga (misal tempat pensil atau pot tanaman dari botol plastik bekas) beserta daftar alat dan bahannya.',
        'Tuliskan alasan keamanan mengapa pecahan kaca tajam dan wadah bahan kimia tidak boleh dipakai siswa SD.',
      ],
      tugasKelompok: 'Kumpulkan tutup botol plastik bersih aneka warna dari rumah, lalu susun menjadi karya mozaik dinding sederhana bertema lingkungan di atas karton bekas.',
      perbaikan: 'Pelajari kembali contoh kegiatan Reduce, Reuse, dan Recycle pada karya daur ulang limbah rumah tangga.',
      pengayaan: 'Praktikkan membuat satu tempat alat tulis dari botol plastik dan hiasan kertas/tali rami di rumah dengan pendampingan orang tua saat memotong.',
    },
  },
  'seni-u12-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Mengolah Kertas Bekas Menjadi Bubur Kertas Artistik',
      paragraf: [
        'Kertas tugas lama, koran usang, dan potongan karton tisu tidak harus dibuang sia-sia. Melalui teknik bubur kertas (pulp / paper mache) atau gulungan kertas (paper quilling), kertas bekas dapat diolah kembali menjadi topeng seni, mangkuk hias, peta timbul, atau vas pensil yang kokoh!',
        'Proses membuat bubur kertas sangat seru: sobek kertas kecil-kecil → rendam air hingga lunak → peras sebagian air → hancurkan halus dan campur lem putih (PVAc) atau lem kanji secukupnya hingga pulen → bentuk pada cetakan atau kardus → jemur hingga kering keras → amplas ringan dan warnai cat poster.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Kreatif', 'Mandiri', 'Peduli Lingkungan'],
      tugasMandiri: [
        'Tuliskan 6 langkah berurutan pembuatan karya seni bubur kertas (paper mache) dengan kalimatmu sendiri.',
        'Jelaskan mengapa air rendaman kertas harus diperas sebelum dicampur lem, serta fungsi pelapisan cat/vernis akhir.',
      ],
      tugasKelompok: 'Siapkan koran bekas dan lem putih bersama kelompok untuk melatih teknik paper mache membuat relief bunga atau topeng hias mini di atas alas kardus.',
      perbaikan: 'Ingat bahwa bubur kertas berbahan dasar kertas bekas (serat selulosa) + air rendaman + lem perekat, lalu dikeringkan sempurna di bawah sinar matahari agar tidak berjamur.',
      pengayaan: 'Rancanglah tempat pensil kokoh dari gulungan kertas majalah bekas yang dililit rapat dan direkatkan bertingkat.',
    },
  },

  // === 8. BAHASA INGGRIS (UNIT 6 - 10) ===
  'en-u6-s1': {
    artikelPemahaman: {
      judul: 'Article: Our Body Parts Work Together Every Day!',
      paragraf: [
        'Every single day, our body parts work as an amazing team. When we study in class, our eyes look at the whiteboard, our ears listen to the teacher, and our hands and fingers hold a pencil to write notes.',
        'In English, pay close attention to subject-verb agreement: use "use" for I, You, We, and They ("I use my eyes to read"), and add -s to become "uses" for He, She, It, or one person ("Budi uses his feet to kick the ball"). Also remember irregular plurals: 1 foot → 2 feet, and 1 tooth → 2 teeth!',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Mandiri', 'Bernalar Kritis'],
      tugasMandiri: [
        'Write 5 English sentences using the pattern "I use my ... to ..." or "She uses her ... to ...".',
        'Translate into Indonesian: eyes, ears, nose, tongue, teeth, shoulder, stomach, knee, and feet.',
      ],
      tugasKelompok: 'Play "Point & Say!" with your seatmate: one person names a body part or function ("to smell flowers"), and the partner answers in English ("Nose!").',
      perbaikan: 'Review when to use "use" vs "uses" and irregular plural words (foot → feet, tooth → teeth).',
      pengayaan: 'Write a short 4-sentence paragraph telling what body parts you use when eating bandeng presto or playing soccer.',
    },
  },
  'en-u7-s1': {
    artikelPemahaman: {
      judul: 'Article: Describing People, Animals, and Things Around Us',
      paragraf: [
        'How do you describe a giraffe, an old temple in Porong, or your new school bag in English? We use adjectives (kata sifat) such as tall, short, big, small, fast, slow, new, old, clean, and expensive!',
        'To ask about someone’s height we say, "How tall are you?" and answer, "I am 140 centimeters tall." Always pair singular subjects with "is" ("The elephant is big") and plural subjects with "are" ("The rabbits are fast").',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Mandiri', 'Kreatif'],
      tugasMandiri: [
        'Write 6 pairs of opposite adjectives in English (for example: tall × short, big × small) along with their Indonesian meanings.',
        'Ask 3 classmates "How tall are you?" in English and write down their answers in complete sentences.',
      ],
      tugasKelompok: 'Pick 3 classroom objects (bag, ruler, whiteboard) and write 1 descriptive sentence for each using "is" + adjective.',
      perbaikan: 'Remember the difference between "tall" (for height of people/trees/buildings) and "long" (for horizontal length like ruler/river).',
      pengayaan: 'Write 3 descriptive sentences about Candi Pari or a traditional Tanggulangin leather bag using adjectives.',
    },
  },
  'en-u8-s1': {
    artikelPemahaman: {
      judul: 'Article: Comparing Two Things Using "-er + than"',
      paragraf: [
        'Look at a giraffe and a deer standing side by side. The giraffe is tall, and the deer is short. To compare these two animals in English, we add "-er" to short adjectives followed by "than": "The giraffe is taller than the deer."',
        'Watch out for spelling rules! Adjectives ending in -y change to -ier (heavy → heavier, happy → happier), short CVC words double the last letter (big → bigger, fat → fatter), and long adjectives (2+ syllables like expensive or diligent) use "more + adjective + than"!',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Bernalar Kritis', 'Mandiri'],
      tugasMandiri: [
        'Change these adjectives into comparative forms: tall, big, heavy, fast, old, and expensive.',
        'Write 4 comparison sentences comparing two animals or two things in your pencil case using "... is ...-er than ...".',
      ],
      tugasKelompok: 'Compare the heights of rulers, pencils, and erasers in your group and report 3 comparative sentences aloud.',
      perbaikan: 'Practice spelling rules for double consonants (bigger, thinner) and -y endings (heavier, easier), plus "more expensive than".',
      pengayaan: 'Write 2 comparative sentences using "cheaper than" and "more expensive than" about local snacks in Sidoarjo.',
    },
  },
  'en-u9-s1': {
    artikelPemahaman: {
      judul: 'Article: Finding the Most Special with Superlatives ("the + -est")',
      paragraf: [
        'When we compare THREE or more animals, people, or places, we look for the one at the very top ("paling" / "ter-"). In English, we use "the + adjective-est" for short adjectives—for example: "The elephant is the biggest animal among the horse and the mouse."',
        'For long adjectives such as expensive, beautiful, or diligent, put "the most" in front ("the most expensive bag"). Remember two special irregular forms too: good → better → the best, and bad → worse → the worst!',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Bernalar Kritis', 'Mandiri'],
      tugasMandiri: [
        'Complete the comparison table (Positive – Comparative – Superlative) for: tall, big, fast, heavy, good, and beautiful.',
        'Write 3 superlative sentences about animals, mountains, or members of your family.',
      ],
      tugasKelompok: 'Compare 3 items with different prices on a mini menu card and identify which one is "the cheapest" and "the most expensive".',
      perbaikan: 'Always include the word "the" before "-est" or "most" in superlative sentences!',
      pengayaan: 'Create a 3-sentence English mini riddle describing an animal using comparative and superlative clues.',
    },
  },
  'en-u10-s1': {
    artikelPemahaman: {
      judul: 'Article: Dates, Months, and Indonesian Celebrations',
      paragraf: [
        'Every August, students across Sidoarjo joyfully join traditional games like "balap karung", "makan kerupuk", and "tarik tambang" to celebrate Indonesian Independence Day on August 17th!',
        'To read and write dates properly in English, we use the 12 months and ordinal numbers (bilangan bertingkat): 1st (first), 2nd (second), 3rd (third), 4th (fourth), 21st (twenty-first), and 22nd (twenty-second). Never forget the special endings -st, -nd, -rd, and -th!',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Berkebinekaan Global', 'Mandiri'],
      tugasMandiri: [
        'Write the ordinal numbers in words and symbols from 1st to 10th, plus 21st, 22nd, and 31st.',
        'Match these Indonesian national days with their English dates: Independence Day, Kartini Day, National Education Day, and Batik Day.',
      ],
      tugasKelompok: 'Ask 5 friends "When is your birthday?" and record the answers using correct Month + Ordinal Date format.',
      perbaikan: 'Double-check special numbers 11th (eleventh), 12th (twelfth), and 13th (thirteenth)—they end in -th, NOT -st/-nd/-rd!',
      pengayaan: 'Write a 3-sentence English note about your favorite traditional game during August 17th celebration.',
    },
  },

  // === 9. BAHASA JAWA JATIM - TANTRI BASA (WULANGAN 5 - 8) ===
  'jw-w5-s1': {
    artikelPemahaman: {
      judul: 'Wacan Pemahaman: Ngreksa Ekosistem Lewat Teks Dheskripsi',
      paragraf: [
        'Ing Kabupaten Sidoarjo, lingkungan tambak bandeng lan iline Kali Porong dadi sumber panguripan warga. Nalika kita nggambarake kahanane tambak—banyune bening, angine sumilir, wit mangrove ijo royo-royo—kanthi rinci nganti wong liya kaya weruh dhewe, wacan mau diarani teks dheskripsi.',
        'Supaya ora kliru karo teks narasi (kang nyritakake urutan kedadean manut wektu), goleka gagasan baku (ide pokok) saben paragraf. Kajaba iku, sinau kosakata lingkungan nganggo basa ngoko lan krama (banyu = toya, iwak = ulam, sawah = sabin) nglatih kesopanan bocah Jawa Timur.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Berakhlak Mulia terhadap Alam', 'Berkebinekaan Global'],
      tugasMandiri: [
        'Tulisen 5 tembung ngoko babagan alam lan lingkungane dadi basa krama (banyu, iwak, sawah, omah, dalan).',
        'Gawea 1 paragraf teks dheskripsi cekak (3 ukara) babagan kahanan sekolah utawa taman omahmu.',
      ],
      tugasKelompok: 'Rembugen karo kancamu bedane ciri teks dheskripsi lan narasi, banjur tulisen 3 tumindak nyata njaga karesikan Kali Porong.',
      perbaikan: 'Wacanen maneh tabel kamus ngoko–krama lan tuladha ukara krama alus supaya ora kliru ngowahi ukara.',
      pengayaan: 'Goleka 2 paribasan Jawa babagan lingkungan utawa tumindak becik kaya "Sapa nandur bakal ngundhuh" lan tulisen tegese.',
    },
  },
  'jw-w6-s1': {
    artikelPemahaman: {
      judul: 'Wacan Pemahaman: Kaendahan Basa Rinengga Ing Tembung Perangan Awak',
      paragraf: [
        'Wong Jawa nduweni cara alus lan endah kanggo nggambarake perangan awak lan sipate manungsa kang diarani Basa Rinengga (Tantri Basa Wulangan 6). Kanggo ngalem kaendahan digunakake Panyandra (kayata: alise nanggal sepisan, untune miji timun, bangkekane nawon kemit). Kosok balene, kanggo nggambarake cacat utawa kekurangan awak diarani Panyendhu (kayata: bathuke nonong, irunge pesek).',
        'Salajengipun uga ana Pepindhan kang madhakake kahanan nganggo tembung kaya utawa pindha ("tandange kaya sikatan nyamber walang") sarta Parikan (pantun Jawa) kang isine pitutur luhur kanthi purwakanthi swara runtut. Elinga: panyendhu mung kanggo kawruh sastra, aja pisan-pisan dienggo ngece kanca!',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Kreatif', 'Berkebinekaan Global', 'Berakhlak Mulia'],
      tugasMandiri: [
        'Jelasna bedane Panyandra, Panyendhu, Pepindhan, lan Parikan nganggo basamu dhewe.',
        'Gawea 1 parikan nasihat (4 gatra) kang ngajak kanca sregep sinau lan ngurmati guru.',
      ],
      tugasKelompok: 'Pasangna 5 tuladha panyandra lan pepindhan karo tegese ing tabel cilik bareng kanca sabangku.',
      perbaikan: 'Wacanen maneh tabel pambedane Panyandra (ngalem), Panyendhu (cacad awak), lan Pepindhan (nganggo kaya/pindha).',
      pengayaan: 'Tulisen 5 jeneng perangan awak nganggo basa ngoko lan krama inggile (sirah=mustaka, mripat=paningal, tangan=asta, lsp.).',
    },
  },
  'jw-w7-s1': {
    artikelPemahaman: {
      judul: 'Wacan Pemahaman: Ngudi Budi Pekerti Saka Crita Wayang Kulit',
      paragraf: [
        'Pagelaran wayang kulit iku warisan budaya Nusantara kang diakui UNESCO wiwit 7 November 2003. Ing lakon Mahabharata, tokoh utama Pandhawa Lima (Puntadewa, Werkudara, Janaka, Nakula, Sadewa) diampingi Punakawan (Semar, Gareng, Petruk, Bagong) tansah ngajarake kejujuran, rukun, lan wani mbela bebener.',
        'Supaya luwih mudheng nalika nonton wayang, kenalana piranti pagelarane: Ki Dhalang sing nglakokake wayang, Kelir minangka layar kain putih, Blencong lampu sorote, Debog kanggo nancepake wayang, cempala–kepyak, sarta iringan gamelan lan swara sinden.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Berkebinekaan Global', 'Berakhlak Mulia'],
      tugasMandiri: [
        'Sebutna kanthi urut 5 satriya Pandhawa Lima lan 4 tokoh Punakawan sarta sipat becike.',
        'Tulisen fungsi 5 piranti pagelaran wayang kulit: Dhalang, Kelir, Blencong, Debog, lan Gamelan.',
      ],
      tugasKelompok: 'Temtokna 5 unsur intrinsik (Tema, Paraga & Watak, Latar, Alur, Amanat) saka ringkesan crita Pandhawa bareng kelompokmu.',
      perbaikan: 'Apalna maneh jeneng liya Puntadewa (Yudhistira), Werkudara (Bima), lan Janaka (Arjuna) supaya ora bingung.',
      pengayaan: 'Goleka 1 crita cekak babagan kesetyane Punakawan marang Pandhawa lan critakna intine marang wong tuwamu.',
    },
  },
  'jw-w8-s1': {
    artikelPemahaman: {
      judul: 'Wacan Pemahaman: Prigel Aksara Jawa, Pasangan, lan Unggah-Ungguh Srawung',
      paragraf: [
        'Ing Wulangan 8 Tantri Basa, bocah kelas 5 nyinaoni 20 aksara legena (ha–nga), 5 sandhangan swara (wulu, suku, pepet, taling, taling tarung), lan 4 panyigeg wanda (wignyan, layar, cecak, pangkon). Aturan wigati kang kerep ditakokake ing ujian: pangkon mung kena ing pungkasan ukara; ing tengah tembung/ukara kudu nggunakake PASANGAN aksara sabanjure!',
        'Kajaba prigel aksara Jawa, bocah SD ing Sidoarjo kudu tansah ngetrapake unggah-ungguh basa ing pacelathon srawung padinan. Gunakna basa ngoko marang kanca akrab, nanging matura nganggo basa krama alus marang wong tuwa lan guru—lan elinga, tembung krama inggil (kaya dhahar, sare, tindak) ora kena kanggo awake dhewe!',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Berakhlak Mulia', 'Mandiri'],
      tugasMandiri: [
        'Tulisen 20 aksara Jawa legena (ha-na-ca-ra-ka nganti nga) lan tulisen bedane guna sandhangan pepet (sega) karo taling (sate).',
        'Owahana 3 ukara ngoko padinan dadi basa krama alus kang trep marang Bapak utawa Ibu Guru.',
      ],
      tugasKelompok: 'Latihan maca pacelathon rong tokoh (murid lan guru) kanthi intonasi alus, sikep sopan, lan ucapan nyuwun sewu sarta matur nuwun.',
      perbaikan: 'Wangsulana maneh kenapa ing tengah ukara kaya "mangan sega" ora kena nganggo pangkon nanging nganggo pasangan.',
      pengayaan: 'Identifikasi sandhangan apa wae kang dibutuhake kanggo nulis jeneng kutha lan papan ing Sidoarjo: Porong, Sidoarjo, Buduran, lan Tanggulangin!',
    },
  },

  // === 10. SENI MUSIK (UNIT 4 - 5) ===
  'smk-u4-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Trik Mudah Membedakan Alat Musik Ritmis, Melodis, dan Harmonis',
      paragraf: [
        'Biar langsung paham ala belajar cepat: coba bayangkan kelompok drumband atau gamelan di sekolahmu! Alat seperti kendhang, rebana, dan triangle hanya mengatur ketukan/irama tanpa nada do-re-mi — itulah alat musik RITMIS. Sementara pianika, rekorder, dan angklung bisa menyanyikan rangkaian nada lagu — itulah alat musik MELODIS!',
        'Kunci hafalan cepat saat ujian Seni Musik: perhatikan cara memainkannya (ditiup, dipukul, dipetik, digesek, digoyang) dan sumber bunyinya (aerofon/udara, membranofon/kulit, idiofon/badan alat, kordofon/senar). Dengan membandingkan tabel jenis alat musik, kamu pasti tidak akan tertukar lagi.',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Kreatif', 'Bergotong Royong', 'Berkebinekaan Global'],
      tugasMandiri: [
        'Tuliskan 4 contoh alat musik ritmis dan 4 contoh alat musik melodis lengkap dengan cara memainkannya.',
        'Gambarlah posisi penjarian nada C–D–E–F–G pada lubang rekorder sopran atau tuts pianika di buku catatanmu.',
      ],
      tugasKelompok: 'Bentuk kelompok berisi 4 siswa lalu mainkan melodi lagu "Gundul-Gundul Pacul" atau "Ibu Kita Kartini" memakai pianika dengan iringan ketukan ritmis tepuk meja/marakas botol.',
      perbaikan: 'Ulangi hafalan 4 pengelompokan sumber bunyi (idiofon, membranofon, kordofon, aerofon) dan nilai ketukan not penuh sampai seperempat.',
      pengayaan: 'Coba kenali 3 alat musik gamelan Jawa yang ada di sanggar/ekskul sekolahmu (kendhang, saron, gong) lalu klasifikasikan termasuk ritmis atau melodis!',
    },
  },
  'smk-u5-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Rahasia Bernyanyi Merdu dengan Pernapasan Diafragma & Apresiasi Musik Daerah',
      paragraf: [
        'Pernahkah suara kita terasa goyang atau napas habis di tengah kalimat lagu? Trik jitu penyanyi paduan suara adalah memakai pernapasan DIAFRAGMA (otot perut bagian bawah dada terasa mengembang saat menarik napas), bukan mengangkat bahu! Ditambah artikulasi huruf vokal (a-i-u-e-o) yang jelas dan intonasi tepat nada, nyanyian pasti terdengar merdu.',
        'Sebagai generasi muda Jawa Timur, kita juga belajar mengapresiasi lagu daerah seperti "Rek Ayo Rek" (Surabaya/Jatim), "Tanduk Majeng" (Madura), "Gundul-Gundul Pacul" (Jawa Tengah), hingga lagu wajib nasional serta mengenal tempo (Largo, Moderato, Allegro) dan dinamika (piano/lembut, forte/keras).',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Berkebinekaan Global', 'Kreatif', 'Bergotong Royong'],
      tugasMandiri: [
        'Tuliskan perbedaan teknik vokal intonasi, artikulasi, frasering, dan ekspresi dengan kata kuncimu sendiri.',
        'Sebutkan 5 judul lagu daerah beserta asal provinsinya masing-masing (minimal 2 dari Jawa Timur!).',
      ],
      tugasKelompok: 'Nyanyikan lagu daerah Jawa Timur "Rek Ayo Rek" atau "Tanduk Majeng" bersama kelompokmu dengan pernapasan diafragma dan dinamika lembut–kuat yang kompak.',
      perbaikan: 'Hafalkan kembali istilah tempo (Largo, Andante, Moderato, Allegro) serta tanda dinamika (p, mf, f) dan artinya.',
      pengayaan: 'Tuliskan 3 kalimat pesan moral/apresiasi setelah mendengarkan lagu wajib nasional atau lagu daerah bersama keluargamu di rumah.',
    },
  },

  // === 11. BTQ MULOK SIDOARJO / JATIM (BAB 1 - 4) ===
  'btq-b1-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Menguasai Mad Thabi’i (2 Harakat) dan Cabang Mad Far’i Tanpa Tertukar',
      paragraf: [
        'Tips cepat belajar tajwid BTQ biar langsung hafal: ingat rumus kunci MAD THABI’I alias Mad Asli = "Fathah ketemu Alif, Kasrah ketemu Ya sukun, Dhammah ketemu Wawu sukun", panjangnya selalu tepat 2 harakat (1 alif)! Kalau tidak bertemu hamzah atau sukun sesudahnya, tetap 2 harakat.',
        'Nah, kapan panjangnya bertambah jadi 4–5 harakat? Begitu Mad Thabi’i bertemu HAMZAH! Jika hamzahnya masih satu kata disebut MAD WAJIB MUTTASHIL (4–5 harakat). Jika hamzahnya sudah beda kata disebut MAD JAIZ MUNFASHIL (2/4/5 harakat). Sedangkan jika dibaca waqaf (berhenti) di akhir ayat disebut MAD ARIDH LISSUKUN!',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Beriman, Bertakwa kepada Tuhan YME & Berakhlak Mulia', 'Mandiri'],
      tugasMandiri: [
        'Salinlah 3 huruf mad beserta pasangannya (ا-فتحة, يْ-كسرة, وْ-ضمة) dan cari 3 contoh bacaan Mad Thabi’i di Q.S. Al-Ma’un.',
        'Bedakan panjang bacaan Mad Wajib Muttashil, Mad Jaiz Munfashil, dan Mad Aridh Lissukun dalam tabel kecil.',
      ],
      tugasKelompok: 'Simak bacaan teman sebangkumu membaca Q.S. Al-Fil dan Q.S. Al-Kautsar, lalu tandai mana bacaan panjang 2 harakat dan mana bacaan mad saat waqaf di akhir ayat.',
      perbaikan: 'Latih kembali membedakan "Muttashil" (bersambung = satu kata) dan "Munfashil" (terpisah = dua kata) agar tidak terbalik saat ujian.',
      pengayaan: 'Tuliskan masing-masing 2 contoh bacaan Mad Iwadh (tanwin fathah di akhir ayat seperti عَلِيمًا حَكِيمًا saat waqaf) dan Mad Aridh Lissukun dari Juz 30.',
    },
  },
  'btq-b2-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Rumus Jembatan Keledai 5 Hukum Nun Sukun & Tanwin',
      paragraf: [
        'Saat mengaji di TPQ Porong, hukum Nun Sukun (نْ) dan Tanwin (ـً ـٍ ـٌ) adalah ilmu paling sering keluar! Pakai rumus cepat ini: (1) IDZHAR HALQI = jelas, ketemu 6 huruf tenggorokan (ء هـ ع ح غ خ); (2) IDGHAM BIGHUNNAH = masuk berdengung 2 harakat, ketemu 4 huruf ي ن م و ("YANMU"); (3) IDGHAM BILAGHUNNAH = masuk tanpa dengung, ketemu ل dan ر!',
        '(4) IQLAB = paling gampang dihafal karena cuma 1 huruf: ketemu ب (nun/tanwin berubah jadi bunyi mim samar disertai dengung); dan (5) IKHFA HAQIQI = dibaca samar-samar berdengung, ketemu 15 huruf sisanya (ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك). Praktis dan anti tertukar!',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Beriman, Bertakwa kepada Tuhan YME & Berakhlak Mulia', 'Bernalar Kritis'],
      tugasMandiri: [
        'Tuliskan pembagian 28 huruf hijaiyah ke dalam 5 hukum Nun Sukun/Tanwin: Idzhar (6), Idgham Bighunnah (4), Idgham Bilaghunnah (2), Iqlab (1), dan Ikhfa Haqiqi (15).',
        'Identifikasi 5 contoh hukum Nun Sukun/Tanwin yang terdapat dalam Q.S. Al-Qari’ah atau Al-Ghasyiyah.',
      ],
      tugasKelompok: 'Mainkan kartu tebak tajwid: satu siswa menyebut huruf sesudah nun sukun (misal ب atau ل atau ح), teman lain langsung menjawab nama hukum dan cara membacanya.',
      perbaikan: 'Hafalkan kata kunci "YANMU" (ي ن م و) untuk Idgham Bighunnah dan pasangan ل ر untuk Idgham Bilaghunnah.',
      pengayaan: 'Cari tahu apa yang terjadi pada bacaan "دُنْيَا / بُنْيَانٌ" saat nun sukun dan huruf ي berada dalam satu kata (Idzhar Wajib/Muthlaq)!',
    },
  },
  'btq-b3-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Kuasai 3 Hukum Mim Sukun (Syafawi) dan Bacaan Ghunnah',
      paragraf: [
        'Kalau Nun Sukun punya 5 hukum, Mim Sukun (مْ) justru super ringkas karena cuma punya 3 hukum bibir (Syafawi)! Catat jembatan ingatannya: (1) Ketemu huruf م → IDGHAM MIMI (melebur dengan dengung 2 harakat); (2) Ketemu huruf ب → IKHFA SYAFAWI (samar di bibir + dengung 2 harakat); (3) Ketemu 26 huruf lainnya → IDZHAR SYAFAWI (jelas tanpa dengung, terutama hati-hati di huruf و dan ف)!',
        'Jangan lupakan pula hukum GHUNNAH MUSYADDADAH: setiap huruf Nun bertasydid (نّ) atau Mim bertasydid (مّ) seperti pada "إِنَّا" dan "عَمَّ" wajib ditahan berdengung jelas sepanjang 2–3 harakat!',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Beriman, Bertakwa kepada Tuhan YME & Berakhlak Mulia', 'Mandiri'],
      tugasMandiri: [
        'Buatlah bagan cabang 3 hukum Mim Sukun beserta huruf pemicu dan cara membacanya.',
        'Temukan 3 contoh Ghunnah (نّ / مّ) dan 3 contoh Hukum Mim Sukun di dalam Q.S. Al-Fil dan Q.S. Quraisy.',
      ],
      tugasKelompok: 'Berpasanganlah menyimak pelafalan Idgham Mimi ("لَهُمْ مَغْفِرَةٌ") dan Ikhfa Syafawi ("تَرْمِيهِمْ بِحِجَارَةٍ") agar panjang dengung tepat 2 harakat.',
      perbaikan: 'Bandingkan kata "Syafawi" (bibir — untuk hukum Mim Sukun) dengan "Halqi" (tenggorokan — untuk Idzhar Nun Sukun) agar tidak tertukar.',
      pengayaan: 'Tuliskan contoh 3 ayat pendek yang memuat ketiganya sekaligus saat membaca tadarus bersama keluarga di rumah.',
    },
  },
  'btq-b4-s1': {
    artikelPemahaman: {
      judul: 'Artikel Pemahaman: Pantulan Qalqalah, Alif Lam (ال), & Khazanah Khot/Hafalan Juz 30',
      paragraf: [
        'Ingin bacaan Al-Qur’anmu terdengar fasih dan mantap? Kuasai dua hal kunci di bab penutup BTQ: Pertama, QALQALAH (pantulan) yang berlaku untuk 5 huruf "BA-JU-DI-TO-QO" (ب ج د ط ق). Jika mati asli di tengah kata disebut Qalqalah Sugra (pantulan ringan); jika mati karena waqaf di ujung ayat disebut Qalqalah Kubra (pantulan lebih mantap dan jelas)!',
        'Kedua, bedakan Alif Lam (ال) yang bertemu 14 huruf Qamariyah (dibaca jelas bunyi "Al-", ada sukun di lam) vs 14 huruf Syamsiyah (bunyi lam melebur ke huruf bertasydid seperti Asy-Syamsu). Lengkapi hafalan dan tulisan rapi khot Naskhi pada Q.S. Al-‘Alaq, Al-Ma’un, dan Al-Qari’ah!',
      ],
    },
    aktivitasSiber: {
      profilP5: ['Beriman, Bertakwa kepada Tuhan YME & Berakhlak Mulia', 'Kreatif', 'Mandiri'],
      tugasMandiri: [
        'Salinlah Q.S. Al-Ma’un ayat 1–7 dengan tulisan Arab khot Naskhi yang rapi di buku tulis bergaris BTQ.',
        'Klasifikasikan 6 kata ber-alif-lam (اَلْحَمْدُ، الرَّحْمٰنِ، اَلْقَمَرُ، الشَّمْسُ، اَلْمَاعُونُ، النَّاسُ) ke dalam Alif Lam Qamariyah atau Syamsiyah.',
      ],
      tugasKelompok: 'Setorkan hafalan Q.S. Al-Ma’un dan Q.S. Al-Fil secara bergantian dengan memperhatikan pantulan Qalqalah Sugra/Kubra bersama teman kelompokmu.',
      perbaikan: 'Hafalkan perbedaan Qalqalah Sugra (tengah kata) dan Qalqalah Kubra (akhir bacaan/waqaf) dengan 2 contoh masing-masing.',
      pengayaan: 'Tuliskan 3 hikmah menjaga anak yatim dan tidak lalai dalam salat dari isi kandungan Q.S. Al-Ma’un.',
    },
  },
};

export function enrichSubBabWithSiber(sb: SubBabData): SubBabData {
  const extra = SIBER_MAP[sb.id];
  const withSiber: SubBabData = extra
    ? {
        ...sb,
        artikelPemahaman: sb.artikelPemahaman ?? extra.artikelPemahaman,
        aktivitasSiber: sb.aktivitasSiber ?? extra.aktivitasSiber,
      }
    : {
        ...sb,
        artikelPemahaman: sb.artikelPemahaman ?? {
          judul: `Artikel Pemahaman: Menguasai ${sb.babJudul}`,
          paragraf: [
            sb.pengertian,
            `Dengan memahami contoh nyata di sekitar ${sb.subBabJudul} dan mengulang hafalan inti, kamu akan lebih mudah menguasai soal latihan pilihan ganda maupun uraian.`,
          ],
        },
        aktivitasSiber: sb.aktivitasSiber ?? {
          profilP5: ['Bernalar Kritis', 'Mandiri'],
          tugasMandiri: [
            `Tuliskan kembali pengertian dan 3 contoh nyata dari materi ${sb.babJudul} di buku catatanmu.`,
            'Kerjakan soal uraian hafalan secara mandiri tanpa melihat buku.',
          ],
          tugasKelompok: `Diskusikan bersama kelompok belajarmu bagian paling menarik dari bab ${sb.babJudul}.`,
          perbaikan: 'Pelajari kembali bagian Kotak Hafalkan lalu coba jelaskan kembali dengan bahasamu sendiri.',
          pengayaan: 'Buatlah 2 pertanyaan tambahan beserta kunci jawabannya terkait penerapan materi dalam kehidupan sehari-hari.',
        },
      };

  return enrichLiteracyAndKnowledge(withSiber);
}
