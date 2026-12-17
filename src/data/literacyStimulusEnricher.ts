import { PGQuestion, SubBabData, SubBabSection, TableBlock, UraianQuestion } from '../types';

interface VisualPatch {
  file: string;
  caption: string;
  alt: string;
}

const DIAGRAM_BY_SUBBAB: Record<string, VisualPatch> = {
  'pai-b6-s1': {
    file: '/src/assets/images/pai_toleransi_sekolah_1796991769277.jpg',
    caption: 'Suasana rukun dan saling menghormati antar teman di halaman sekolah.',
    alt: 'Siswa SD bekerja sama dan berteman rukun tanpa membeda-bedakan di sekolah',
  },
  'pai-b7-s1': {
    file: '/assets/diagrams/pai_hari_akhir.svg',
    caption: 'Diagram tahapan kehidupan menuju Hari Akhir dari Yaumul Barzakh hingga Yaumul Jaza.',
    alt: 'Bagan urutan 6 tahapan Hari Akhir: Yaumul Barzakh, Baats, Mahsyar, Hisab, Mizan, dan Jaza',
  },
  'pai-b8-s1': {
    file: '/assets/diagrams/pai_ukhuwah.svg',
    caption: 'Diagram tiga lingkup persaudaraan (Ukhuwah Islamiyah, Wathaniyah, Basyariyah) dan adab berteman.',
    alt: 'Lingkaran konsentris Ukhuwah Islamiyah, Wathaniyah, dan Basyariyah beserta adab berteman',
  },
  'pai-b9-s1': {
    file: '/assets/diagrams/pai_haji_kurban.svg',
    caption: 'Bagan urutan 6 rukun haji beserta ketentuan waktu dan pembagian hewan kurban.',
    alt: 'Diagram 6 rukun haji dan ketentuan hewan kurban pada bulan Zulhijah',
  },
  'pai-b10-s1': {
    file: '/assets/diagrams/pai_khulafaurrasyidin.svg',
    caption: 'Ringkasan gelar mulia dan jasa besar empat Khulafaurrasyidin.',
    alt: 'Kartu ringkasan Abu Bakar As-Siddiq, Umar bin Khattab, Utsman bin Affan, dan Ali bin Abi Thalib',
  },
  'pp-b3-s1': {
    file: '/src/assets/images/pp_budaya_nusantara_1796991768955.jpg',
    caption: 'Keragaman rumah adat, pakaian daerah, dan budaya Nusantara dalam semboyan Bhinneka Tunggal Ika.',
    alt: 'Anak Indonesia memakai pakaian adat Nusantara yang beragam namun rukun',
  },
  'pp-b4-s1': {
    file: '/assets/diagrams/pp_wilayah_sidoarjo.svg',
    caption: 'Hierarki pemerintahan NKRI, batas wilayah Kabupaten Sidoarjo, dan tanggung jawab menjaga fasilitas umum.',
    alt: 'Bagan susunan pemerintahan NKRI dari Pusat hingga RT/RW dan batas wilayah Sidoarjo',
  },
  'bi-b5-s1': {
    file: '/assets/diagrams/bi_warga_dunia.svg',
    caption: 'Panduan literasi digital: beda singkatan–akronim, fakta–opini, dan etika menulis surel santun.',
    alt: 'Diagram singkatan vs akronim, fakta vs opini, dan aturan menulis surel aman',
  },
  'bi-b6-s1': {
    file: '/assets/diagrams/bi_iklan_pengumuman.svg',
    caption: 'Peta konsep ADIKSIMBA, teknik memindai (scanning), aturan huruf kapital EYD V, dan unsur pengumuman.',
    alt: 'Diagram unsur ADIKSIMBA, aturan huruf kapital EYD V, dan struktur pengumuman resmi',
  },
  'bi-b7-s1': {
    file: '/src/assets/images/bi_sayangi_bumi_1796991769677.jpg',
    caption: 'Aksi pelajar menjaga lingkungan bersih, memilah sampah, dan menanam pohon.',
    alt: 'Anak-anak melakukan kerja bakti membersihkan lingkungan dan menanam pohon',
  },
  'bi-b8-s1': {
    file: '/assets/diagrams/bi_pidato_pantun.svg',
    caption: 'Struktur pantun nasihat a-b-a-b, susunan pidato runtut, dan makna awalan ter-.',
    alt: 'Diagram ciri pantun nasihat, 5 bagian pidato, dan kalimat saran anti-perundungan',
  },
  'mtk-b5-s1': {
    file: '/assets/diagrams/mtk_bangun_datar.svg',
    caption: 'Visualisasi rumus luas bangun datar (persegi, segitiga, jajargenjang, trapesium, belah ketupat) dan dekomposisi.',
    alt: 'Diagram bangun datar lengkap dengan garis tinggi tegak lurus dan rumus luasnya',
  },
  'mtk-b6-s1': {
    file: '/assets/diagrams/mtk_sudut_busur.svg',
    caption: 'Cara membaca skala busur derajat serta klasifikasi sudut lancip, siku-siku, tumpul, lurus, dan refleks.',
    alt: 'Gambar busur derajat 0 sampai 180 derajat dan klasifikasi besar sudut',
  },
  'mtk-b7-s1': {
    file: '/assets/diagrams/mtk_ciri_bangun.svg',
    caption: 'Perbandingan ciri jenis-jenis segitiga serta hubungan sifat sisi, sudut, dan diagonal segiempat.',
    alt: 'Bagan ciri segitiga sama sisi, sama kaki, siku-siku dan perbandingan segiempat',
  },
  'mtk-b8-s1': {
    file: '/assets/diagrams/mtk_diagram_data.svg',
    caption: 'Contoh grafik diagram batang, piktogram berskala, turus, dan penentuan modus data.',
    alt: 'Grafik diagram batang hobi siswa dan cara membaca skala piktogram',
  },
  'mtk-b9-s1': {
    file: '/assets/diagrams/mtk_nilai_tempat.svg',
    caption: 'Bagan nilai tempat bilangan cacah enam angka hingga jutaan beserta bentuk panjangnya.',
    alt: 'Kartu nilai tempat ratus ribuan hingga satuan untuk bilangan 745.289',
  },
  'ipas-b5-s1': {
    file: '/src/assets/images/ipas_organ_pernapasan_1797155454943.jpg',
    caption: 'Bagan organ pernapasan manusia dari rongga hidung hingga alveolus paru-paru.',
    alt: 'Ilustrasi anatomi sistem pernapasan manusia',
  },
  'ipas-b6-s1': {
    file: '/src/assets/images/ipas_ekosistem_mangrove_1797155454917.jpg',
    caption: 'Ekosistem mangrove pesisir timur Sidoarjo sebagai kekayaan hayati dan pelindung abrasi.',
    alt: 'Hutan mangrove pesisir timur dengan beragam flora dan fauna air',
  },
  'ipas-b7-s1': {
    file: '/src/assets/images/ipas_candi_porong_1796991769743.jpg',
    caption: 'Candi Pari di Kecamatan Porong, warisan sejarah budaya benda kebanggaan Kabupaten Sidoarjo.',
    alt: 'Bangunan Candi Pari dari bata merah bersejarah di Porong Sidoarjo',
  },
  'ipas-b8-s1': {
    file: '/src/assets/images/bi_sayangi_bumi_1796991769677.jpg',
    caption: 'Pelestarian lingkungan melalui pemilahan sampah organik, anorganik, B3, dan gerakan 3R.',
    alt: 'Siswa bekerja bakti menjaga kebersihan bumi dengan prinsip 3R',
  },
  'pjok-b5-s1': {
    file: '/src/assets/images/pjok_senam_matras_1797155454834.jpg',
    caption: 'Aktivitas gerak dominan senam lantai di atas matras dengan teknik pendaratan aman.',
    alt: 'Siswa berlatih gerak dasar senam lantai di atas matras sekolah',
  },
  'pjok-b6-s1': {
    file: '/assets/diagrams/pjok_gerak_irama.svg',
    caption: 'Bagan macam langkah kaki, ayunan lengan, dan tiga tahap senam irama yang aman.',
    alt: 'Diagram langkah looppas, bijtrekpas, balanspas, ayunan lengan, dan tahap senam',
  },
  'pjok-b7-s1': {
    file: '/assets/diagrams/pjok_renang_keselamatan.svg',
    caption: 'Koordinasi gerak renang gaya dada (katak), teknik napas, dan aturan keselamatan di kolam air.',
    alt: 'Bagan 4 gerak dasar renang gaya dada dan aturan keselamatan di kolam',
  },
  'pjok-b8-s1': {
    file: '/assets/diagrams/pjok_kebugaran_piramida.svg',
    caption: 'Komponen kebugaran jasmani (daya tahan jantung, kekuatan, kelenturan, kelincahan) dan cek denyut nadi.',
    alt: 'Diagram latihan kebugaran jasmani siswa SD dan rentang denyut nadi normal',
  },
  'pjok-b9-s1': {
    file: '/assets/diagrams/pjok_napza_pencegahan.svg',
    caption: 'Edukasi pencegahan bahaya nikotin/tar rokok, miras, dan NAPZA beserta langkah penolakan tegas.',
    alt: 'Infografis bahaya rokok, alkohol, NAPZA dan 3 cara menolak ajakan negatif',
  },
  'seni-u7-s1': {
    file: '/assets/diagrams/seni_keseimbangan.svg',
    caption: 'Perbandingan komposisi keseimbangan simetris dan asimetris dalam gambar ekspresif.',
    alt: 'Ilustrasi gambar keseimbangan simetris dan asimetris serta garis horizon',
  },
  'seni-u8-s1': {
    file: '/assets/diagrams/seni_proporsi_tumbuhan.svg',
    caption: 'Bagan proporsi alami pot, batang, daun, bunga, dan langkah menggambar objek tumbuhan.',
    alt: 'Diagram proporsi tanaman pot dan 4 langkah membuat sketsa tumbuhan',
  },
  'seni-u9-s1': {
    file: '/src/assets/images/seni_ragam_hias_1796991770413.jpg',
    caption: 'Keindahan ragam hias Nusantara termasuk motif flora, fauna, dan batik khas pesisir Jawa Timur.',
    alt: 'Contoh ragam hias motif flora, fauna, dan geometris pada kain dan ukiran Nusantara',
  },
  'seni-u10-s1': {
    file: '/src/assets/images/seni_ragam_hias_1796991770413.jpg',
    caption: 'Pengulangan pola ragam hias dengan teknik stilasi dan isen-isen motif Nusantara.',
    alt: 'Pola berulang ragam hias tradisional Indonesia yang telah distilasi',
  },
  'seni-u11-s1': {
    file: '/assets/diagrams/seni_daur_ulang.svg',
    caption: 'Prinsip 3R dan alur pembuatan karya seni terapan dari limbah plastik, kardus, serta kertas.',
    alt: 'Diagram Reduce, Reuse, Recycle untuk karya kriya daur ulang rumah tangga',
  },
  'seni-u12-s1': {
    file: '/assets/diagrams/seni_bubur_kertas.svg',
    caption: 'Tahapan mengolah limbah kertas menjadi bubur kertas (pulp), anyaman, dan kerajinan kering.',
    alt: 'Bagan 3 langkah mengolah kertas bekas menjadi bubur kertas dan tahap finishing',
  },
  'smk-u4-s1': {
    file: '/assets/diagrams/musik_notasi_tangga_nada.svg',
    caption: 'Tangga nada diatonis C mayor (not angka & solmisasi), alat musik melodis–ritmis, dan dinamika.',
    alt: 'Bagan notasi angka solmisasi Do Re Mi, interval tangga nada, dan tanda dinamika',
  },
  'smk-u5-s1': {
    file: '/src/assets/images/pp_budaya_nusantara_1796991768955.jpg',
    caption: 'Pertunjukan musik dan kesenian daerah Nusantara yang dipelajari dengan sikap apresiatif.',
    alt: 'Penampilan seni budaya dan musik tradisional daerah Indonesia',
  },
  'en-u6-s1': {
    file: '/assets/diagrams/en_body_parts.svg',
    caption: 'Visual vocabulary of human body parts and subject–verb agreement (use / uses).',
    alt: 'Diagram grouping eyes, ears, nose, mouth, hands, legs with use and uses grammar rules',
  },
  'en-u7-s1': {
    file: '/assets/diagrams/en_comparison.svg',
    caption: 'Visual comparison of adjectives: positive (tall), comparative (taller), and superlative (tallest).',
    alt: 'Bar chart comparing heights of Sinta, Budi, and Raka with English adjective degrees',
  },
  'en-u8-s1': {
    file: '/assets/diagrams/en_comparison.svg',
    caption: 'Visual rule chart of Comparative Degree (-er + than & more + adjective + than).',
    alt: 'Chart showing comparative degree structure using height bar examples',
  },
  'en-u9-s1': {
    file: '/assets/diagrams/en_comparison.svg',
    caption: 'Visual rule chart of Superlative Degree (the + -est & the most + adjective).',
    alt: 'Chart illustrating superlative degree among three students and irregular forms',
  },
  'en-u10-s1': {
    file: '/src/assets/images/bing_balap_karung_1797155455620.jpg',
    caption: 'Indonesian Independence Day celebration with traditional Balap Karung race on August 17th.',
    alt: 'Children cheerfully competing in sack race on August 17th Independence Day',
  },
  'jw-w5-s1': {
    file: '/src/assets/images/ipas_ekosistem_mangrove_1797155454917.jpg',
    caption: 'Kaendahan ekosistem alam pesisir minangka bahan teks dheskripsi Basa Jawa.',
    alt: 'Pemandangan alam pesisir mangrove yang asri untuk pembelajaran teks deskripsi',
  },
  'jw-w6-s1': {
    file: '/assets/diagrams/jw_wayang_perangan.svg',
    caption: 'Peta konsep Basa Rinengga (Panyandra, Panyendhu, Pepindhan, Parikan) lan kabudayan Jawa.',
    alt: 'Bagan panyandra, panyendhu, pepindhan, parikan, lan piranti wayang',
  },
  'jw-w7-s1': {
    file: '/assets/diagrams/jw_wayang_perangan.svg',
    caption: 'Piranti pagelaran wayang kulit (dalang, kelir, blencong, debog) lan tokoh Pandhawa Lima.',
    alt: 'Diagram piranti pagelaran wayang kulit lan urutan tokoh Pandhawa Lima',
  },
  'jw-w8-s1': {
    file: '/assets/diagrams/jw_aksara_sandhangan.svg',
    caption: 'Urutan 20 Aksara Jawa Nglegena (Dentawyanjana), sandhangan swara, lan panyigeg wanda.',
    alt: 'Tabel 20 aksara legena hanacaraka lan jeneng sandhangan swara/panyigeg',
  },
  'btq-b1-s1': {
    file: '/src/assets/images/btq_mengaji_tajwid_1797155455567.jpg',
    caption: 'Latihan membaca Al-Qur’an secara tartil dengan menerapkan hukum Nun Sukun dan Mim Sukun.',
    alt: 'Santri mengaji Al-Qur’an bersama memperhatikan hukum tajwid',
  },
  'btq-b2-s1': {
    file: '/assets/diagrams/btq_mad_thabii.svg',
    caption: 'Ringkasan perbedaan Mad Thabi’i (2 harakat), Mad Wajib Muttashil, Mad Jaiz Munfashil, dan Mad Lazim.',
    alt: 'Diagram syarat harakat bacaan Mad Thabi’i dan pembagian Mad Far’i',
  },
  'btq-b3-s1': {
    file: '/assets/diagrams/btq_gharib.svg',
    caption: 'Bagan 5 bacaan Gharib dalam Al-Qur’an (Saktah, Imalah, Isymam, Tashil, Naql) beserta letak surahnya.',
    alt: 'Diagram 5 bacaan Gharib dalam Al-Qur’an beserta contoh ayat dan cara membacanya',
  },
  'btq-b4-s1': {
    file: '/assets/images/btq_mengaji_tajwid_1797155455567.jpg',
    caption: 'Praktik membaca tartil Qalqalah dan Alif Lam serta menulis rapi huruf Arab bersambung (imla’).',
    alt: 'Siswa berlatih membaca Al-Qur’an secara tartil dan menyalin ayat pendek',
  },
};

const BROAD_INSIGHT_SECTIONS: Record<string, SubBabSection> = {
  'pai-b10-s1': {
    judul: 'Wawasan Luas: Misi Kemanusiaan & Administrasi Negara Khulafaurrasyidin',
    paragraf: [
      'Keempat Khulafaurrasyidin tidak hanya kuat dalam ibadah pribadi, tetapi juga menjadi teladan tata kelola pemerintahan yang bersih. Pada masa Umar bin Khattab r.a. dibentuk lembaga baitulmal (kas negara untuk menyantuni fakir miskin dan yatim), sistem pos negara, serta penetapan Kalender Hijriah agar pencatatan sejarah dan keuangan tertib.',
      'Sementara itu, Utsman bin Affan r.a. berjasa menyatukan bacaan Al-Qur’an dalam Mushaf Utsmani yang menjaga kesatuan umat hingga kini, dan Ali bin Abi Thalib r.a. merintis ilmu tata bahasa Arab (nahwu) supaya umat dari berbagai bangsa tetap dapat membaca Al-Qur’an secara benar.',
    ],
    poin: [
      'Keteladanan di sekolah: amanah menjaga kas kelas, aktif belajar seperti Ali r.a., serta suka berbagi kepada teman yang kesulitan.',
    ],
  },
  'mtk-b7-s1': {
    judul: 'Wawasan Luas: Mengapa Bangun Segitiga & Segiempat Banyak Dipakai dalam Kehidupan?',
    paragraf: [
      'Dalam ilmu bangunan dan teknik sipil, segitiga disebut bangun paling kaku dan kokoh karena sudutnya tidak berubah saat menerima beban tekan—itulah sebabnya rangka atap rumah, menara sutet, dan jembatan besi di atas Sungai Porong tersusun atas rangkaian segitiga.',
      'Adapun pemahaman hubungan antarsegiempat membantu memecahkan masalah praktis: setiap persegi pasti termasuk belah ketupat sekaligus persegi panjang karena memiliki 4 sisi sama panjang, 4 sudut 90°, serta diagonal berpotongan tegak lurus sama panjang.',
    ],
    poin: [
      'Prinsip kunci sudut: jumlah 3 sudut segitiga = 180° dan jumlah 4 sudut segiempat selalu 360°.',
    ],
  },
  'mtk-b8-s1': {
    judul: 'Wawasan Luas: Statistika Harian dari Posyandu hingga Panen Tambak',
    paragraf: [
      'Penyajian data dengan tabel frekuensi, piktogram, dan diagram batang dipakai oleh berbagai profesi di sekitar Sidoarjo: bidan puskesmas memantau grafik pertumbuhan tinggi-berat balita, petugas tambak membandingkan panen bandeng tiap bulan, dan guru mencatat kehadiran siswa kelas 5.',
      'Agar grafik tidak menyesatkan pembaca, sumbu tegak wajib dimulai dari angka 0 dengan jarak antarskala yang seragam, serta setiap gambar pada piktogram wajib disertai keterangan nilai satuannya.',
    ],
    poin: [
      'Cara cepat cek setengah ikon piktogram: bagi dua nilai skala gambar penuh (misal skala 8 → ½ gambar = 4).',
    ],
  },
  'mtk-b9-s1': {
    judul: 'Wawasan Luas: Literasi Finansial & Bilangan Besar dalam Kehidupan',
    paragraf: [
      'Mengenal bilangan cacah hingga 1.000.000 melatih kecakapan membaca kuitansi pembayaran, anggaran kegiatan kelas, hingga jumlah penduduk kota/kecamatan. Penguraian (dekomposisi) bilangan menurut nilai tempat membuat penjumlahan mental cepat menjadi jauh lebih mudah.',
      'Contoh nyata di pasar Porong: menghitung belanja Rp245.500 + Rp124.500 dapat dipecah menjadi (200.000+100.000) + (40.000+20.000) + (5.000+4.000) + (500+500) = Rp370.000.',
    ],
    poin: [
      'Selalu cek pemisah tanda titik (.) setiap tiga angka dari kanan agar tidak salah membaca puluhan ribu dengan ratusan ribu.',
    ],
  },
  'pjok-b8-s1': {
    judul: 'Wawasan Luas: Manfaat Jangka Panjang Jantung Sehat & Pola Aktivitas Anak',
    paragraf: [
      'Organisasi kesehatan menganjurkan anak usia sekolah dasar bergerak aktif minimal 60 menit setiap hari. Latihan teratur membuat otot jantung memompa darah lebih efisien sehingga saat duduk belajar di kelas, otak mendapat pasokan oksigen cukup dan tidak mudah mengantuk.',
      'Pengukuran denyut nadi istirahat (normal anak 70–100 kali/menit) dan nadi pemulihan 2 menit setelah olahraga membantu siswa mengetahui tingkat kebugarannya sendiri secara aman.',
    ],
    poin: [
      'Kombinasikan asupan air putih cukup, buah-sayur bergizi seimbang, olahraga teratur, dan tidur malam 8–10 jam.',
    ],
  },
  'en-u6-s1': {
    judul: 'Wawasan Luas: Cara Kerja Panca Indra & Pola Kalimat Bahasa Inggris',
    paragraf: [
      'Kelima indra dan anggota gerak tubuh manusia saling berkoordinasi sepanjang hari: mata membaca soal, telinga mendengarkan arahan guru, dan tangan menuliskan jawaban. Dalam bahasa Inggris, kesatuan kerja tersebut diungkapkan dengan pola "Subject + use/uses + possessive adjective (my/his/her/our/their) + body part + to + Verb 1".',
      'Perhatikan perbedaan bentuk jamak tidak beraturan (irregular plural) yang sering muncul dalam ujian: satu gigi = tooth, banyak gigi = teeth; satu telapak kaki = foot, dua telapak kaki = feet.',
    ],
    poin: [
      'I / You / We / They → use (tanpa -s) · He / She / It / Rani → uses (memakai -s).',
    ],
  },
  'en-u7-s1': {
    judul: 'Wawasan Luas: Memilih Kata Sifat Tepat untuk Ukuran Benda vs Orang',
    paragraf: [
      'Walaupun dalam bahasa Indonesia sama-sama berarti "panjang/tinggi", bahasa Inggris membedakan penggunaannya: gunakan "tall" untuk tinggi vertikal orang, pohon, atau gedung bertingkat; sedangkan "long" dipakai untuk benda mendatar seperti penggaris, jalan raya, sungai, atau rambut.',
      'Demikian pula penggunaan "old" vs "new" untuk benda ("a new bag") berbeda dengan "young" vs "old" untuk usia makhluk hidup ("a young cat / an old man").',
    ],
    poin: [
      'Ingat urutan kata sifat sebelum kata benda: Article/Possessive + Adjective + Noun (e.g. a clean classroom, my tall brother).',
    ],
  },
  'en-u8-s1': {
    judul: 'Wawasan Luas: Aturan Ejaan Comparative dalam Data Perbandingan Nyata',
    paragraf: [
      'Bentuk comparative digunakan tidak hanya dalam buku cerita, tetapi juga saat membaca data tabel harga kantin, tinggi badan siswa, kecepatan kendaraan, atau berat hewan di kebun binatang.',
      'Perhatikan aturan khusus ejaan kata berakhiran huruf konsonan tunggal setelah vokal pendek (CVC): gandakan huruf terakhir sebelum menambah -er, misalnya big → bigger, thin → thinner, fat → fatter, dan hot → hotter. Untuk kata berakhiran -y setelah konsonan, ubah -y menjadi -ier (heavy → heavier, happy → happier).',
    ],
    poin: [
      'Kata sifat panjang (2+ suku kata kecuali akhiran -y/-er) memakai "more ... than" (more expensive than), bukan "-er".',
    ],
  },
  'en-u9-s1': {
    judul: 'Wawasan Luas: Menggunakan Superlative untuk Peringkat & Rekor Dunia',
    paragraf: [
      'Superlative dipakai ketika kita membandingkan minimal tiga benda, hewan, atau hasil perlombaan untuk menunjuk pemegang sifat paling tinggi/ekstrem—seperti hewan tercepat (the fastest: cheetah), gunung tertinggi (the highest), atau pulau terbesar.',
      'Waspadai tiga kata tak beraturan (irregular adjectives) yang sering muncul di soal literasi: good → better → the best; bad → worse → the worst; dan far → farther → the farthest.',
    ],
    poin: [
      'Jangan pernah menggabungkan "the most" dengan akhiran "-est" secara bersamaan (salah: the most tallest ✗; benar: the tallest ✓).',
    ],
  },
  'btq-b3-s1': {
    judul: 'Wawasan Luas: Mengapa Ada Bacaan Gharib & Pentingnya Talaqqi bersama Guru',
    paragraf: [
      'Seluruh Al-Qur’an diwariskan dari Rasulullah saw. kepada para sahabat secara talaqqi (mendengar langsung bacaan guru lalu menirukannya dengan persis). Keunikan pelafalan pada 5 bacaan gharib—Saktah, Imalah, Isymam, Tashil, dan Naql—justru menjadi bukti kemurnian penjagaan bacaan Al-Qur’an sejak abad pertama Hijriah.',
      'Dalam Mushaf Standar Indonesia maupun Mushaf Madinah, bacaan-bacaan gharib biasanya diberi keterangan tanda kecil di atas/bawah kata atau di pinggir halaman agar pembaca berhati-hati dan tidak keliru saat melewatinya.',
    ],
    poin: [
      'Ingat lokasi tunggal yang sering diuji: Imalah hanya di Q.S. Hud: 41; Isymam hanya di Q.S. Yusuf: 11; Tashil hanya di Q.S. Fussilat: 44.',
    ],
  },
};

const PG_GAMBAR_CAPTION_MAP: Record<string, { idx: number; teks?: string; caption: string; alt: string; file?: string }> = {
  'pai-b7-s1': {
    idx: 18,
    caption: 'Amati diagram urutan tahapan kehidupan menuju Hari Akhir!',
    alt: 'Bagan tahapan Yaumul Barzakh hingga Yaumul Jaza',
  },
  'pai-b9-s1': {
    idx: 12,
    caption: 'Perhatikan bagan urutan 6 rukun haji dan ketentuan kurban di bawah ini!',
    alt: 'Bagan 6 rukun haji dan aturan hewan kurban',
  },
  'pai-b10-s1': {
    idx: 18,
    caption: 'Perhatikan kartu urutan kepemimpinan empat Khulafaurrasyidin!',
    alt: 'Bagan gelar dan urutan Khulafaurrasyidin',
  },
  'bi-b5-s1': {
    idx: 19,
    caption: 'Cermati bagan pedoman menulis surel santun dan literasi warga dunia!',
    alt: 'Diagram panduan surel santun dan literasi digital',
  },
  'bi-b8-s1': {
    idx: 13,
    caption: 'Amati bagan susunan pidato runtut dan ciri pantun di atas!',
    alt: 'Diagram 5 urutan struktur pidato dan ciri pantun',
  },
  'mtk-b5-s1': {
    idx: 18,
    caption: 'Perhatikan diagram rumus dekomposisi luas bangun datar gabungan!',
    alt: 'Diagram luas persegi panjang, segitiga, jajargenjang, trapesium, dan belah ketupat',
  },
  'mtk-b6-s1': {
    idx: 12,
    caption: 'Amati diagram jenis sudut lancip, siku-siku, tumpul, lurus, dan refleks!',
    alt: 'Diagram busur derajat dan klasifikasi sudut',
  },
  'mtk-b7-s1': {
    idx: 17,
    caption: 'Perhatikan bagan perbandingan ciri-ciri bangun segitiga dan segiempat!',
    alt: 'Bagan ciri segitiga dan segiempat',
  },
  'mtk-b8-s1': {
    idx: 13,
    caption: 'Perhatikan ilustrasi diagram batang dan aturan skala piktogram di samping!',
    alt: 'Diagram batang hobi dan keterangan piktogram',
  },
  'mtk-b9-s1': {
    idx: 14,
    caption: 'Gunakan bagan nilai tempat enam angka berikut sebagai panduan membaca bilangan!',
    alt: 'Bagan nilai tempat ratus ribuan hingga satuan',
  },
  'ipas-b7-s1': {
    idx: 14,
    caption: 'Perhatikan foto Candi Pari peninggalan sejarah di Kecamatan Porong, Sidoarjo!',
    alt: 'Foto Candi Pari peninggalan bersejarah di Porong',
  },
  'pjok-b6-s1': {
    idx: 12,
    caption: 'Amati bagan tahapan senam irama dan gerak langkah kaki di atas!',
    alt: 'Diagram tahapan pemanasan, inti, pendinginan dan langkah senam',
  },
  'pjok-b7-s1': {
    idx: 12,
    caption: 'Perhatikan bagan 4 gerak dasar renang gaya dada dan aturan keselamatan air!',
    alt: 'Diagram renang gaya dada dan keselamatan di kolam',
  },
  'smk-u4-s1': {
    idx: 16,
    caption: 'Perhatikan bagan tangga nada, jenis alat musik, dan tanda dinamika musik!',
    alt: 'Diagram tangga nada C mayor, alat musik melodis ritmis, dan dinamika',
  },
  'en-u8-s1': {
    idx: 12,
    caption: 'Look at the visual comparison chart for Comparative Degree (-er / more)!',
    alt: 'Height bar chart comparing Sinta, Budi, and Raka',
  },
  'en-u9-s1': {
    idx: 17,
    caption: 'Look at the Superlative Degree visual comparison rules below!',
    alt: 'Chart showing superlative degree the + -est and irregular forms',
  },
  'jw-w6-s1': {
    idx: 13,
    caption: 'Gatekna bagan Basa Rinengga (Panyandra, Panyendhu, Pepindhan, Parikan)!',
    alt: 'Diagram Basa Rinengga dan kabudayan wayang',
  },
  'jw-w8-s1': {
    idx: 19,
    caption: 'Gatekna bagan urutan 20 Aksara Jawa lan jeneng sandhangan swara!',
    alt: 'Diagram Aksara Jawa Nglegena dan sandhangan',
  },
};

interface UraianStimulusSpec {
  teksIdx?: number;
  teks?: string;
  tabelIdx?: number;
  tabel?: TableBlock;
  gambarIdx?: number;
  gambar?: { file?: string; caption: string; alt: string };
}

const URAIAN_STIMULUS_MAP: Record<string, UraianStimulusSpec> = {
  'pai-b6-s1': {
    teksIdx: 7,
    teks: 'Bacalah kutipan kisah teladan kelas 5A: Di SD Negeri Porong, Dika yang beragama Islam berteman akrab dengan Made yang beragama Hindu dan Lukas yang beragama Kristen. Menjelang tugas kelompok akhir pekan, Dika mengingatkan agar jadwal kerja kelompok dimulai setelah ibadah Minggu pagi selesai, dan mereka saling menjaga ketenangan saat waktu salat tiba.',
    tabelIdx: 6,
    tabel: {
      judul: 'Data Sikap Sosial di Lingkungan Sekolah',
      kolom: ['Bentuk Sikap', 'Keterangan Aktivitas'],
      baris: [
        ['Kerja bakti membersihkan selokan sekolah', 'Bentuk tolong-menolong urusan sosial kemasyarakatan'],
        ['Menjalankan ibadah sesuai ajaran agamanya', 'Hak pribadi tiap pemeluk agama tanpa paksaan'],
      ],
    },
  },
  'pai-b7-s1': {
    teksIdx: 8,
    teks: 'Renungan Siswa: Banyak anak kadang bertanya-tanya kapan tepatnya Hari Kiamat akan terjadi agar bisa bersiap di menit terakhir. Namun di dalam Al-Qur’an, Allah Swt. justru merahasiakan kepastian waktunya seperti halnya rahasia datangnya ujian mendadak di sekolah agar semua murid belajar tekun setiap hari.',
    gambarIdx: 6,
    gambar: {
      caption: 'Amati alur enam tahapan peristiwa setelah kiamat menuju pembalasan amal!',
      alt: 'Diagram tahapan Yaumul Barzakh sampai Yaumul Jaza',
    },
  },
  'pai-b8-s1': {
    teksIdx: 6,
    teks: 'Kisah Kelas 5: Saat lomba cerdas cermat berlangsung, teman sebangkumu sempat mengajak memilih kelompok hanya berdasarkan teman bermain yang berasal dari satu daerah saja. Padahal Islam mengajarkan persaudaraan sejati kepada sesama saudara Muslim, sebangsa, maupun seluruh umat manusia.',
    gambarIdx: 8,
    gambar: {
      caption: 'Perhatikan tiga lingkup persaudaraan (Ukhuwah) dan adab berteman pada diagram!',
      alt: 'Diagram tiga lingkup Ukhuwah Islamiyah, Wathaniyah, Basyariyah',
    },
  },
  'pai-b9-s1': {
    teksIdx: 9,
    teks: 'Liputan Iduladha Desa Juwetkenongo, Porong: Menjelang siang pada tanggal 10 Zulhijah, panitia kurban masjid menyerahkan paket daging segar di wadah anyaman bambu kepada lansia, tukang becak, dan tetangga sekitar tanpa membeda-bedakan latar belakangnya. Senyum syukur tampak di wajah warga yang menerima.',
    gambarIdx: 4,
    gambar: {
      caption: 'Cermati bagan syarat hewan kurban dan urutan rukun haji!',
      alt: 'Bagan rukun haji dan ketentuan hewan kurban',
    },
  },
  'pai-b10-s1': {
    teksIdx: 7,
    teks: 'Kisah Keteladanan: Ketika malam hari, Khalifah Umar bin Khattab r.a. gemar menyamar berkeliling kampung memeriksa keadaan rakyatnya. Suatu malam beliau mendengar anak kecil menangis kelaparan sementara ibunya merebus batu agar anak-anaknya tertidur. Seketika itu juga beliau memanggul sendiri karung gandum ke rumah tersebut.',
    gambarIdx: 5,
    gambar: {
      caption: 'Amati kartu jasa dan gelar keempat Khulafaurrasyidin!',
      alt: 'Kartu gelar dan jasa Khulafaurrasyidin',
    },
  },
  'pp-b3-s1': {
    teksIdx: 5,
    teks: 'Cerita Singkat: Saat bazar budaya SD, kelompok Rudi merasa tarian daerah asalnya jauh lebih hebat dan merendahkan penampilan tarian teman dari daerah lain. Sikap merasa budaya sendiri paling unggul lalu meremehkan budaya lain sangat berbahaya bagi keutuhan NKRI.',
    tabelIdx: 6,
    tabel: {
      judul: 'Data Festival Budaya Nusantara Kelas 5',
      kolom: ['Provinsi Asal', 'Contoh Kesenian / Pakaian Adat'],
      baris: [
        ['Jawa Timur (Sidoarjo)', 'Tari Banjar Kemuning & Batik Jetis'],
        ['Sumatera Barat', 'Tari Piring & Rumah Gadang'],
        ['Bali & Papua', 'Tari Pendet / Honai & Tari Perang'],
      ],
    },
  },
  'pp-b4-s1': {
    teksIdx: 8,
    teks: 'Pengamatan Lingkungan Porong: Hujan lebat turun selama dua jam di Desa Gedang. Warga melihat aliran selokan tersumbat bungkus plastik dan ranting kering sehingga air mulai menggenangi jalan kampung. Ketua RT mengajak warga berkumpul membersihkan selokan pada Minggu pagi.',
    gambarIdx: 5,
    gambar: {
      caption: 'Amati susunan wilayah NKRI, batas Kabupaten Sidoarjo, dan cara menjaga fasilitas umum!',
      alt: 'Diagram hierarki NKRI dan wilayah Sidoarjo',
    },
  },
  'bi-b5-s1': {
    teksIdx: 6,
    teks: 'Pesan Daring Mencurigakan: Ketika Rani sedang mencari artikel tugas sekolah di internet, tiba-tiba muncul jendela kotak bertuliskan "Selamat! Nomor HP Anda menang hadiah 5 juta, klik tautan ini dan masukkan kode PIN rekening orang tua sekarang!" Rani langsung menghentikan halaman itu dan melaporkannya kepada ayah.',
    gambarIdx: 5,
    gambar: {
      caption: 'Perhatikan pedoman struktur surel santun dan etika warga dunia digital!',
      alt: 'Diagram literasi digital dan tata cara menulis surel',
    },
  },
  'bi-b6-s1': {
    teksIdx: 8,
    teks: 'Situasi Perpustakaan Daerah: Pengunjung ingin mengetahui pukul berapa Museum Mpu Tantular di Buduran Sidoarjo tutup dan berapa harga tiket masuk pelajar dari sebuah papan informasi berukuran besar. Ia tidak membaca semua kalimat dari awal hingga akhir, melainkan langsung melompat mencari angka jam dan rupiah.',
    tabelIdx: 6,
    tabel: {
      judul: 'Jadwal Kunjungan Edukasi Museum Kelas 5',
      kolom: ['Komponen Informasi', 'Keterangan Data'],
      baris: [
        ['Hari & Tanggal', 'Sabtu, 24 Mei 2026'],
        ['Waktu Kumpul', 'Pukul 07.00 WIB di halaman sekolah'],
        ['Lokasi Tujuan', 'Museum Mpu Tantular, Buduran, Sidoarjo'],
      ],
    },
  },
  'bi-b7-s1': {
    teksIdx: 8,
    teks: 'Cuplikan Paragraf Ekosistem: Sampah plastik sekali pakai yang dibuang ke aliran Kali Porong membutuhkan ratusan tahun untuk terurai. Akibatnya, plastik menyumbat saluran irigasi tambak dan mengancam ikan bandeng. Oleh karena itu, pelajar kelas 5 diajak membiasakan membawa botol minum guna ulang setiap hari ke sekolah.',
    tabelIdx: 5,
    tabel: {
      judul: 'Panduan Umum Penyusunan Karangan Ilmiah Populer',
      kolom: ['Tahap Penulisan', 'Fokus Penulis'],
      baris: [
        ['Bagian Awal', 'Menyampaikan isu atau pendapat utama penulis secara jelas'],
        ['Bagian Tengah', 'Menyajikan data, contoh nyata, dan alasan logis pendukung'],
        ['Bagian Akhir', 'Menguatkan simpulan agar pembaca tergerak bertindak baik'],
      ],
    },
  },
  'bi-b8-s1': {
    teksIdx: 6,
    teks: 'Peristiwa di Kantin Sekolah: Edo tanpa sengaja menumpahkan air minumnya sendiri karena tertabrak saat antre. Dua anak di meja sebelah menertawakan Edo berulang kali dan memberinya julukan yang menyakitkan hati setiap hari lewat pesan grup.',
    gambarIdx: 5,
    gambar: {
      caption: 'Perhatikan diagram susunan pidato, ciri pantun nasihat, dan kalimat saran santun!',
      alt: 'Diagram struktur pidato dan pantun nasihat',
    },
  },
  'mtk-b5-s1': {
    teksIdx: 9,
    teks: 'Cerita Pengukuran Taman: Pak RT berencana menanami halaman balai RW di Porong berbentuk persegi panjang berukuran panjang 15 m dan lebar 10 m dengan rumput hias, namun di tengahnya disisakan kolam ikan persegi dengan panjang sisi 4 m yang tidak ikut ditanami rumput.',
    gambarIdx: 4,
    gambar: {
      caption: 'Perhatikan diagram rumus luas bangun datar (persegi, segitiga, trapesium, belah ketupat)!',
      alt: 'Diagram rumus luas bangun datar',
    },
  },
  'mtk-b6-s1': {
    teksIdx: 7,
    teks: 'Catatan Pengamatan Penggaris Segitiga: Roni mengukur dua buah sudut lancip pada sebuah penggaris kayu berbentuk segitiga siku-siku. Salah satu sudutnya pasti tepat membentuk sudut siku-siku (90°), dan sudut lancip kedua berukuran 35°.',
    gambarIdx: 5,
    gambar: {
      caption: 'Gunakan bagan busur derajat dan konsep sudut jarum jam (1 jam = 30°)!',
      alt: 'Diagram busur derajat dan sudut jarum jam',
    },
  },
  'mtk-b7-s1': {
    teksIdx: 8,
    teks: 'Percobaan Sedotan Geometri: Ibu guru membagikan 3 batang sedotan kepada tiap anak dengan ukuran masing-masing 7 cm, 7 cm, dan 10 cm. Siswa diminta merangkainya menjadi bangun segitiga tertutup lalu mengamati besar dua sudut di hadapan sisi yang sama panjang.',
    gambarIdx: 4,
    gambar: {
      caption: 'Amati diagram klasifikasi segitiga dan perbandingan ciri bangun segiempat!',
      alt: 'Bagan ciri segitiga dan segiempat',
    },
  },
  'mtk-b8-s1': {
    teksIdx: 5,
    teks: 'Data Produksi UMKM: Sentra kerajinan kulit di Tanggulangin Sidoarjo mencatat penjualan tas ransel sekolah selama empat bulan berturut-turut menggunakan simbol gambar tas. Setiap satu gambar tas utuh mewakili 8 buah tas yang terjual di toko.',
    gambarIdx: 9,
    gambar: {
      caption: 'Amati grafik diagram batang contoh dan aturan penyajian skala pada sumbu tegak!',
      alt: 'Diagram batang hobi siswa dan cara membaca skala grafik',
    },
  },
  'mtk-b9-s1': {
    teksIdx: 8,
    teks: 'Cerita Belanja Akhir Pekan: Ayah bersama Rama pergi ke toko olahraga di Sidoarjo membawa uang sebesar Rp800.000. Di sana Rama memilih satu buah sepeda anak seharga Rp645.000 sesuai label harga resmi di etalase toko.',
    gambarIdx: 6,
    gambar: {
      caption: 'Perhatikan kartu nilai tempat ratusan ribuan hingga satuan untuk mengurutkan bilangan!',
      alt: 'Kartu nilai tempat enam angka sampai ratusan ribu',
    },
  },
  'ipas-b5-s1': {
    teksIdx: 9,
    teks: 'Pengamatan UKS Sekolah: Setelah berlari mengelilingi lapangan, dua anak makan siang sangat terburu-buru karena waktu istirahat hampir habis. Akibatnya salah satu anak mengeluh perutnya terasa perih sebab makanan ditelan dalam potongan besar sebelum lumat.',
    tabelIdx: 6,
    tabel: {
      judul: 'Catatan Tahapan Usia Manusia di Lingkungan Posyandu',
      kolom: ['Kelompok Usia', 'Ciri Umum Pengamatan'],
      baris: [
        ['0–1 tahun / 1–5 tahun', 'Menyusu, belajar tengkurap, berjalan, dan berbicara'],
        ['6–18 tahun', 'Masa sekolah dasar hingga perubahan pubertas remaja'],
        ['19–59 tahun / ≥ 60 tahun', 'Puncak produktivitas kerja hingga masa lanjut usia'],
      ],
    },
  },
  'ipas-b6-s1': {
    teksIdx: 8,
    teks: 'Berita Pesisir Jawa Timur: Petugas perairan menemukan praktik penangkapan ikan memakai bahan peledak di sekitar gugusan terumbu karang dangkal. Dalam sekejap ribuan ikan kecil ikut mati dan rumah terumbu karang yang butuh puluhan tahun untuk tumbuh hancur berantakan.',
    tabelIdx: 4,
    tabel: {
      judul: 'Daftar Sumber Daya Alam di Lingkungan Indonesia',
      kolom: ['Jenis SDA', 'Contoh di Sekitar Kita'],
      baris: [
        ['Energi & Air', 'Sinar matahari, angin laut, air Sungai Porong'],
        ['Pertambangan', 'Minyak bumi, gas alam, batu bara, timah'],
        ['Hayati', 'Hutan bakau (mangrove), padi, ikan bandeng'],
      ],
    },
  },
  'ipas-b7-s1': {
    teksIdx: 9,
    teks: 'Kisah UMKM Sidoarjo: Pak Slamet mengelola usaha pembuatan kerupuk udang rumahan yang mempekerjakan delapan tetangga di sekitar Porong. Ketika siswa dan warga sekitar memilih membeli jajanan lokal saat acara sekolah, perputaran rezeki langsung menghidupkan ekonomi warga sekitar.',
    tabelIdx: 7,
    tabel: {
      judul: 'Contoh Aktivitas Ekonomi Warga di Sekitar Sidoarjo',
      kolom: ['Bidang Usaha', 'Contoh Hasil / Peran Utama'],
      baris: [
        ['Penghasil Barang', 'Petani tambak, perajin batik Jetis, perajin tas'],
        ['Penghasil Jasa', 'Layanan pendidikan, kesehatan, angkutan, kurir'],
      ],
    },
  },
  'ipas-b8-s1': {
    teksIdx: 5,
    teks: 'Catatan Kebersihan Sungai: Menjelang musim penghujan, petugas pengairan mengangkut berton-ton tumpukan kantong plastik, styrofoam, dan popok bekas dari pintu air sungai. Aliran sungai pun menjadi keruh, berbau, dan meluap ke permukiman warga.',
    tabelIdx: 9,
    tabel: {
      judul: 'Kode Warna Tempat Sampah Program Adiwiyata Sekolah',
      kolom: ['Warna Wadah', 'Jenis Limbah yang Dimasukkan'],
      baris: [
        ['Hijau', 'Sisa makanan, daun kering, kulit buah'],
        ['Kuning', 'Botol plastik bersih, kertas bekas, kaleng minuman'],
        ['Merah', 'Baterai bekas, pecahan kaca lampu, limbah beracun'],
      ],
    },
  },
  'pjok-b5-s1': {
    teksIdx: 8,
    teks: 'Peringatan Guru PJOK: Saat latihan melompat dari peti lompat rendah, ada siswa yang lupa menekuk lutut ketika kedua kaki menyentuh lantai. Tubuh menjadi kaku seperti tongkat kayu sehingga getaran keras langsung menghantam persendian lutut dan punggung bawah.',
    tabelIdx: 6,
    tabel: {
      judul: 'Daftar Aktivitas Latihan Ketangkasan Senam Lantai',
      kolom: ['Nomor Latihan', 'Keterangan Singkat'],
      baris: [
        ['Latihan 1', 'Berjalan meniti balok keseimbangan atau sikap kapal terbang'],
        ['Latihan 2', 'Berpegangan kuat pada palang tunggal sekolah'],
        ['Latihan 3', 'Menggulingkan badan ke depan di atas matras busa'],
        ['Latihan 4', 'Melompat dan menjejakkan kedua kaki aman ke matras'],
      ],
    },
  },
  'pjok-b6-s1': {
    teksIdx: 8,
    teks: 'Kegiatan Senam Pagi SD: Setiap hari Jumat pagi seluruh siswa kelas 5 berbaris rapi di halaman sekolah melaksanakan senam irama bersama. Wajah siswa tampak ceria mengikuti ketukan musik gembira selama 25 menit sebelum masuk kelas.',
    gambarIdx: 5,
    gambar: {
      caption: 'Amati diagram langkah kaki, ayunan lengan, dan tahapan gerak berirama!',
      alt: 'Diagram jenis langkah kaki dan ayunan lengan senam irama',
    },
  },
  'pjok-b7-s1': {
    teksIdx: 8,
    teks: 'Situasi di Kolam Renang Umum: Ketika sedang menunggu giliran latihan gaya dada di tepi kolam, kamu melihat seorang anak kecil tergelincir ke bagian kolam yang lebih dalam dan tangannya melambai-lambai panik.',
    gambarIdx: 6,
    gambar: {
      caption: 'Cermati bagan teknik renang gaya dada dan daftar aturan keselamatan kolam air!',
      alt: 'Diagram gerak dasar renang gaya dada dan keselamatan di kolam',
    },
  },
  'pjok-b8-s1': {
    teksIdx: 9,
    teks: 'Pengamatan Praktik PJOK: Setelah melakukan pemanasan dan lari bolak-balik (shuttle run) sebanyak 4 kali, siswa diminta berhenti sejenak dan meraba pergelangan tangannya. Terasa jelas ketukan pembuluh darah menjadi jauh lebih cepat daripada saat duduk santai di kelas.',
    gambarIdx: 7,
    gambar: {
      caption: 'Perhatikan bagan komponen kebugaran jasmani dan latihan peningkatan daya tahan!',
      alt: 'Diagram komponen kebugaran jasmani siswa SD',
    },
  },
  'pjok-b9-s1': {
    teksIdx: 9,
    teks: 'Skenario Pencegahan Risiko: Sepulang latihan sepak bola di lapangan kampung, seorang remaja yang tidak dikenal mendekati kerumunan anak kelas 5 dan menawarkan permen berwarna aneh gratis sambil meminta jangan bercerita kepada orang tua.',
    gambarIdx: 5,
    gambar: {
      caption: 'Amati infografis zat berbahaya rokok, miras, NAPZA, dan cara tegas menolaknya!',
      alt: 'Infografis bahaya rokok, miras, NAPZA dan pencegahan',
    },
  },
  'seni-u7-s1': {
    teksIdx: 8,
    teks: 'Pengamatan Alam Pesisir: Saat melihat pemandangan sawah dan matahari terbenam di langit, garis pertemuan dataran dengan langit selalu tampak datar memanjang tenang, berbeda dengan tiang bendera tinggi yang memberi kesan tegak berwibawa.',
    tabelIdx: 6,
    tabel: {
      judul: 'Daftar Istilah Pengamatan Karya Gambar Dua Dimensi',
      kolom: ['Istilah Seni Rupa', 'Fokus Pengamatan'],
      baris: [
        ['Titik & Garis', 'Elemen awal pembentuk coretan dan kontur benda'],
        ['Bidang & Bentuk', 'Pertemuan garis yang membentuk bangun datar atau volume'],
        ['Warna, Tekstur, Gelap-Terang', 'Pemberian kesan suasana, rabaan permukaan, dan cahaya'],
      ],
    },
  },
  'seni-u8-s1': {
    teksIdx: 9,
    teks: 'Persiapan Praktik Menggambar: Guru Seni Rupa meletakkan satu pot tanaman lidah mertua di depan meja tengah kelas 5. Siswa menyiapkan peralatan menggambar di atas bangku masing-masing sebelum mulai mengamati arah cahaya dan ukuran pot dibanding daunnya.',
    tabelIdx: 7,
    tabel: {
      judul: 'Perbandingan Objek Nyata Tanaman Pot di Taman Sekolah',
      kolom: ['Bagian Tanaman', 'Ukuran Pengamatan Nyata'],
      baris: [
        ['Pot tanah liat', 'Tinggi 18 cm, lebar bagian atas 20 cm'],
        ['Batang & Daun utama', 'Tinggi menjulang 30 cm di atas bibir pot'],
        ['Kelopak bunga mekar', 'Diameter 5 cm di puncak tangkai'],
      ],
    },
  },
  'seni-u9-s1': {
    teksIdx: 8,
    teks: 'Kisah Kampung Batik Jetis Sidoarjo: Berbeda dengan batik keraton Yogyakarta dan Solo yang cenderung berwarna cokelat sogan dan hitam kalem, para pengrajin di Sidoarjo sebagai kota pesisir memilih pewarna alami dan sintetis yang cerah seperti merah, hijau cerah, kuning keemasan, dan biru.',
    tabelIdx: 5,
    tabel: {
      judul: 'Perlengkapan Workshop Membatik Tulis Pemula',
      kolom: ['Nama Peralatan', 'Kegunaan Umum dalam Studio'],
      baris: [
        ['Kain Mori & Gawang', 'Bidang gambar kain dan rangka penyangga jemuran'],
        ['Wajan Kecil, Kompor, & Malam', 'Pemanas lilin perintang warna'],
        ['Alat Tulis Cair (Canting)', 'Pena tembaga penoreh lilin di atas kain'],
      ],
    },
  },
  'seni-u10-s1': {
    teksIdx: 8,
    teks: 'Catatan Pameran Karya Siswa: Ketika siswa menggambar motif kupu-kupu berwarna biru muda di atas kertas latar berwarna biru laut yang hampir sama persis, gambar motifnya tampak kabur dan sulit dikenali dari kejauhan.',
    tabelIdx: 6,
    tabel: {
      judul: 'Pilihan Penataan Pola Ragam Hias Berdasarkan Media',
      kolom: ['Bentuk Media Benda', 'Pilihan Tata Letak Pola'],
      baris: [
        ['Piring keramik bundar / kipas lipat', 'Menyebar melingkar dari titik tengah'],
        ['Pinggiran taplak meja / bingkai', 'Berulang memanjang di tepi & pojok'],
        ['Permukaan kain batik persegi', 'Beraturan berulang selang-seling simetris'],
      ],
    },
  },
  'seni-u11-s1': {
    teksIdx: 8,
    teks: 'Tata Tertib Keselamatan Kelas Prakarya: Kelompok Melati membawa botol air mineral plastik yang agak tebal dan kerdus bekas untuk dipotong menjadi wadah alat tulis. Sebelum mulai memotong, guru mengingatkan posisi jari tangan penahan agar jauh dari mata pisau.',
    tabelIdx: 4,
    tabel: {
      judul: 'Gerakan Pengelolaan Limbah Rumah Tangga Ramah Lingkungan',
      kolom: ['Tahap Pengelolaan', 'Langkah Tindakan Siswa'],
      baris: [
        ['Mengurangi timbulan sampah', 'Memakai tempat makan & botol minum bawaan sendiri'],
        ['Memanfaatkan ulang wadah', 'Menjadikan kaleng biskuit bersih sebagai tempat spidol'],
        ['Mengolah ulang bahan bekas', 'Mengubah tutup botol plastik menjadi mozaik bingkai'],
      ],
    },
  },
  'seni-u12-s1': {
    teksIdx: 9,
    teks: 'Kreasi Daur Ulang Kertas: Setelah lembaran kertas daur ulang hasil penyaringan bubur kertas kering sempurna, teksturnya terlihat agak polos dan berwarna abu-abu kecokelatan. Siswa bebas berkreasi menghiasnya menjadi kartu ucapan Hari Guru yang cantik.',
    tabelIdx: 5,
    tabel: {
      judul: 'Daftar Hasil Kerajinan Bahan Kertas Bekas',
      kolom: ['Teknik Olahan', 'Contoh Produk Bermanfaat'],
      baris: [
        ['Pulping (Bubur Kertas)', 'Topeng karnaval, pot kecil, vas hias'],
        ['Quilling & Anyaman Strip', 'Bingkai foto, tatakan gelas, keranjang mini'],
      ],
    },
  },
  'smk-u4-s1': {
    teksIdx: 7,
    teks: 'Festival Lagu Daerah Sekolah: Setiap kelas 5 diminta membawakan satu lagu tradisional khas Jawa Timur disertai tepuk tangan dan alat musik ritmis sederhana agar terasa semarak saat pentas seni akhir semester.',
    gambarIdx: 5,
    gambar: {
      caption: 'Amati diagram tangga nada, perbedaan alat musik melodis–ritmis, dan tanda tempo/dinamika!',
      alt: 'Diagram tangga nada C mayor dan alat musik',
    },
  },
  'smk-u5-s1': {
    teksIdx: 5,
    teks: 'Etika Konser Musik Tradisional: Malam itu panggung pendopo kabupaten menampilkan pertunjukan karawitan dan kolaborasi angklung pelajar SD. Seluruh penonton duduk tenang menikmati alunan gamelan tanpa berbicara keras saat lagu berlangsung.',
    gambarIdx: 8,
    gambar: {
      caption: 'Perhatikan foto pertunjukan seni dan musik daerah Nusantara di atas!',
      alt: 'Foto pertunjukan seni musik dan budaya Nusantara',
    },
  },
  'en-u6-s1': {
    tabelIdx: 4,
    tabel: {
      judul: 'Subject–Verb Rule Table: Use vs Uses',
      kolom: ['Subject Group', 'Example Subjects'],
      baris: [
        ['Singular Third Person', 'He, She, It, Andi, The cat'],
        ['I / You / Plural Subjects', 'I, You, We, They, Budi and Sinta'],
      ],
    },
    gambarIdx: 7,
    gambar: {
      caption: 'Look at the Body Parts & Functions diagram to plan your answer!',
      alt: 'Diagram parts of the body and subject-verb agreement',
    },
  },
  'en-u7-s1': {
    tabelIdx: 4,
    tabel: {
      judul: 'Vocabulary Prompt: Opposite Adjectives',
      kolom: ['Animal / Object', 'Given Pair Hint'],
      baris: [
        ['Rabbit vs Turtle', 'Speed comparison (cepat vs lambat)'],
        ['New Book vs Old Book', 'Condition comparison'],
      ],
    },
    gambarIdx: 6,
    gambar: {
      caption: 'Use the height and adjective comparison chart as visual guidance!',
      alt: 'Visual chart of adjective degrees and tall comparison',
    },
  },
  'en-u8-s1': {
    tabelIdx: 7,
    tabel: {
      judul: 'Student Height Measurement Data (Grade 5B)',
      kolom: ['Student Name', 'Height (cm)'],
      baris: [
        ['Rani', '140 cm'],
        ['Siti', '135 cm'],
      ],
    },
    gambarIdx: 6,
    gambar: {
      caption: 'Study the visual Comparative Degree bar chart (-er + than)!',
      alt: 'Height comparison bar chart in English',
    },
  },
  'en-u9-s1': {
    teksIdx: 5,
    teks: 'Safari Zoo Note: In Taman Safari Prigen, our guide shows us three grass-eating animals: a zebra (140 cm tall), a deer (120 cm tall), and a giraffe whose neck reaches nearly 500 cm tall to eat leaves at the top of acacia trees.',
    gambarIdx: 4,
    gambar: {
      caption: 'Observe the Superlative Degree visual comparison chart!',
      alt: 'Chart showing superlative degree rules',
    },
  },
  'en-u10-s1': {
    teksIdx: 7,
    teks: 'School Field Announcement: Every August 17th morning, students wear red and white uniforms in the school yard in Porong. After the flag ceremony, teachers organize fun traditional Indonesian games filled with laughter and teamwork.',
    tabelIdx: 6,
    tabel: {
      judul: 'Month Order Reference Table',
      kolom: ['Order Number', 'Indonesian Month Name'],
      baris: [
        ['Bulan ke-9', 'September'],
        ['Bulan ke-10', 'Oktober'],
        ['Bulan ke-11', 'November'],
      ],
    },
  },
  'jw-w5-s1': {
    teksIdx: 8,
    teks: 'Pitutur Wong Tuwa: Ing desa ana tetembungan lawas kang dielingake dening bapak lan ibu guru saben dina. Bocah kang sregep ngrawat tanduran lan sinau kanthi temen bakal ngrasakake asile ing tembe mburi.',
    tabelIdx: 5,
    tabel: {
      judul: 'Cathetan Basa Ngoko lan Krama',
      kolom: ['Tembung Ngoko', 'Konteks Panggunaan'],
      baris: [
        ['Ibu / Bapak (tiyang sepuh)', 'Ngagem basa Krama Alus / Inggil'],
        ['Kanca sabaya', 'Ngagem basa Ngoko Lugu / Alus'],
      ],
    },
  },
  'jw-w6-s1': {
    teksIdx: 9,
    teks: 'Kahanan Ing Kelas: Nalika dolanan ing latar sekolah, ana bocah sing tansah ngarani cacade awake kancane nganggo tembung panyendhu nganti kancane mau isin lan sedhih ora gelem metu kelas.',
    gambarIdx: 8,
    gambar: {
      caption: 'Gatekna diagram Basa Rinengga (Panyandra, Panyendhu, Pepindhan, Parikan)!',
      alt: 'Bagan Basa Rinengga Basa Jawa Kelas 5',
    },
  },
  'jw-w7-s1': {
    teksIdx: 9,
    teks: 'Kahanan Saiki: Saiki akeh bocah luwih seneng dolanan gawai tinimbang nonton pagelaran wayang kulit ing pendhapa utawa nyinaoni crita Pandhawa Lima sing kebak pitutur budi pekerti luhur.',
    gambarIdx: 5,
    gambar: {
      caption: 'Gatekna bagan piranti pagelaran wayang kulit lan urutan tokoh Pandhawa!',
      alt: 'Diagram piranti wayang dan Pandhawa Lima',
    },
  },
  'jw-w8-s1': {
    tabelIdx: 7,
    tabel: {
      judul: 'Pandhuan Basa Ngoko Tumuju Basa Krama Alus',
      kolom: ['Tembung Ngoko', 'Konteks Tumindak Wong Tuwa'],
      baris: [
        ['Bapak / Ibu lagi ...', 'Ngagem tembung pakurmatan Krama Inggil'],
        ['maca / koran / omah', 'Diowahi manut unggah-ungguh kang alus'],
      ],
    },
    gambarIdx: 4,
    gambar: {
      caption: 'Gatekna bagan 20 Aksara Jawa Nglegena lan sandhangan swara/panyigeg!',
      alt: 'Diagram Aksara Jawa dan sandhangan',
    },
  },
  'btq-b1-s1': {
    gambarIdx: 7,
    gambar: {
      caption: 'Perhatikan ilustrasi anak mengaji memperhatikan hukum bacaan Nun Sukun dan Mim Sukun!',
      alt: 'Santri mengaji Al-Qur’an memperhatikan hukum bacaan Mim Sukun',
    },
  },
  'btq-b2-s1': {
    gambarIdx: 6,
    gambar: {
      caption: 'Amati bagan pembagian Mad Thabi’i (2 harakat) dan Mad Far’i sebelum menjawab!',
      alt: 'Diagram hukum bacaan Mad Thabi’i dan Mad Far’i',
    },
  },
  'btq-b3-s1': {
    gambarIdx: 5,
    gambar: {
      caption: 'Cermati bagan 5 bacaan Gharib (Saktah, Imalah, Isymam, Tashil, Naql) di atas!',
      alt: 'Diagram 5 bacaan Gharib dalam Al-Qur’an',
    },
  },
  'btq-b4-s1': {
    gambarIdx: 3,
    gambar: {
      caption: 'Amati gambar latihan membaca Al-Qur’an tartil dan perhatikan huruf Qalqalah!',
      alt: 'Santri mengaji Al-Qur’an dengan tartil',
    },
  },
};

function attachToPGQuestion(
  questions: PGQuestion[],
  preferredIndex: number,
  patch: Partial<Pick<PGQuestion, 'stimulusTeks' | 'stimulusTabel' | 'stimulusGambar'>>,
): PGQuestion[] {
  const next = [...questions];
  let targetIdx = preferredIndex;
  const isOccupied = (q?: PGQuestion) =>
    !q || Boolean(q.stimulusTeks || q.stimulusTabel || q.stimulusGambar);

  if (isOccupied(next[targetIdx])) {
    const freeIdx = next.findIndex((q) => !isOccupied(q));
    if (freeIdx === -1) return next;
    targetIdx = freeIdx;
  }
  next[targetIdx] = { ...next[targetIdx], ...patch };
  return next;
}

function attachToUraianQuestion(
  questions: UraianQuestion[],
  preferredIndex: number,
  patch: Partial<Pick<UraianQuestion, 'stimulusTeks' | 'stimulusTabel' | 'stimulusGambar'>>,
): UraianQuestion[] {
  const next = [...questions];
  let targetIdx = preferredIndex;
  const isOccupied = (q?: UraianQuestion) =>
    !q || Boolean(q.stimulusTeks || q.stimulusTabel || q.stimulusGambar);

  if (isOccupied(next[targetIdx])) {
    const freeIdx = next.findIndex((q) => !isOccupied(q));
    if (freeIdx === -1) return next;
    targetIdx = freeIdx;
  }
  next[targetIdx] = { ...next[targetIdx], ...patch };
  return next;
}

export function enrichLiteracyAndKnowledge(sb: SubBabData): SubBabData {
  const visual = DIAGRAM_BY_SUBBAB[sb.id];

  // 1. Ensure Material has real visual image/diagram (never null file)
  let updatedGambar = sb.gambar ? [...sb.gambar] : [];
  if (visual) {
    if (updatedGambar.length === 0) {
      updatedGambar = [
        {
          id: `${sb.id}-img-1`,
          file: visual.file,
          caption: visual.caption,
          alt: visual.alt,
          prompt: visual.alt,
          model: 'MauPintar-Diagram',
          dibuatAI: false,
          statusCek: 'ok',
          visualType: visual.file.endsWith('.svg') ? 'diagram-html' : 'illustration',
        },
      ];
    } else {
      updatedGambar = updatedGambar.map((g, idx) =>
        idx === 0 && !g.file
          ? {
              ...g,
              file: visual.file,
              caption: g.caption || visual.caption,
              alt: g.alt || visual.alt,
              statusCek: 'ok',
            }
          : g,
      );
      // For btq-b3-s1 and bi-b6-s1, if there is also a dedicated diagram or photo, keep single clean primary or add SVG diagram
      if (sb.id === 'btq-b3-s1' && !updatedGambar.some((g) => g.file === '/assets/diagrams/btq_gharib.svg')) {
        updatedGambar.push({
          id: `${sb.id}-diagram-gharib`,
          file: '/assets/diagrams/btq_gharib.svg',
          caption: visual.caption,
          alt: visual.alt,
          prompt: visual.alt,
          model: 'MauPintar-Diagram',
          dibuatAI: false,
          statusCek: 'ok',
          visualType: 'diagram-html',
        });
      }
      if (sb.id === 'bi-b6-s1' && !updatedGambar.some((g) => g.file?.includes('bi_kunjungan_museum'))) {
        updatedGambar.push({
          id: `${sb.id}-foto-museum`,
          file: '/src/assets/images/bi_kunjungan_museum_1797155456341.jpg',
          caption: 'Kunjungan edukasi siswa ke museum sejarah lokal untuk membaca brosur wisata dan pengumuman.',
          alt: 'Siswa membaca papan informasi dan brosur saat kunjungan edukasi ke museum',
          prompt: 'Kunjungan edukasi siswa ke museum lokal',
          model: 'gemini-nano-banana',
          dibuatAI: true,
          statusCek: 'ok',
          visualType: 'illustration',
        });
      }
    }
  }

  // 2. Ensure Material has rich, concise broad-insight penjelasan (>= 2 sections)
  let updatedPenjelasan = [...sb.penjelasan];
  const broadSec = BROAD_INSIGHT_SECTIONS[sb.id];
  if (broadSec && !updatedPenjelasan.some((s) => s.judul === broadSec.judul)) {
    updatedPenjelasan.push(broadSec);
  }

  // 3. Ensure PG (20 questions) has all 3 stimuli: stimulusTeks, stimulusTabel, stimulusGambar
  let updatedPilgan = [...sb.pilgan];
  const primaryImageFile =
    updatedGambar.find((g) => g.file?.endsWith('.svg'))?.file ||
    updatedGambar.find((g) => g.file)?.file ||
    visual?.file ||
    '/assets/aistudio/logo_maupintar_282e2273.png';

  if (!updatedPilgan.some((q) => q.stimulusGambar)) {
    const pgSpec = PG_GAMBAR_CAPTION_MAP[sb.id];
    updatedPilgan = attachToPGQuestion(updatedPilgan, pgSpec?.idx ?? 15, {
      stimulusGambar: {
        file: pgSpec?.file || primaryImageFile,
        caption: pgSpec?.caption || visual?.caption || `Amati media visual ${sb.babJudul}!`,
        alt: pgSpec?.alt || visual?.alt || sb.babJudul,
      },
    });
  }
  if (!updatedPilgan.some((q) => q.stimulusTabel) && sb.tabel && sb.tabel.length > 0) {
    updatedPilgan = attachToPGQuestion(updatedPilgan, 10, {
      stimulusTabel: sb.tabel[0],
    });
  }
  if (!updatedPilgan.some((q) => q.stimulusTeks) && sb.artikelPemahaman) {
    updatedPilgan = attachToPGQuestion(updatedPilgan, 5, {
      stimulusTeks: sb.artikelPemahaman.paragraf[0],
    });
  }

  // 4. Ensure Uraian (10 questions) has all 3 stimuli: stimulusTeks, stimulusTabel, stimulusGambar
  let updatedUraian = [...sb.uraian];
  const urSpec = URAIAN_STIMULUS_MAP[sb.id];

  if (!updatedUraian.some((u) => u.stimulusTeks)) {
    updatedUraian = attachToUraianQuestion(updatedUraian, urSpec?.teksIdx ?? 7, {
      stimulusTeks:
        urSpec?.teks ||
        sb.artikelPemahaman?.paragraf[0] ||
        `Bacaan Kontekstual: ${sb.pengertian}`,
    });
  }
  if (!updatedUraian.some((u) => u.stimulusTabel)) {
    const fallbackTabel: TableBlock = sb.tabel?.[0] ?? {
      judul: `Ringkasan Data ${sb.babJudul}`,
      kolom: ['Aspek', 'Keterangan'],
      baris: sb.contoh.slice(0, 2).map((c, idx) => [`Contoh ${idx + 1}`, c]),
    };
    updatedUraian = attachToUraianQuestion(updatedUraian, urSpec?.tabelIdx ?? 6, {
      stimulusTabel: urSpec?.tabel || fallbackTabel,
    });
  }
  if (!updatedUraian.some((u) => u.stimulusGambar)) {
    updatedUraian = attachToUraianQuestion(updatedUraian, urSpec?.gambarIdx ?? 5, {
      stimulusGambar: {
        file: urSpec?.gambar?.file || primaryImageFile,
        caption: urSpec?.gambar?.caption || visual?.caption || `Amati gambar pendukung ${sb.babJudul}!`,
        alt: urSpec?.gambar?.alt || visual?.alt || sb.babJudul,
      },
    });
  }

  return {
    ...sb,
    gambar: updatedGambar,
    penjelasan: updatedPenjelasan,
    pilgan: updatedPilgan,
    uraian: updatedUraian,
  };
}
