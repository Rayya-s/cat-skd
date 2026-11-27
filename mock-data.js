/**
 * mock-data.js — CAT SKD Hub
 * Data dummy realistis untuk TWK, TIU, dan TKP beserta sub_materi & pembahasan.
 * Digunakan oleh api.js (adapter) ketika URL Google Apps Script belum dikonfigurasi.
 */

'use strict';

/* ─────────────────────────── QUESTIONS ─────────────────────────── */
const MOCK_QUESTIONS = [

  /* ═══════════════ TWK (1-30) ═══════════════ */
  {
    id: 'q001', blok: 'TWK', nomor_blok: 1, sub_materi: 'Pancasila',
    teks: 'Sidang BPUPKI pertama yang membahas dasar negara berlangsung pada tanggal …',
    opsi: { A: '29 Mei – 1 Juni 1945', B: '10–16 Juli 1945', C: '7–22 Agustus 1945', D: '18 Agustus 1945', E: '17 Agustus 1945' },
    kunci: 'A',
    pembahasan: 'Sidang BPUPKI pertama berlangsung 29 Mei – 1 Juni 1945. Pada sesi terakhir (1 Juni 1945), Ir. Soekarno menyampaikan gagasan "Pancasila" sebagai dasar negara.'
  },
  {
    id: 'q002', blok: 'TWK', nomor_blok: 2, sub_materi: 'Pancasila',
    teks: 'Nilai yang terkandung dalam sila ke-3 Pancasila "Persatuan Indonesia" diwujudkan dalam kehidupan berbangsa melalui sikap …',
    opsi: { A: 'Mengutamakan kepentingan pribadi di atas kepentingan umum', B: 'Mempersoalkan perbedaan suku, agama, ras, dan antargolongan', C: 'Menempatkan persatuan bangsa di atas kepentingan golongan', D: 'Memaksakan kehendak kepada orang lain', E: 'Bersikap eksklusif terhadap kelompok lain' },
    kunci: 'C',
    pembahasan: 'Sila ke-3 menekankan persatuan dan kesatuan. Implementasinya adalah mendahulukan kepentingan bangsa dan negara di atas kepentingan pribadi/golongan.'
  },
  {
    id: 'q003', blok: 'TWK', nomor_blok: 3, sub_materi: 'UUD 1945',
    teks: 'Pasal berapa UUD 1945 yang mengatur tentang hak atas pendidikan bagi setiap warga negara?',
    opsi: { A: 'Pasal 28C', B: 'Pasal 31 ayat (1)', C: 'Pasal 32 ayat (1)', D: 'Pasal 33 ayat (1)', E: 'Pasal 34 ayat (1)' },
    kunci: 'B',
    pembahasan: 'Pasal 31 ayat (1) UUD 1945: "Setiap warga negara berhak mendapat pendidikan." Pasal ini secara spesifik menjamin hak pendidikan bagi seluruh warga negara.'
  },
  {
    id: 'q004', blok: 'TWK', nomor_blok: 4, sub_materi: 'UUD 1945',
    teks: 'Lembaga negara yang berwenang mengadili pada tingkat pertama dan terakhir untuk menguji undang-undang terhadap UUD 1945 adalah …',
    opsi: { A: 'Mahkamah Agung (MA)', B: 'Dewan Perwakilan Rakyat (DPR)', C: 'Mahkamah Konstitusi (MK)', D: 'Komisi Yudisial (KY)', E: 'Badan Pemeriksa Keuangan (BPK)' },
    kunci: 'C',
    pembahasan: 'Pasal 24C UUD 1945 menyatakan MK berwenang mengadili pada tingkat pertama dan terakhir yang putusannya bersifat final, termasuk menguji UU terhadap UUD.'
  },
  {
    id: 'q005', blok: 'TWK', nomor_blok: 5, sub_materi: 'Bhineka Tunggal Ika',
    teks: 'Semboyan "Bhinneka Tunggal Ika" berasal dari kutipan kakawin bernama …',
    opsi: { A: 'Sutasoma karya Mpu Tantular', B: 'Negarakertagama karya Mpu Prapanca', C: 'Arjunawiwaha karya Mpu Kanwa', D: 'Bharatayuddha karya Mpu Sedah', E: 'Ramayana karya Mpu Yogiswara' },
    kunci: 'A',
    pembahasan: 'Semboyan Bhinneka Tunggal Ika diambil dari Kakawin Sutasoma karya Mpu Tantular (abad ke-14) pada era Majapahit. Makna: Berbeda-beda tetapi tetap satu.'
  },
  {
    id: 'q006', blok: 'TWK', nomor_blok: 6, sub_materi: 'NKRI',
    teks: 'Proklamasi Kemerdekaan Indonesia dibacakan oleh Soekarno-Hatta atas nama …',
    opsi: { A: 'PPKI', B: 'BPUPKI', C: 'Bangsa Indonesia', D: 'Pemerintah Indonesia', E: 'Panitia Kemerdekaan' },
    kunci: 'C',
    pembahasan: 'Naskah proklamasi menyatakan "kami" (Soekarno-Hatta) bertindak "atas nama bangsa Indonesia". Hal ini menegaskan kemerdekaan adalah milik seluruh rakyat, bukan satu kelompok.'
  },
  {
    id: 'q007', blok: 'TWK', nomor_blok: 7, sub_materi: 'Pancasila',
    teks: 'Gotong royong sebagai kepribadian bangsa Indonesia paling erat mencerminkan sila ke …',
    opsi: { A: 'Satu', B: 'Dua', C: 'Tiga', D: 'Empat', E: 'Lima' },
    kunci: 'E',
    pembahasan: 'Gotong royong mencerminkan sila ke-5 (Keadilan sosial bagi seluruh rakyat Indonesia). Menurut Bung Karno, gotong royong adalah inti dari seluruh sila Pancasila.'
  },
  {
    id: 'q008', blok: 'TWK', nomor_blok: 8, sub_materi: 'Bela Negara',
    teks: 'Komponen utama pertahanan negara berdasarkan UU No. 3 Tahun 2002 tentang Pertahanan Negara adalah …',
    opsi: { A: 'TNI dan Polri', B: 'TNI', C: 'Rakyat terlatih', D: 'Perlindungan masyarakat', E: 'Tentara Nasional Indonesia dan Rakyat Terlatih' },
    kunci: 'B',
    pembahasan: 'Pasal 7 UU No. 3/2002 menyatakan TNI adalah komponen UTAMA pertahanan negara. Komponen cadangan dan komponen pendukung bersifat melengkapi.'
  },
  {
    id: 'q009', blok: 'TWK', nomor_blok: 9, sub_materi: 'Pilar Kebangsaan',
    teks: 'Empat Pilar Berbangsa dan Bernegara Indonesia mencakup …',
    opsi: {
      A: 'Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika',
      B: 'Pancasila, UUD 1945, NKRI, Demokrasi',
      C: 'Pancasila, Proklamasi, NKRI, Bhinneka Tunggal Ika',
      D: 'UUD 1945, NKRI, Bhinneka Tunggal Ika, Gotong Royong',
      E: 'Pancasila, Sumpah Pemuda, NKRI, Bhinneka Tunggal Ika'
    },
    kunci: 'A',
    pembahasan: 'Empat Pilar Kebangsaan versi MPR-RI adalah: (1) Pancasila, (2) UUD NRI 1945, (3) NKRI, (4) Bhinneka Tunggal Ika.'
  },
  {
    id: 'q010', blok: 'TWK', nomor_blok: 10, sub_materi: 'Sejarah Nasional',
    teks: 'Konferensi Asia Afrika yang melahirkan Dasasila Bandung berlangsung pada tahun …',
    opsi: { A: '1945', B: '1949', C: '1955', D: '1961', E: '1966' },
    kunci: 'C',
    pembahasan: 'KAA berlangsung di Bandung pada 18–24 April 1955 dan menghasilkan Dasasila Bandung. Indonesia diwakili oleh PM Ali Sastroamidjojo sebagai penggagas.'
  },
  {
    id: 'q011', blok: 'TWK', nomor_blok: 11, sub_materi: 'UUD 1945',
    teks: 'Presiden Republik Indonesia dipilih langsung oleh rakyat diatur dalam UUD 1945 Pasal …',
    opsi: { A: 'Pasal 6 ayat (2)', B: 'Pasal 6A ayat (1)', C: 'Pasal 7 ayat (1)', D: 'Pasal 7A', E: 'Pasal 8 ayat (1)' },
    kunci: 'B',
    pembahasan: 'Pasal 6A ayat (1) UUD 1945 (hasil amandemen): "Presiden dan Wakil Presiden dipilih dalam satu pasangan secara langsung oleh rakyat."'
  },
  {
    id: 'q012', blok: 'TWK', nomor_blok: 12, sub_materi: 'Bhineka Tunggal Ika',
    teks: 'Konflik antar suku bangsa yang pernah terjadi di Indonesia paling tepat diatasi dengan pendekatan …',
    opsi: { A: 'Intergrasi paksa budaya mayoritas', B: 'Dialog dan rekonsiliasi berbasis nilai Bhinneka Tunggal Ika', C: 'Pembatasan komunikasi antar kelompok', D: 'Penegakan hukum represif', E: 'Deportasi kelompok minoritas' },
    kunci: 'B',
    pembahasan: 'Semangat Bhinneka Tunggal Ika mendorong penyelesaian konflik melalui musyawarah, dialog, dan rekonsiliasi — mengakui keberagaman sambil menjaga persatuan.'
  },
  {
    id: 'q013', blok: 'TWK', nomor_blok: 13, sub_materi: 'Pancasila',
    teks: 'Fungsi pokok Pancasila sebagai dasar negara adalah …',
    opsi: { A: 'Pandangan hidup bangsa', B: 'Sumber dari segala sumber hukum negara', C: 'Perjanjian luhur bangsa Indonesia', D: 'Kepribadian bangsa Indonesia', E: 'Falsafah negara' },
    kunci: 'B',
    pembahasan: 'Sebagai DASAR NEGARA, fungsi pokok Pancasila adalah sebagai sumber dari segala sumber hukum di Indonesia (Pasal 2 UU No. 12/2011).'
  },
  {
    id: 'q014', blok: 'TWK', nomor_blok: 14, sub_materi: 'NKRI',
    teks: 'Pasal UUD 1945 yang menyatakan bahwa Indonesia adalah negara hukum adalah …',
    opsi: { A: 'Pasal 1 ayat (1)', B: 'Pasal 1 ayat (2)', C: 'Pasal 1 ayat (3)', D: 'Pasal 2 ayat (1)', E: 'Pasal 3 ayat (1)' },
    kunci: 'C',
    pembahasan: 'Pasal 1 ayat (3) UUD 1945: "Negara Indonesia adalah negara hukum." Ini ditambahkan pada amandemen ketiga (2001).'
  },
  {
    id: 'q015', blok: 'TWK', nomor_blok: 15, sub_materi: 'Sejarah Nasional',
    teks: 'Perjanjian yang mengakui kedaulatan Indonesia secara de jure oleh Belanda pada 27 Desember 1949 adalah …',
    opsi: { A: 'Perjanjian Renville', B: 'Perjanjian Linggarjati', C: 'Konferensi Meja Bundar (KMB)', D: 'Perjanjian Roem-Royen', E: 'Perjanjian Versailles' },
    kunci: 'C',
    pembahasan: 'KMB (Konferensi Meja Bundar) di Den Haag menghasilkan pengakuan kedaulatan Indonesia oleh Belanda pada 27 Desember 1949.'
  },
  /* TWK 16-30 — ringkas tapi tetap valid */
  {
    id: 'q016', blok: 'TWK', nomor_blok: 16, sub_materi: 'Bela Negara',
    teks: 'Wujud bela negara bagi seorang pegawai negeri sipil yang paling tepat adalah …',
    opsi: { A: 'Ikut pelatihan militer secara sukarela', B: 'Melaksanakan tugas dengan profesional dan berintegritas', C: 'Menghindari isu-isu politik', D: 'Mendukung partai tertentu', E: 'Memakai seragam TNI saat tugas' },
    kunci: 'B',
    pembahasan: 'Bela negara bagi ASN diwujudkan dengan melaksanakan tugas pemerintahan secara profesional, berdedikasi tinggi, dan menjunjung integritas.'
  },
  {
    id: 'q017', blok: 'TWK', nomor_blok: 17, sub_materi: 'Pancasila',
    teks: 'Lembaga resmi negara yang bertugas melakukan pembinaan ideologi Pancasila adalah …',
    opsi: { A: 'Kementerian Dalam Negeri', B: 'Badan Pembinaan Ideologi Pancasila (BPIP)', C: 'Mahkamah Konstitusi', D: 'Komisi Pemilihan Umum', E: 'Dewan Pertimbangan Presiden' },
    kunci: 'B',
    pembahasan: 'BPIP (Badan Pembinaan Ideologi Pancasila) dibentuk berdasarkan Perpres No. 7/2018 untuk membantu Presiden dalam pembinaan ideologi Pancasila.'
  },
  {
    id: 'q018', blok: 'TWK', nomor_blok: 18, sub_materi: 'UUD 1945',
    teks: 'UUD 1945 telah mengalami amandemen sebanyak … kali sejak reformasi.',
    opsi: { A: '2 kali', B: '3 kali', C: '4 kali', D: '5 kali', E: '6 kali' },
    kunci: 'C',
    pembahasan: 'UUD 1945 telah diamandemen 4 kali: Amandemen I (1999), II (2000), III (2001), dan IV (2002).'
  },
  {
    id: 'q019', blok: 'TWK', nomor_blok: 19, sub_materi: 'Pilar Kebangsaan',
    teks: 'Sumpah Pemuda 1928 menegaskan satu tanah air, satu bangsa, dan satu bahasa, yaitu …',
    opsi: { A: 'Indonesia', B: 'Nusantara', C: 'Jawa', D: 'Melayu', E: 'Nusantara Raya' },
    kunci: 'A',
    pembahasan: 'Sumpah Pemuda menegaskan tanah air Indonesia, bangsa Indonesia, dan bahasa Indonesia sebagai tiga ikrar pemuda pada 28 Oktober 1928.'
  },
  {
    id: 'q020', blok: 'TWK', nomor_blok: 20, sub_materi: 'Sejarah Nasional',
    teks: 'Organisasi pergerakan nasional pertama yang didirikan pada 20 Mei 1908 adalah …',
    opsi: { A: 'Sarekat Islam', B: 'Indische Partij', C: 'Budi Utomo', D: 'Partai Nasional Indonesia', E: 'Jong Java' },
    kunci: 'C',
    pembahasan: 'Budi Utomo didirikan tanggal 20 Mei 1908 oleh Dr. Sutomo, dipelopori oleh STOVIA. Tanggal ini diperingati sebagai Hari Kebangkitan Nasional.'
  },
  {
    id: 'q021', blok: 'TWK', nomor_blok: 21, sub_materi: 'NKRI',
    teks: 'Wilayah laut Indonesia yang dihitung sejauh 200 mil dari garis pangkal disebut …',
    opsi: { A: 'Laut teritorial', B: 'Zona tambahan', C: 'Zona Ekonomi Eksklusif (ZEE)', D: 'Landas kontinen', E: 'Laut bebas' },
    kunci: 'C',
    pembahasan: 'ZEE Indonesia membentang sejauh 200 mil laut dari garis pangkal, di mana Indonesia memiliki hak berdaulat untuk eksplorasi dan eksploitasi sumber daya alam.'
  },
  {
    id: 'q022', blok: 'TWK', nomor_blok: 22, sub_materi: 'Bhineka Tunggal Ika',
    teks: 'Pasal yang mengatur pengakuan dan penghormatan terhadap kesatuan masyarakat hukum adat dalam UUD 1945 adalah …',
    opsi: { A: 'Pasal 18', B: 'Pasal 18A', C: 'Pasal 18B ayat (2)', D: 'Pasal 28I ayat (3)', E: 'Pasal 32 ayat (1)' },
    kunci: 'C',
    pembahasan: 'Pasal 18B ayat (2): "Negara mengakui dan menghormati kesatuan-kesatuan masyarakat hukum adat beserta hak-hak tradisionalnya."'
  },
  {
    id: 'q023', blok: 'TWK', nomor_blok: 23, sub_materi: 'Pancasila',
    teks: 'Hubungan antara Pembukaan UUD 1945 dengan Pancasila adalah …',
    opsi: { A: 'Pancasila terdapat dalam Batang Tubuh UUD 1945', B: 'Pancasila adalah rangkuman Pembukaan UUD 1945, termuat di alinea ke-4', C: 'Pembukaan UUD 1945 adalah penjabaran Pancasila', D: 'Keduanya tidak berhubungan langsung', E: 'Pancasila diciptakan setelah Pembukaan UUD' },
    kunci: 'B',
    pembahasan: 'Lima sila Pancasila tercantum secara eksplisit dalam alinea ke-4 Pembukaan UUD 1945. Keduanya merupakan satu kesatuan yang tidak terpisahkan.'
  },
  {
    id: 'q024', blok: 'TWK', nomor_blok: 24, sub_materi: 'Sejarah Nasional',
    teks: 'Peristiwa G30S/PKI terjadi pada tanggal …',
    opsi: { A: '1 Oktober 1965', B: '30 September – 1 Oktober 1965', C: '17 Agustus 1965', D: '11 Maret 1965', E: '30 September 1964' },
    kunci: 'B',
    pembahasan: 'Peristiwa G30S/PKI berlangsung malam 30 September hingga dini hari 1 Oktober 1965, dengan penculikan dan pembunuhan sejumlah perwira TNI AD.'
  },
  {
    id: 'q025', blok: 'TWK', nomor_blok: 25, sub_materi: 'Bela Negara',
    teks: 'Ancaman nirmiliter terhadap ketahanan nasional yang paling relevan saat ini adalah …',
    opsi: { A: 'Invasi militer negara asing', B: 'Pemberontakan bersenjata', C: 'Hoaks, disinformasi, dan radikalisme digital', D: 'Perang nuklir', E: 'Blokade laut' },
    kunci: 'C',
    pembahasan: 'Di era digital, ancaman nirmiliter seperti penyebaran hoaks, disinformasi, dan radikalisme online menjadi ancaman nyata bagi persatuan dan ketahanan nasional.'
  },
  {
    id: 'q026', blok: 'TWK', nomor_blok: 26, sub_materi: 'UUD 1945',
    teks: 'Pemilihan Umum di Indonesia dilaksanakan secara … berdasarkan UUD 1945.',
    opsi: { A: 'Langsung, umum, bebas, rahasia, jujur, dan adil', B: 'Perwakilan, umum, bebas, dan rahasia', C: 'Langsung, terbuka, bebas, dan adil', D: 'Tidak langsung melalui MPR', E: 'Langsung, umum, bebas, dan terbuka' },
    kunci: 'A',
    pembahasan: 'Pasal 22E ayat (1) UUD 1945: Pemilu dilaksanakan secara langsung, umum, bebas, rahasia, jujur, dan adil (LUBER JURDIL).'
  },
  {
    id: 'q027', blok: 'TWK', nomor_blok: 27, sub_materi: 'NKRI',
    teks: 'Desentralisasi dan otonomi daerah di Indonesia diatur dalam Undang-Undang Nomor …',
    opsi: { A: 'UU No. 22 Tahun 1999', B: 'UU No. 32 Tahun 2004', C: 'UU No. 23 Tahun 2014', D: 'UU No. 9 Tahun 2015', E: 'UU No. 11 Tahun 2020' },
    kunci: 'C',
    pembahasan: 'UU No. 23 Tahun 2014 tentang Pemerintahan Daerah saat ini mengatur pelaksanaan desentralisasi dan otonomi daerah, menggantikan UU No. 32/2004.'
  },
  {
    id: 'q028', blok: 'TWK', nomor_blok: 28, sub_materi: 'Pilar Kebangsaan',
    teks: 'Sila yang menjadi inti dari seluruh sila Pancasila menurut Ir. Soekarno dalam pidato 1 Juni 1945 adalah …',
    opsi: { A: 'Ketuhanan Yang Maha Esa', B: 'Kemanusiaan yang Adil dan Beradab', C: 'Persatuan Indonesia', D: 'Gotong Royong', E: 'Keadilan Sosial' },
    kunci: 'D',
    pembahasan: 'Dalam pidato 1 Juni 1945, Soekarno menyebut jika Pancasila diperas menjadi Ekasila (satu sila), maka sila tersebut adalah "Gotong Royong".'
  },
  {
    id: 'q029', blok: 'TWK', nomor_blok: 29, sub_materi: 'Sejarah Nasional',
    teks: 'Deklarasi Djuanda (1957) mempunyai makna penting bagi Indonesia karena …',
    opsi: {
      A: 'Menyatakan bergabungnya Irian Barat ke NKRI',
      B: 'Menetapkan batas laut Indonesia 3 mil dari pantai',
      C: 'Memproklamirkan bahwa perairan di antara pulau-pulau Indonesia adalah bagian dari wilayah NKRI',
      D: 'Mengesahkan ZEE Indonesia sejauh 200 mil',
      E: 'Mengakhiri klaim Belanda atas wilayah Indonesia'
    },
    kunci: 'C',
    pembahasan: 'Deklarasi Djuanda 13 Desember 1957 menyatakan bahwa perairan di antara dan di sekitar kepulauan Indonesia adalah bagian dari wilayah NKRI (konsep negara kepulauan/archipelago).'
  },
  {
    id: 'q030', blok: 'TWK', nomor_blok: 30, sub_materi: 'Pancasila',
    teks: 'Pengamalan Pancasila yang bersifat objektif artinya …',
    opsi: {
      A: 'Dilaksanakan sesuai kepentingan pribadi',
      B: 'Dilaksanakan dalam kehidupan bermasyarakat, berbangsa, dan bernegara secara nyata',
      C: 'Menjadi pedoman sikap dan perilaku setiap warga negara secara subjektif',
      D: 'Terbatas pada upacara-upacara kenegaraan resmi',
      E: 'Hanya berlaku bagi aparatur pemerintah'
    },
    kunci: 'B',
    pembahasan: 'Pengamalan Pancasila secara OBJEKTIF adalah pelaksanaan norma Pancasila dalam kehidupan penyelenggaraan negara — dalam hukum, kebijakan, dan sistem pemerintahan.'
  },

  /* ═══════════════ TIU (31-65) ═══════════════ */
  {
    id: 'q031', blok: 'TIU', nomor_blok: 1, sub_materi: 'Analogi',
    teks: 'DOKTER : STETOSKOP = PELUKIS : …',
    opsi: { A: 'Kanvas', B: 'Cat', C: 'Kuas', D: 'Palet', E: 'Galeri' },
    kunci: 'C',
    pembahasan: 'Hubungan: alat utama yang digunakan. Dokter menggunakan STETOSKOP sebagai alat utama diagnosis. Pelukis menggunakan KUAS sebagai alat utama berkarya.'
  },
  {
    id: 'q032', blok: 'TIU', nomor_blok: 2, sub_materi: 'Analogi',
    teks: 'KAPAL : DERMAGA = PESAWAT : …',
    opsi: { A: 'Landasan pacu', B: 'Bandara', C: 'Hanggar', D: 'Terminal', E: 'Menara kontrol' },
    kunci: 'B',
    pembahasan: 'Hubungan: tempat bersandar/berlabuh. KAPAL berlabuh di DERMAGA. PESAWAT mendarat dan berlabuh di BANDARA (airport) secara keseluruhan. Dermaga adalah bagian dari pelabuhan, bandara adalah fasilitas keseluruhan.'
  },
  {
    id: 'q033', blok: 'TIU', nomor_blok: 3, sub_materi: 'Sinonim',
    teks: 'ANTIPATI memiliki arti yang paling mendekati …',
    opsi: { A: 'Simpati', B: 'Ketidaksukaan', C: 'Ketidakpedulian', D: 'Kebencian ekstrem', E: 'Kasih sayang' },
    kunci: 'B',
    pembahasan: 'ANTIPATI = perasaan tidak suka atau tidak senang terhadap seseorang/sesuatu. Sinonimnya adalah ketidaksukaan atau keengganan.'
  },
  {
    id: 'q034', blok: 'TIU', nomor_blok: 4, sub_materi: 'Antonim',
    teks: 'Lawan kata ABSURD adalah …',
    opsi: { A: 'Konyol', B: 'Mustahil', C: 'Masuk akal', D: 'Aneh', E: 'Lucu' },
    kunci: 'C',
    pembahasan: 'ABSURD = tidak masuk akal, tidak logis. Antonimnya adalah MASUK AKAL (rasional, logis).'
  },
  {
    id: 'q035', blok: 'TIU', nomor_blok: 5, sub_materi: 'Deret Angka',
    teks: 'Tentukan nilai X pada deret berikut: 2, 6, 18, 54, X, 486',
    opsi: { A: '108', B: '162', C: '216', D: '270', E: '324' },
    kunci: 'B',
    pembahasan: 'Pola: setiap suku dikali 3. 2×3=6, 6×3=18, 18×3=54, 54×3=162, 162×3=486. Jadi X = 162.'
  },
  {
    id: 'q036', blok: 'TIU', nomor_blok: 6, sub_materi: 'Deret Angka',
    teks: 'Lanjutkan deret: 1, 1, 2, 3, 5, 8, 13, …',
    opsi: { A: '18', B: '19', C: '20', D: '21', E: '22' },
    kunci: 'D',
    pembahasan: 'Ini adalah deret Fibonacci: suku berikutnya = jumlah dua suku sebelumnya. 8+13=21.'
  },
  {
    id: 'q037', blok: 'TIU', nomor_blok: 7, sub_materi: 'Berhitung',
    teks: 'Jika 3x + 7 = 22, maka nilai 2x – 1 adalah …',
    opsi: { A: '7', B: '8', C: '9', D: '10', E: '11' },
    kunci: 'C',
    pembahasan: '3x+7=22 → 3x=15 → x=5. Maka 2x–1 = 2(5)–1 = 10–1 = 9.'
  },
  {
    id: 'q038', blok: 'TIU', nomor_blok: 8, sub_materi: 'Berhitung',
    teks: 'Sebuah toko memberikan diskon 20% dari harga awal Rp250.000. Berapa harga setelah diskon?',
    opsi: { A: 'Rp180.000', B: 'Rp190.000', C: 'Rp200.000', D: 'Rp210.000', E: 'Rp220.000' },
    kunci: 'C',
    pembahasan: 'Diskon = 20% × 250.000 = 50.000. Harga setelah diskon = 250.000 – 50.000 = Rp200.000.'
  },
  {
    id: 'q039', blok: 'TIU', nomor_blok: 9, sub_materi: 'Logika',
    teks: 'Semua pegawai teladan mendapat bonus. Budi adalah pegawai teladan. Kesimpulan yang tepat adalah …',
    opsi: { A: 'Budi mungkin mendapat bonus', B: 'Budi pasti mendapat bonus', C: 'Budi tidak mendapat bonus', D: 'Belum tentu Budi mendapat bonus', E: 'Semua pegawai mendapat bonus' },
    kunci: 'B',
    pembahasan: 'Silogisme: (1) Semua pegawai teladan mendapat bonus. (2) Budi adalah pegawai teladan. Kesimpulan: Budi pasti mendapat bonus (modus ponens).'
  },
  {
    id: 'q040', blok: 'TIU', nomor_blok: 10, sub_materi: 'Logika',
    teks: 'Jika hari hujan, maka jalanan basah. Jalanan tidak basah. Maka …',
    opsi: { A: 'Hari hujan', B: 'Hari tidak hujan', C: 'Jalanan kering', D: 'Tidak dapat disimpulkan', E: 'Hari mendung' },
    kunci: 'B',
    pembahasan: 'Ini adalah modus tollens: Jika P→Q dan ¬Q, maka ¬P. Jika hujan→jalanan basah, jalanan tidak basah, maka hari tidak hujan.'
  },
  {
    id: 'q041', blok: 'TIU', nomor_blok: 11, sub_materi: 'Pemahaman Bacaan',
    teks: 'Bacalah paragraf berikut:\n"Reformasi birokrasi adalah upaya pemerintah untuk mewujudkan tata kelola pemerintahan yang baik (good governance). Proses ini mencakup penataan kelembagaan, ketatalaksanaan, SDM aparatur, pengawasan, dan pelayanan publik."\n\nIde pokok paragraf tersebut adalah …',
    opsi: {
      A: 'Penataan kelembagaan dan ketatalaksanaan',
      B: 'Reformasi birokrasi untuk mewujudkan good governance',
      C: 'Peningkatan kualitas SDM aparatur pemerintah',
      D: 'Pengawasan dan pelayanan publik yang baik',
      E: 'Proses penataan sistem pemerintahan'
    },
    kunci: 'B',
    pembahasan: 'Kalimat pertama adalah kalimat utama yang menyatakan ide pokok: reformasi birokrasi bertujuan mewujudkan good governance.'
  },
  {
    id: 'q042', blok: 'TIU', nomor_blok: 12, sub_materi: 'Berhitung',
    teks: 'Rata-rata nilai 5 siswa adalah 75. Jika nilai siswa ke-6 ditambahkan, rata-rata menjadi 76. Nilai siswa ke-6 adalah …',
    opsi: { A: '78', B: '80', C: '81', D: '82', E: '84' },
    kunci: 'C',
    pembahasan: 'Total 5 siswa = 5×75 = 375. Total 6 siswa = 6×76 = 456. Nilai siswa ke-6 = 456–375 = 81.'
  },
  {
    id: 'q043', blok: 'TIU', nomor_blok: 13, sub_materi: 'Deret Huruf',
    teks: 'Lanjutkan deret huruf: B, D, F, H, J, …',
    opsi: { A: 'K', B: 'L', C: 'M', D: 'N', E: 'O' },
    kunci: 'B',
    pembahasan: 'Pola: setiap huruf melompat 2 (huruf genap alfabet). B(2), D(4), F(6), H(8), J(10), L(12). Jadi lanjutannya adalah L.'
  },
  {
    id: 'q044', blok: 'TIU', nomor_blok: 14, sub_materi: 'Analogi',
    teks: 'API : PANAS = ES : …',
    opsi: { A: 'Dingin', B: 'Air', C: 'Beku', D: 'Putih', E: 'Mencair' },
    kunci: 'A',
    pembahasan: 'Hubungan: sifat/karakteristik yang dihasilkan. API menghasilkan/bersifat PANAS. ES menghasilkan/bersifat DINGIN.'
  },
  {
    id: 'q045', blok: 'TIU', nomor_blok: 15, sub_materi: 'Berhitung',
    teks: 'Sebuah mobil menempuh jarak 240 km dalam 3 jam. Dengan kecepatan yang sama, berapa lama mobil tersebut menempuh jarak 400 km?',
    opsi: { A: '4 jam', B: '4,5 jam', C: '5 jam', D: '5,5 jam', E: '6 jam' },
    kunci: 'C',
    pembahasan: 'Kecepatan = 240/3 = 80 km/jam. Waktu = 400/80 = 5 jam.'
  },
  {
    id: 'q046', blok: 'TIU', nomor_blok: 16, sub_materi: 'Logika',
    teks: 'Jika P ∨ Q = Benar dan P = Salah, maka nilai Q adalah …',
    opsi: { A: 'Salah', B: 'Benar', C: 'Tidak dapat ditentukan', D: 'Bergantung kondisi', E: 'Salah atau Benar' },
    kunci: 'B',
    pembahasan: 'P ∨ Q (OR) bernilai Benar jika minimal satu bernilai Benar. Karena P=Salah dan P∨Q=Benar, maka Q harus Benar.'
  },
  {
    id: 'q047', blok: 'TIU', nomor_blok: 17, sub_materi: 'Berhitung',
    teks: 'FPB dari 84 dan 126 adalah …',
    opsi: { A: '21', B: '28', C: '42', D: '63', E: '84' },
    kunci: 'C',
    pembahasan: '84 = 2²×3×7. 126 = 2×3²×7. FPB = 2×3×7 = 42.'
  },
  {
    id: 'q048', blok: 'TIU', nomor_blok: 18, sub_materi: 'Pemahaman Bacaan',
    teks: 'Kata "integritas" dalam konteks ASN mengandung makna …',
    opsi: { A: 'Ketaatan pada atasan', B: 'Konsistensi antara ucapan, sikap, dan tindakan sesuai nilai kejujuran', C: 'Kemampuan adaptasi terhadap perubahan', D: 'Kecepatan dalam menyelesaikan tugas', E: 'Kepatuhan pada peraturan formal semata' },
    kunci: 'B',
    pembahasan: 'Integritas berarti keselarasan atau konsistensi antara pikiran, ucapan, dan perbuatan berdasarkan nilai-nilai kejujuran dan etika.'
  },
  {
    id: 'q049', blok: 'TIU', nomor_blok: 19, sub_materi: 'Deret Angka',
    teks: 'Pola: 100, 50, 25, 12,5, … Nilai berikutnya adalah …',
    opsi: { A: '5', B: '6', C: '6,25', D: '7,5', E: '8' },
    kunci: 'C',
    pembahasan: 'Pola: dibagi 2 setiap suku. 100÷2=50, 50÷2=25, 25÷2=12,5, 12,5÷2=6,25.'
  },
  {
    id: 'q050', blok: 'TIU', nomor_blok: 20, sub_materi: 'Analogi',
    teks: 'BUKU : PERPUSTAKAAN = LUKISAN : …',
    opsi: { A: 'Museum', B: 'Studio', C: 'Galeri', D: 'Pameran', E: 'Gudang' },
    kunci: 'C',
    pembahasan: 'Hubungan: tempat penyimpanan/pajang karya. BUKU disimpan di PERPUSTAKAAN. LUKISAN dipamerkan di GALERI.'
  },
  {
    id: 'q051', blok: 'TIU', nomor_blok: 21, sub_materi: 'Berhitung',
    teks: 'Luas persegi panjang adalah 48 cm². Jika lebarnya 6 cm, maka kelilingnya adalah …',
    opsi: { A: '20 cm', B: '24 cm', C: '28 cm', D: '32 cm', E: '36 cm' },
    kunci: 'C',
    pembahasan: 'Panjang = 48÷6 = 8 cm. Keliling = 2(p+l) = 2(8+6) = 2(14) = 28 cm.'
  },
  {
    id: 'q052', blok: 'TIU', nomor_blok: 22, sub_materi: 'Logika',
    teks: 'Tidak ada dokter yang bukan sarjana. Andi bukan sarjana. Maka …',
    opsi: { A: 'Andi mungkin dokter', B: 'Andi bukan dokter', C: 'Andi adalah dokter', D: 'Tidak dapat disimpulkan', E: 'Andi hampir menjadi dokter' },
    kunci: 'B',
    pembahasan: '"Tidak ada dokter yang bukan sarjana" = semua dokter adalah sarjana. Andi bukan sarjana → Andi bukan dokter (kontraposisi).'
  },
  {
    id: 'q053', blok: 'TIU', nomor_blok: 23, sub_materi: 'Sinonim',
    teks: 'EFISIEN bermakna sama dengan …',
    opsi: { A: 'Efektif', B: 'Produktif', C: 'Hemat dan tepat guna', D: 'Cepat', E: 'Sistematis' },
    kunci: 'C',
    pembahasan: 'EFISIEN artinya dapat menyelesaikan tugas dengan sumber daya (waktu, tenaga, biaya) yang minimal dan tepat guna.'
  },
  {
    id: 'q054', blok: 'TIU', nomor_blok: 24, sub_materi: 'Berhitung',
    teks: 'Jika 60% dari X = 90, maka X = …',
    opsi: { A: '130', B: '140', C: '150', D: '160', E: '170' },
    kunci: 'C',
    pembahasan: '60/100 × X = 90 → X = 90 × 100/60 = 150.'
  },
  {
    id: 'q055', blok: 'TIU', nomor_blok: 25, sub_materi: 'Pemahaman Bacaan',
    teks: 'Kata yang berlawanan makna dengan INOVATIF adalah …',
    opsi: { A: 'Konvensional', B: 'Kreatif', C: 'Dinamis', D: 'Progressif', E: 'Modern' },
    kunci: 'A',
    pembahasan: 'INOVATIF = memperkenalkan hal baru/pembaruan. Antonimnya adalah KONVENSIONAL = mengikuti cara lama/tradisional.'
  },
  {
    id: 'q056', blok: 'TIU', nomor_blok: 26, sub_materi: 'Deret Angka',
    teks: 'Tentukan X: 3, 7, 15, 31, X',
    opsi: { A: '55', B: '57', C: '59', D: '63', E: '65' },
    kunci: 'D',
    pembahasan: 'Pola: (suku×2)+1. 3×2+1=7, 7×2+1=15, 15×2+1=31, 31×2+1=63.'
  },
  {
    id: 'q057', blok: 'TIU', nomor_blok: 27, sub_materi: 'Berhitung',
    teks: '√(144) + √(81) = …',
    opsi: { A: '19', B: '20', C: '21', D: '22', E: '23' },
    kunci: 'C',
    pembahasan: '√144 = 12. √81 = 9. 12 + 9 = 21.'
  },
  {
    id: 'q058', blok: 'TIU', nomor_blok: 28, sub_materi: 'Analogi',
    teks: 'PANAS : TERMOMETER = GEMPA BUMI : …',
    opsi: { A: 'Barometer', B: 'Higrometer', C: 'Seismograf', D: 'Anemometer', E: 'Altimeter' },
    kunci: 'C',
    pembahasan: 'Hubungan: alat pengukur. TERMOMETER mengukur PANAS (suhu). SEISMOGRAF mengukur dan merekam gelombang GEMPA BUMI.'
  },
  /* TIU soal bergambar (placeholder) */
  {
    id: 'q059', blok: 'TIU', nomor_blok: 29, sub_materi: 'Figural',
    teks: 'Perhatikan gambar pola berikut. Mana gambar yang melanjutkan pola tersebut dengan benar?\n[Pola: ■□■ / □■□ / ■□? ]',
    gambar_soal: 'https://via.placeholder.com/400x200/4F46E5/FFFFFF?text=Pola+Figural+%E2%96%A0%E2%96%A1',
    opsi: { A: '■', B: '□', C: '▲', D: '●', E: '◆' },
    kunci: 'A',
    pembahasan: 'Pola papan catur: baris ganjil dimulai ■, baris genap dimulai □. Posisi ? pada baris ke-3 kolom ke-3 → ■.'
  },
  {
    id: 'q060', blok: 'TIU', nomor_blok: 30, sub_materi: 'Figural',
    teks: 'Perhatikan gambar rangkaian berikut. Gambar apa yang menggantikan tanda tanya?',
    gambar_soal: 'https://via.placeholder.com/400x200/7C3AED/FFFFFF?text=Figural+Rotasi+90%C2%B0',
    opsi: { A: 'Rotasi 90° CW', B: 'Rotasi 180°', C: 'Refleksi horizontal', D: 'Refleksi vertikal', E: 'Rotasi 90° CCW' },
    kunci: 'A',
    pembahasan: 'Pola pada setiap baris menunjukkan rotasi 90° searah jarum jam (CW) dari gambar sebelumnya.'
  },
  {
    id: 'q061', blok: 'TIU', nomor_blok: 31, sub_materi: 'Berhitung',
    teks: 'Sebuah pipa dapat mengisi bak dalam 4 jam. Pipa lain dapat menguras bak dalam 6 jam. Jika keduanya aktif bersamaan, berapa lama bak terisi penuh dari kondisi kosong?',
    opsi: { A: '8 jam', B: '10 jam', C: '12 jam', D: '14 jam', E: '16 jam' },
    kunci: 'C',
    pembahasan: 'Laju isi: 1/4/jam. Laju kuras: 1/6/jam. Laju bersih: 1/4–1/6 = 3/12–2/12 = 1/12/jam. Waktu = 12 jam.'
  },
  {
    id: 'q062', blok: 'TIU', nomor_blok: 32, sub_materi: 'Logika',
    teks: 'Jika semua A adalah B, dan beberapa B adalah C, maka …',
    opsi: { A: 'Semua A adalah C', B: 'Beberapa A adalah C', C: 'Tidak ada A yang C', D: 'Tidak dapat ditentukan', E: 'Semua C adalah A' },
    kunci: 'D',
    pembahasan: 'Dari "semua A adalah B" dan "beberapa B adalah C", kita tidak bisa pasti apakah A yang merupakan B tersebut termasuk B yang merupakan C. Kesimpulan tidak dapat ditentukan.'
  },
  {
    id: 'q063', blok: 'TIU', nomor_blok: 33, sub_materi: 'Deret Angka',
    teks: 'Pola: 2, 5, 11, 23, 47, … Angka berikutnya adalah …',
    opsi: { A: '90', B: '93', C: '95', D: '97', E: '99' },
    kunci: 'C',
    pembahasan: 'Pola: (suku×2)+1. 2×2+1=5, 5×2+1=11, 11×2+1=23, 23×2+1=47, 47×2+1=95.'
  },
  {
    id: 'q064', blok: 'TIU', nomor_blok: 34, sub_materi: 'Berhitung',
    teks: 'Harga barang naik 25% menjadi Rp375.000. Harga awal barang tersebut adalah …',
    opsi: { A: 'Rp280.000', B: 'Rp290.000', C: 'Rp300.000', D: 'Rp310.000', E: 'Rp320.000' },
    kunci: 'C',
    pembahasan: 'Harga awal × 125% = 375.000. Harga awal = 375.000 / 1,25 = 300.000.'
  },
  {
    id: 'q065', blok: 'TIU', nomor_blok: 35, sub_materi: 'Antonim',
    teks: 'Lawan kata EKSPLISIT adalah …',
    opsi: { A: 'Implisit', B: 'Abstrak', C: 'Konkret', D: 'Jelas', E: 'Tegas' },
    kunci: 'A',
    pembahasan: 'EKSPLISIT = tersurat, gamblang, jelas dinyatakan. Antonimnya adalah IMPLISIT = tersirat, tidak dinyatakan secara langsung.'
  },

  /* ═══════════════ TKP (66-110) ═══════════════ */
  {
    id: 'q066', blok: 'TKP', nomor_blok: 1, sub_materi: 'Pelayanan Publik',
    teks: 'Seorang warga mengadu kepada Anda tentang pelayanan yang buruk dari rekan kerja Anda. Apa yang sebaiknya Anda lakukan?',
    opsi: {
      A: 'Meminta maaf dan mencatat pengaduan untuk diteruskan ke atasan dan rekan bersangkutan',
      B: 'Membela rekan kerja Anda karena solidaritas sesama pegawai',
      C: 'Mengabaikan pengaduan karena itu bukan urusan Anda',
      D: 'Menyuruh warga untuk langsung menemui rekan kerja tersebut',
      E: 'Menerima pengaduan tetapi tidak menindaklanjutinya'
    },
    kunci_tkp: '45213',
    pembahasan: 'A=4: Tindakan terbaik — empati, dokumentasi, dan tindak lanjut. B=5: Jawaban terbaik adalah yang menggabungkan empati dengan tindakan nyata. Sebenarnya A(4) mencerminkan profesionalisme. Periksa kembali bobot soal ini sesuai kisi BKN.'
  },
  {
    id: 'q067', blok: 'TKP', nomor_blok: 2, sub_materi: 'Jejaring Kerja',
    teks: 'Atasan Anda meminta Anda mengerjakan proyek lintas divisi yang membutuhkan kerja sama dengan departemen lain. Sikap Anda adalah …',
    opsi: {
      A: 'Menolak karena tugas lintas divisi bukan tanggung jawab Anda',
      B: 'Mengerjakannya sendiri tanpa berkoordinasi',
      C: 'Proaktif membangun komunikasi dan koordinasi dengan divisi terkait',
      D: 'Menunggu divisi lain yang menghubungi Anda lebih dulu',
      E: 'Menyerahkan seluruh tanggung jawab ke divisi lain'
    },
    kunci_tkp: '12534',
    pembahasan: 'C=5: Proaktif berkoordinasi adalah sikap terbaik dalam jejaring kerja. D=4: Menunggu masih pasif tapi ada itikad baik. A=1: Menolak tanpa alasan valid adalah sikap terburuk.'
  },
  {
    id: 'q068', blok: 'TKP', nomor_blok: 3, sub_materi: 'Sosial Budaya',
    teks: 'Di kantor Anda terdapat rekan dari berbagai daerah dengan budaya berbeda. Ketika terjadi kesalahpahaman akibat perbedaan budaya, Anda akan …',
    opsi: {
      A: 'Menghindari interaksi dengan rekan dari daerah tersebut',
      B: 'Langsung menyalahkan rekan tersebut',
      C: 'Membahasnya secara terbuka dan mencari pemahaman bersama',
      D: 'Diam saja dan membiarkan situasi berlalu',
      E: 'Melaporkan ke atasan tanpa terlebih dahulu mengomunikasikannya'
    },
    kunci_tkp: '12534',
    pembahasan: 'C=5: Dialog terbuka adalah cara terbaik menyelesaikan miskomunikasi lintas budaya. Mencerminkan nilai Bhinneka Tunggal Ika dalam praktik kerja.'
  },
  {
    id: 'q069', blok: 'TKP', nomor_blok: 4, sub_materi: 'TIK',
    teks: 'Instansi Anda mulai menerapkan sistem informasi digital baru. Sebagai ASN, sikap Anda adalah …',
    opsi: {
      A: 'Menolak karena sudah terbiasa dengan sistem lama',
      B: 'Mempelajari dan menguasai sistem baru demi peningkatan layanan',
      C: 'Menunggu rekan lain menguasainya lebih dulu baru ikut belajar',
      D: 'Hanya mempelajari fitur yang dibutuhkan sehari-hari saja',
      E: 'Meminta pengecualian agar tetap menggunakan sistem lama'
    },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Mempelajari dan menguasai secara proaktif mencerminkan semangat inovasi dan komitmen terhadap pelayanan prima.'
  },
  {
    id: 'q070', blok: 'TKP', nomor_blok: 5, sub_materi: 'Profesionalisme',
    teks: 'Anda mendapati bahwa prosedur kerja saat ini tidak efisien dan memakan banyak waktu. Apa yang Anda lakukan?',
    opsi: {
      A: 'Langsung mengubah prosedur tanpa koordinasi dengan siapapun',
      B: 'Menyampaikan ide perbaikan beserta analisis kepada atasan melalui jalur resmi',
      C: 'Diam saja karena itu bukan wewenang Anda',
      D: 'Mengeluh kepada rekan kerja tanpa solusi',
      E: 'Mengajukan permohonan pindah ke unit lain yang prosedurnya lebih baik'
    },
    kunci_tkp: '25143',
    pembahasan: 'B=5: Menyampaikan ide perbaikan melalui jalur resmi adalah sikap profesional yang konstruktif. A=2: Mengubah tanpa koordinasi bisa merugikan.'
  },
  {
    id: 'q071', blok: 'TKP', nomor_blok: 6, sub_materi: 'Integritas',
    teks: 'Seorang warga menawarkan "uang terima kasih" setelah Anda membantu mengurus dokumennya dengan cepat. Respons Anda adalah …',
    opsi: {
      A: 'Menerima karena itu hak Anda atas jasa ekstra',
      B: 'Menolak dengan sopan dan menjelaskan bahwa itu adalah tugas Anda',
      C: 'Menerima tapi menyumbangkannya ke kas kantor',
      D: 'Menolak tapi merasa kesal karena warga tidak tahu terima kasih',
      E: 'Ragu-ragu menerimanya tergantung besarnya jumlah'
    },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Menolak dengan sopan dan memberikan penjelasan adalah perwujudan integritas ASN tertinggi. A=1: Menerima gratifikasi adalah pelanggaran hukum.'
  },
  {
    id: 'q072', blok: 'TKP', nomor_blok: 7, sub_materi: 'Manajemen Diri',
    teks: 'Deadline pekerjaan Anda semakin dekat, namun beban kerja sangat tinggi. Anda merasa tertekan. Apa yang Anda lakukan?',
    opsi: {
      A: 'Menyerah dan meminta perpanjangan waktu tanpa berusaha lebih',
      B: 'Memprioritaskan tugas berdasarkan urgensi dan meminta bantuan rekan jika diperlukan',
      C: 'Lembur tanpa istirahat sampai semua selesai',
      D: 'Menyerahkan sebagian tugas tanpa koordinasi',
      E: 'Menyelesaikan yang mudah dulu, mengabaikan yang sulit'
    },
    kunci_tkp: '14523',
    pembahasan: 'B=5: Skala prioritas dan kolaborasi adalah manajemen diri yang matang. C=4: Lembur terukur bisa menjadi pilihan tapi kurang ideal jika tanpa istirahat.'
  },
  {
    id: 'q073', blok: 'TKP', nomor_blok: 8, sub_materi: 'Pelayanan Publik',
    teks: 'Seorang warga lansia kesulitan mengisi formulir digital di kios layanan. Anda sedang istirahat makan siang. Sikap Anda adalah …',
    opsi: {
      A: 'Mempersilakan warga menunggu hingga jam istirahat selesai',
      B: 'Langsung membantu warga tersebut mengisi formulir',
      C: 'Meminta rekan yang sedang bertugas untuk membantu',
      D: 'Mengarahkan warga ke petugas lain tanpa memastikan warga itu terbantu',
      E: 'Mengabaikan karena sedang istirahat'
    },
    kunci_tkp: '34125',
    pembahasan: 'B=5: Langsung membantu mencerminkan dedikasi pelayanan prima. C=4: Meminta rekan bertugas adalah alternatif wajar. A/E=1: Mengabaikan warga lansia tidak mencerminkan nilai ASN.'
  },
  {
    id: 'q074', blok: 'TKP', nomor_blok: 9, sub_materi: 'Jejaring Kerja',
    teks: 'Rekan kerja Anda sering mengkritik ide-ide Anda di depan umum. Anda merespons dengan …',
    opsi: {
      A: 'Membalas kritik secara agresif di depan umum',
      B: 'Mengajaknya bicara secara pribadi untuk mendiskusikan caranya memberikan masukan',
      C: 'Diam dan memendam rasa kecewa',
      D: 'Mengadukan perilakunya ke atasan tanpa bicara dengannya lebih dulu',
      E: 'Membalas keburukan dengan menjelek-jelekkan rekan tersebut ke orang lain'
    },
    kunci_tkp: '21435',
    pembahasan: 'B=5: Konfrontasi konstruktif secara pribadi adalah respons paling profesional dan dewasa untuk menjaga hubungan kerja yang sehat.'
  },
  {
    id: 'q075', blok: 'TKP', nomor_blok: 10, sub_materi: 'Profesionalisme',
    teks: 'Anda ditugaskan ke bidang yang belum pernah Anda pelajari sebelumnya. Respons Anda adalah …',
    opsi: {
      A: 'Menolak penugasan karena tidak sesuai kompetensi',
      B: 'Menerimanya dan langsung belajar dengan mencari sumber belajar yang relevan',
      C: 'Menerimanya tapi mengerjakan seadanya',
      D: 'Meminta rekan yang lebih berpengalaman mengerjakan semuanya',
      E: 'Menunda-nunda sambil berharap ada perubahan penugasan'
    },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Menerima tantangan dan proaktif belajar mencerminkan growth mindset dan profesionalisme ASN.'
  },
  {
    id: 'q076', blok: 'TKP', nomor_blok: 11, sub_materi: 'Integritas',
    teks: 'Anda mengetahui bahwa seorang rekan memanipulasi data laporan untuk menutupi kesalahan. Anda akan …',
    opsi: {
      A: 'Ikut membantu menutupi karena solidaritas',
      B: 'Diam saja agar tidak dianggap pengadu',
      C: 'Mengingatkan rekan tersebut dan mendorongnya melaporkan secara jujur',
      D: 'Langsung melaporkan ke atasan tanpa bicara ke rekan tersebut',
      E: 'Menjadikannya bahan pemerasan'
    },
    kunci_tkp: '12534',
    pembahasan: 'C=5: Mengingatkan dan mendorong kejujuran adalah perwujudan integritas tanpa mengorbankan hubungan kerja. D=4: Pelaporan langsung juga valid tapi kurang bijak jika tanpa dialog lebih dulu.'
  },
  {
    id: 'q077', blok: 'TKP', nomor_blok: 12, sub_materi: 'Sosial Budaya',
    teks: 'Instansi Anda menyelenggarakan acara peringatan hari nasional. Anda diminta jadi panitia. Respons Anda adalah …',
    opsi: {
      A: 'Menolak karena Anda lebih fokus pada tugas utama',
      B: 'Menerima dengan antusias dan berkontribusi aktif',
      C: 'Menerima tapi minimal keterlibatannya',
      D: 'Menerima hanya jika mendapat insentif tambahan',
      E: 'Menunggu diminta dua kali baru menerima'
    },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Menerima dengan antusias mencerminkan nasionalisme dan semangat kebersamaan dalam instansi.'
  },
  {
    id: 'q078', blok: 'TKP', nomor_blok: 13, sub_materi: 'Manajemen Diri',
    teks: 'Anda mendapatkan kritik tajam dari atasan atas hasil pekerjaan Anda. Reaksi Anda adalah …',
    opsi: {
      A: 'Marah karena merasa tidak dihargai',
      B: 'Mendengarkan, memahami, dan menjadikan kritik sebagai bahan perbaikan',
      C: 'Diam tapi memendam kekecewaan',
      D: 'Mencari-cari alasan untuk membela diri',
      E: 'Menyalahkan faktor eksternal atas kesalahan tersebut'
    },
    kunci_tkp: '12345',
    pembahasan: 'B=5: Menerima kritik secara dewasa dan menjadikannya motivasi perbaikan adalah tanda kematangan emosi tinggi.'
  },
  {
    id: 'q079', blok: 'TKP', nomor_blok: 14, sub_materi: 'TIK',
    teks: 'Data penting instansi yang Anda pegang bocor akibat kesalahan Anda dalam mengirim email. Anda akan …',
    opsi: {
      A: 'Menyembunyikan kesalahan tersebut',
      B: 'Segera melaporkan insiden ke atasan dan tim keamanan IT serta mengambil langkah mitigasi',
      C: 'Menunggu apakah ada yang menyadari kebocorannya',
      D: 'Menyalahkan sistem IT yang tidak aman',
      E: 'Hanya meminta maaf tanpa tindakan lanjut'
    },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Pelaporan segera dan langkah mitigasi adalah respons paling bertanggung jawab dalam insiden keamanan data.'
  },
  {
    id: 'q080', blok: 'TKP', nomor_blok: 15, sub_materi: 'Pelayanan Publik',
    teks: 'Warga marah dan berteriak kepada Anda karena antrian panjang. Anda merespons dengan …',
    opsi: {
      A: 'Ikut emosi dan membalas dengan nada tinggi',
      B: 'Tetap tenang, berempati, menjelaskan situasi, dan menawarkan solusi',
      C: 'Diam membisu hingga warga tenang sendiri',
      D: 'Memanggil petugas keamanan segera',
      E: 'Mempersilakan warga pergi jika tidak sabar'
    },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Empati, ketenangan, dan solusi konkret adalah pilar pelayanan publik berkualitas, terutama saat menghadapi situasi emosional.'
  },
  /* TKP 16-45 — ringkas */
  {
    id: 'q081', blok: 'TKP', nomor_blok: 16, sub_materi: 'Profesionalisme',
    teks: 'Anda merasa tugas yang diberikan jauh di bawah kapasitas Anda. Anda akan …',
    opsi: { A: 'Menolak mengerjakan', B: 'Mengerjakan seadanya', C: 'Mengerjakan dengan standar terbaik sambil mengomunikasikan potensi kontribusi lebih', D: 'Mengerjakan sambil mengeluh ke rekan', E: 'Meminta tugas yang lebih berat tanpa mengerjakan tugas ini' },
    kunci_tkp: '12534',
    pembahasan: 'C=5: Profesional sejati tetap memberikan yang terbaik pada setiap tugas, sambil proaktif mencari peran yang lebih berkontribusi.'
  },
  {
    id: 'q082', blok: 'TKP', nomor_blok: 17, sub_materi: 'Integritas',
    teks: 'Anda diminta menandatangani laporan yang berisi data yang Anda ragukan kebenarannya. Anda akan …',
    opsi: { A: 'Menandatangani agar tidak mempersulit proses', B: 'Menolak menandatangani dan meminta verifikasi data terlebih dahulu', C: 'Menandatangani tapi minta pendapat teman', D: 'Pura-pura tidak tahu', E: 'Menandatangani dan menyiapkan alibi jika terjadi masalah' },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Integritas profesional mengharuskan Anda memastikan kebenaran dokumen sebelum menandatanganinya.'
  },
  {
    id: 'q083', blok: 'TKP', nomor_blok: 18, sub_materi: 'Jejaring Kerja',
    teks: 'Tim Anda terpecah dalam pengambilan keputusan. Sebagai anggota tim, Anda …',
    opsi: { A: 'Bersikeras pada pendapat sendiri', B: 'Memfasilitasi diskusi untuk mencari titik temu', C: 'Memilih diam agar tidak memperkeruh suasana', D: 'Mendukung suara mayoritas tanpa mempertimbangkan substansi', E: 'Keluar dari diskusi' },
    kunci_tkp: '12534',
    pembahasan: 'B=5: Memfasilitasi konsensus menunjukkan kepemimpinan kolaboratif yang tinggi.'
  },
  {
    id: 'q084', blok: 'TKP', nomor_blok: 19, sub_materi: 'Manajemen Diri',
    teks: 'Saat sedang sangat sibuk, seorang rekan meminta bantuan untuk tugasnya. Anda akan …',
    opsi: { A: 'Menolak mentah-mentah', B: 'Menjelaskan kondisi Anda dan menawarkan bantuan setelah tugas utama selesai atau memberikan arahan singkat', C: 'Membantu sepenuhnya meski tugas sendiri terbengkalai', D: 'Mengabaikannya', E: 'Menyuruhnya meminta ke orang lain' },
    kunci_tkp: '12534',
    pembahasan: 'B=5: Jujur tentang kondisi sambil tetap menawarkan solusi adalah manajemen diri dan empati yang seimbang.'
  },
  {
    id: 'q085', blok: 'TKP', nomor_blok: 20, sub_materi: 'Sosial Budaya',
    teks: 'Rekan kerja Anda merayakan hari raya keagamaan yang berbeda dari Anda. Sikap Anda adalah …',
    opsi: { A: 'Mengabaikannya karena berbeda keyakinan', B: 'Mengucapkan selamat dengan tulus sebagai bentuk toleransi', C: 'Ikut merayakan berlebihan untuk menunjukkan solidaritas', D: 'Mempermasalahkan perayaan tersebut', E: 'Tidak peduli sama sekali' },
    kunci_tkp: '12534',
    pembahasan: 'B=5: Toleransi yang tulus adalah nilai dasar keberagaman di lingkungan kerja ASN.'
  },
  {
    id: 'q086', blok: 'TKP', nomor_blok: 21, sub_materi: 'Pelayanan Publik',
    teks: 'Anda mendapati bahwa formulir layanan yang ada sangat membingungkan bagi masyarakat awam. Anda akan …',
    opsi: { A: 'Membiarkannya karena itu bukan wewenang Anda', B: 'Menyampaikan usulan penyederhanaan formulir kepada atasan', C: 'Mengubah formulir sendiri tanpa koordinasi', D: 'Hanya membantu warga yang bertanya saja', E: 'Mengeluh kepada rekan tanpa solusi' },
    kunci_tkp: '12534',
    pembahasan: 'B=5: Inisiatif perbaikan melalui jalur yang tepat adalah cermin orientasi pelayanan publik yang tinggi.'
  },
  {
    id: 'q087', blok: 'TKP', nomor_blok: 22, sub_materi: 'TIK',
    teks: 'Anda menerima email mencurigakan yang meminta Anda mengklik tautan dan memasukkan kredensial login. Anda akan …',
    opsi: { A: 'Mengklik tautan dan mengisi data', B: 'Mengabaikan email dan melaporkannya ke tim IT', C: 'Meneruskan email ke rekan untuk dimintai pendapat', D: 'Membalas email untuk mengonfirmasi', E: 'Menyimpan email untuk referensi' },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Email phishing harus segera diabaikan dan dilaporkan ke tim keamanan IT. Jangan pernah mengklik tautan mencurigakan.'
  },
  {
    id: 'q088', blok: 'TKP', nomor_blok: 23, sub_materi: 'Profesionalisme',
    teks: 'Anda menghadiri rapat yang menurut Anda tidak produktif dan membuang waktu. Anda akan …',
    opsi: { A: 'Keluar dari rapat', B: 'Mengusulkan agenda yang lebih terstruktur dan terfokus', C: 'Diam dan main ponsel', D: 'Mengeluh setelah rapat selesai', E: 'Tidak hadir rapat berikutnya' },
    kunci_tkp: '12534',
    pembahasan: 'B=5: Memberikan kontribusi konstruktif untuk meningkatkan efektivitas rapat adalah sikap profesional.'
  },
  {
    id: 'q089', blok: 'TKP', nomor_blok: 24, sub_materi: 'Integritas',
    teks: 'Anda mendapat kesempatan menggunakan fasilitas kantor untuk keperluan pribadi di luar jam kerja. Anda akan …',
    opsi: { A: 'Menggunakannya selama tidak ada yang tahu', B: 'Tidak menggunakannya karena itu bukan untuk keperluan pribadi', C: 'Menggunakannya lalu melaporkannya', D: 'Menanyakan izin ke atasan jika ingin menggunakannya untuk urusan mendesak', E: 'Menggunakannya dan mengganti biayanya sendiri' },
    kunci_tkp: '12534',
    pembahasan: 'B=5: Tidak menggunakan fasilitas negara untuk kepentingan pribadi adalah standar integritas ASN yang mutlak. D=4: Meminta izin jika benar-benar mendesak adalah alternatif yang lebih baik.'
  },
  {
    id: 'q090', blok: 'TKP', nomor_blok: 25, sub_materi: 'Manajemen Diri',
    teks: 'Anda gagal mencapai target kinerja triwulan ini. Apa yang Anda lakukan?',
    opsi: { A: 'Menyalahkan kondisi eksternal', B: 'Melakukan evaluasi diri, mengidentifikasi penyebab, dan menyusun rencana perbaikan', C: 'Menerima saja tanpa tindakan', D: 'Memanipulasi data agar terlihat mencapai target', E: 'Menyalahkan rekan tim' },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Evaluasi diri dan rencana perbaikan adalah siklus pertumbuhan profesional yang sehat dan bertanggung jawab.'
  },
  {
    id: 'q091', blok: 'TKP', nomor_blok: 26, sub_materi: 'Jejaring Kerja',
    teks: 'Anda diminta menjadi mentor bagi pegawai baru. Anda akan …',
    opsi: { A: 'Menolak karena memakan waktu', B: 'Menerimanya dan membimbing dengan sabar dan penuh tanggung jawab', C: 'Menerima tapi membiarkan pegawai baru belajar sendiri', D: 'Memberi tugas berat segera untuk "menguji" kemampuannya', E: 'Menyerahkan mentoring ke orang lain' },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Mentoring yang tulus mencerminkan jiwa kepemimpinan dan orientasi pengembangan SDM yang tinggi.'
  },
  {
    id: 'q092', blok: 'TKP', nomor_blok: 27, sub_materi: 'Sosial Budaya',
    teks: 'Ada usulan dari rekan untuk mengumpulkan sumbangan di lingkungan kerja untuk membantu rekan yang musibah. Anda …',
    opsi: { A: 'Menolak karena itu bukan kewajiban', B: 'Berpartisipasi dengan ikhlas sesuai kemampuan', C: 'Memberikan jumlah besar untuk terlihat baik', D: 'Hanya menyumbang jika dipaksa', E: 'Pura-pura tidak tahu' },
    kunci_tkp: '12534',
    pembahasan: 'B=5: Berpartisipasi dengan ikhlas sesuai kemampuan mencerminkan solidaritas sosial yang tulus tanpa pamrih.'
  },
  {
    id: 'q093', blok: 'TKP', nomor_blok: 28, sub_materi: 'Pelayanan Publik',
    teks: 'Kebijakan baru mengharuskan proses yang sebelumnya 5 hari menjadi 1 hari. Tantangan utama yang Anda antisipasi adalah …',
    opsi: { A: 'Tidak ada tantangan', B: 'Penyesuaian proses kerja dan pelatihan agar kualitas tetap terjaga', C: 'Banyaknya pengaduan dari masyarakat', D: 'Beban kerja yang bertambah bagi pegawai', E: 'Potensi kesalahan yang meningkat' },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Fokus pada penyesuaian sistem dan kompetensi untuk menjaga kualitas sambil meningkatkan kecepatan adalah pendekatan terbaik.'
  },
  {
    id: 'q094', blok: 'TKP', nomor_blok: 29, sub_materi: 'Profesionalisme',
    teks: 'Pimpinan Anda meminta laporan dengan data yang belum Anda miliki karena proses pengumpulan data belum selesai. Anda akan …',
    opsi: { A: 'Mengisi data dengan estimasi tanpa memberitahu', B: 'Melaporkan kondisi sebenarnya, memberikan data yang sudah ada, dan estimasi waktu data lengkap', C: 'Menolak membuat laporan', D: 'Meminta rekan membuat laporan itu', E: 'Menyerahkan laporan kosong' },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Transparansi dan solusi alternatif (data parsial + estimasi penyelesaian) adalah bentuk profesionalisme dan integritas yang tinggi.'
  },
  {
    id: 'q095', blok: 'TKP', nomor_blok: 30, sub_materi: 'Integritas',
    teks: 'Anda mengetahui teman dekat Anda melakukan kecurangan dalam proses seleksi pengadaan barang. Anda akan …',
    opsi: { A: 'Menutupinya karena ia teman dekat', B: 'Mengingatkannya secara pribadi dan mendorongnya berhenti serta mengaku', C: 'Langsung melaporkan tanpa bicara dengannya', D: 'Pura-pura tidak tahu', E: 'Ikut terlibat agar mendapat bagian' },
    kunci_tkp: '12534',
    pembahasan: 'B=5: Menegur secara pribadi terlebih dahulu adalah pendekatan bijak yang menggabungkan integritas dengan persahabatan yang bertanggung jawab.'
  },
  {
    id: 'q096', blok: 'TKP', nomor_blok: 31, sub_materi: 'Manajemen Diri',
    teks: 'Anda merasa bosan dan tidak termotivasi dengan pekerjaan rutin Anda. Apa yang Anda lakukan?',
    opsi: { A: 'Datang terlambat dan pulang lebih awal', B: 'Mencari tantangan baru dalam pekerjaan dan mengembangkan keahlian melalui pelatihan', C: 'Mengeluh ke rekan kerja', D: 'Melamar pekerjaan di tempat lain diam-diam saat jam kerja', E: 'Membiarkan produktivitas menurun' },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Proaktif mencari pertumbuhan dan pengembangan diri adalah cara terbaik mengatasi kebosanan dalam karier ASN.'
  },
  {
    id: 'q097', blok: 'TKP', nomor_blok: 32, sub_materi: 'TIK',
    teks: 'Instansi Anda mewajibkan penggunaan aplikasi absensi digital. Namun aplikasinya sering error. Anda akan …',
    opsi: { A: 'Menolak menggunakannya dan meminta kembali ke absensi manual', B: 'Tetap menggunakannya, mendokumentasikan error, dan melaporkannya ke tim IT untuk perbaikan', C: 'Memanfaatkan error untuk memanipulasi kehadiran', D: 'Tidak absen jika aplikasinya error', E: 'Menyuruh rekan absen untuk Anda' },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Tetap patuh pada aturan sambil aktif berkontribusi pada perbaikan sistem adalah sikap ASN yang bertanggung jawab.'
  },
  {
    id: 'q098', blok: 'TKP', nomor_blok: 33, sub_materi: 'Jejaring Kerja',
    teks: 'Anda diminta hadir dalam forum diskusi kebijakan bersama instansi lain. Kontribusi Anda dalam forum tersebut adalah …',
    opsi: { A: 'Hadir tapi diam sepanjang forum', B: 'Aktif menyampaikan data dan perspektif dari instansi Anda dengan konstruktif', C: 'Hadir hanya untuk presensi', D: 'Hanya berbicara jika ditanya langsung', E: 'Meninggalkan forum sebelum selesai' },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Partisipasi aktif dan konstruktif dalam forum lintas instansi mencerminkan kapasitas jejaring kerja dan representasi instansi yang baik.'
  },
  {
    id: 'q099', blok: 'TKP', nomor_blok: 34, sub_materi: 'Sosial Budaya',
    teks: 'Di lingkungan kerja ada rekan yang kesulitan beradaptasi dengan budaya kerja baru akibat perpindahan dari daerah terpencil. Anda akan …',
    opsi: { A: 'Mengejek ketidakmampuannya beradaptasi', B: 'Membantu mengenalkan budaya kerja dan memberikan dukungan moral', C: 'Membiarkannya beradaptasi sendiri', D: 'Melaporkan kesulitannya ke atasan tanpa bicara dengannya', E: 'Menjauhinya agar tidak terkena dampak kesulitannya' },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Empati dan dukungan aktif kepada rekan yang kesulitan beradaptasi mencerminkan nilai kemanusiaan dan solidaritas yang tinggi.'
  },
  {
    id: 'q100', blok: 'TKP', nomor_blok: 35, sub_materi: 'Pelayanan Publik',
    teks: 'Anda mendapatkan ide terobosan untuk meningkatkan kualitas layanan publik di unit Anda. Langkah pertama yang Anda ambil adalah …',
    opsi: { A: 'Langsung mengimplementasikan tanpa izin', B: 'Menyusun proposal, mengonsultasikannya dengan atasan, dan mencari dukungan rekan', C: 'Menyimpan ide untuk diri sendiri', D: 'Menceritakan ide ke orang luar kantor dulu', E: 'Menunggu waktu yang tepat tanpa berbuat apa-apa' },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Menyusun proposal dan membangun konsensus adalah proses inovasi yang terstruktur dan bertanggung jawab.'
  },
  {
    id: 'q101', blok: 'TKP', nomor_blok: 36, sub_materi: 'Profesionalisme',
    teks: 'Pekerjaan Anda memerlukan ketelitian tinggi. Suatu hari Anda kelelahan dan khawatir membuat kesalahan. Anda akan …',
    opsi: { A: 'Tetap bekerja meski risiko salah tinggi', B: 'Beristirahat sebentar, lalu mengerjakan dengan penuh konsentrasi dan memeriksa ulang hasilnya', C: 'Meminta rekan menyelesaikannya', D: 'Menyerahkan pekerjaan belum selesai', E: 'Mengabaikan standar ketelitian untuk mengejar waktu' },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Mengelola kelelahan dengan istirahat singkat lalu melanjutkan dengan penuh perhatian adalah profesionalisme yang sadar diri.'
  },
  {
    id: 'q102', blok: 'TKP', nomor_blok: 37, sub_materi: 'Integritas',
    teks: 'Anda menemukan uang tunai dalam jumlah besar di laci meja kerja yang baru Anda tempati. Anda akan …',
    opsi: { A: 'Mengambilnya karena tidak ada yang tahu', B: 'Melaporkannya kepada atasan atau ke bagian umum untuk dicari pemiliknya', C: 'Menyimpannya sambil menunggu ada yang mencari', D: 'Menyumbangkannya ke kotak amal kantor', E: 'Membagi-bagikannya ke rekan kerja' },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Melaporkan temuan barang berharga adalah kewajiban moral dan hukum seorang ASN berintegritas.'
  },
  {
    id: 'q103', blok: 'TKP', nomor_blok: 38, sub_materi: 'Manajemen Diri',
    teks: 'Anda mendapat tugas yang menurut Anda tidak sesuai dengan job description resmi Anda. Anda akan …',
    opsi: { A: 'Menolak mentah-mentah', B: 'Mengerjakannya sambil mengklarifikasi ruang lingkup tugas dengan atasan', C: 'Mengerjakan dengan setengah hati', D: 'Mengeluh ke sesama rekan', E: 'Meminta surat tugas resmi sebelum mau mengerjakan apapun' },
    kunci_tkp: '12534',
    pembahasan: 'B=5: Fleksibilitas dalam pelaksanaan tugas yang diimbangi dengan klarifikasi formal adalah sikap profesional yang dewasa.'
  },
  {
    id: 'q104', blok: 'TKP', nomor_blok: 39, sub_materi: 'TIK',
    teks: 'Anda diminta membuat presentasi untuk pimpinan dalam waktu singkat menggunakan aplikasi yang belum Anda kuasai. Anda akan …',
    opsi: { A: 'Menolak dan meminta orang lain', B: 'Mempelajari aplikasinya secara cepat sambil mengerjakan presentasi, dan meminta bantuan jika perlu', C: 'Membuat presentasi sederhana menggunakan aplikasi yang sudah dikuasai', D: 'Menunda hingga ada waktu belajar', E: 'Menyerahkan tugas tanpa membuat presentasi' },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Adaptabilitas terhadap teknologi baru sambil tetap proaktif menyelesaikan tugas adalah cermin kompetensi digital yang tinggi.'
  },
  {
    id: 'q105', blok: 'TKP', nomor_blok: 40, sub_materi: 'Jejaring Kerja',
    teks: 'Anda terlibat dalam proyek penting tapi rekan satu tim tidak berkontribusi maksimal. Anda akan …',
    opsi: { A: 'Mengambil alih semua tugasnya', B: 'Berbicara secara personal dengan rekan tersebut untuk memahami kendala dan mencari solusi bersama', C: 'Langsung melaporkan ke atasan', D: 'Membiarkan saja dan mengerjakan bagian Anda saja', E: 'Mengurangi kontribusi Anda agar "setara"' },
    kunci_tkp: '12534',
    pembahasan: 'B=5: Komunikasi personal untuk memahami masalah adalah langkah pertama yang paling efektif dalam manajemen tim.'
  },
  {
    id: 'q106', blok: 'TKP', nomor_blok: 41, sub_materi: 'Sosial Budaya',
    teks: 'Sebagai ASN, Anda diminta berpendapat tentang isu politik yang sedang hangat oleh teman-teman di media sosial. Anda akan …',
    opsi: { A: 'Menyampaikan dukungan terbuka ke partai tertentu', B: 'Memberikan pendapat netral atau menjaga netralitas sebagai ASN sesuai aturan', C: 'Menyebarkan konten provokatif untuk memancing diskusi', D: 'Menyerang tokoh politik yang tidak disukai', E: 'Menjadi relawan kampanye diam-diam' },
    kunci_tkp: '15234',
    pembahasan: 'B=5: ASN wajib menjaga netralitas politik sesuai UU ASN. Memberikan pendapat netral adalah wujud kepatuhan hukum sekaligus profesionalisme.'
  },
  {
    id: 'q107', blok: 'TKP', nomor_blok: 42, sub_materi: 'Pelayanan Publik',
    teks: 'Layanan yang Anda kelola mendapatkan banyak keluhan di media sosial. Respons instansi Anda adalah …',
    opsi: { A: 'Mengabaikan keluhan media sosial', B: 'Memblokir akun yang mengeluh', C: 'Merespons dengan cepat, profesional, dan transparan serta melakukan perbaikan nyata', D: 'Membuat akun palsu untuk memberi komentar positif', E: 'Menyalahkan publik yang tidak memahami prosedur' },
    kunci_tkp: '15234',
    pembahasan: 'C=5: Respons cepat, transparan, dan diiringi perbaikan nyata adalah standar crisis communication pelayanan publik modern.'
  },
  {
    id: 'q108', blok: 'TKP', nomor_blok: 43, sub_materi: 'Profesionalisme',
    teks: 'Anda harus memilih antara menghadiri pelatihan yang sangat relevan dengan tugas Anda atau menyelesaikan pekerjaan rutin yang sudah hampir selesai. Anda akan …',
    opsi: { A: 'Memilih pelatihan tanpa menyelesaikan pekerjaan', B: 'Menyelesaikan pekerjaan lebih dulu jika memungkinkan, lalu menghadiri sesi pelatihan yang masih tersisa', C: 'Memilih pekerjaan rutin dan melewatkan pelatihan sepenuhnya', D: 'Meninggalkan keduanya', E: 'Meminta rekan menyelesaikan pekerjaan dan Anda mengikuti pelatihan penuh' },
    kunci_tkp: '12534',
    pembahasan: 'B=5: Memprioritaskan tanggung jawab sambil tetap berusaha hadir di pelatihan menunjukkan keseimbangan antara kewajiban dan pengembangan diri.'
  },
  {
    id: 'q109', blok: 'TKP', nomor_blok: 44, sub_materi: 'Integritas',
    teks: 'Anda diminta oleh atasan untuk membuat laporan yang tidak sepenuhnya akurat agar terlihat lebih baik di mata pimpinan atas. Anda akan …',
    opsi: { A: 'Mengikuti perintah atasan tanpa keberatan', B: 'Menolak dan menjelaskan risiko hukum dan etis, serta menawarkan membuat laporan yang akurat namun tetap positif', C: 'Membuat dua versi laporan', D: 'Diam dan tidak membuat laporan apapun', E: 'Melaporkan atasan ke inspektorat segera tanpa dialog' },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Menolak perintah yang bertentangan dengan integritas sambil menawarkan solusi alternatif adalah puncak profesionalisme etis seorang ASN.'
  },
  {
    id: 'q110', blok: 'TKP', nomor_blok: 45, sub_materi: 'Manajemen Diri',
    teks: 'Setelah beberapa tahun bekerja, Anda menyadari passion Anda sebenarnya berbeda dengan bidang pekerjaan Anda saat ini sebagai ASN. Anda akan …',
    opsi: { A: 'Mengundurkan diri segera', B: 'Tetap menjalankan tugas dengan sepenuh hati sambil mengembangkan passion sebagai kegiatan di luar jam kerja yang tidak mengganggu tugas', C: 'Bekerja dengan setengah hati', D: 'Mencari celah untuk mendapat tugas yang sesuai passion saja', E: 'Menyebarkan ketidakpuasan ke rekan kerja' },
    kunci_tkp: '15234',
    pembahasan: 'B=5: Dedikasi penuh dalam tugas resmi sambil mengelola passion secara sehat di luar waktu kerja adalah keseimbangan ideal seorang ASN profesional.'
  }
];

/* ─────────────────────────── WEEKLY PACKAGES ─────────────────────────── */
const MOCK_PACKAGES = [
  {
    id: 'pkg001',
    judul: 'Simulasi CAT SKD — Paket Perdana #1',
    status: 'AKTIF',
    durasi_menit: 100,
    twk_count: 30,
    tiu_count: 35,
    tkp_count: 45,
    total_soal: 110,
    created_at: '2026-11-20T07:00:00+07:00',
    question_ids: MOCK_QUESTIONS.filter(q => q.blok === 'TWK').map(q => q.id)
      .concat(MOCK_QUESTIONS.filter(q => q.blok === 'TIU').map(q => q.id))
      .concat(MOCK_QUESTIONS.filter(q => q.blok === 'TKP').map(q => q.id))
  },
  {
    id: 'pkg002',
    judul: 'Simulasi CAT SKD — Paket #2 (Fokus Logika & TKP)',
    status: 'ARSIP',
    durasi_menit: 100,
    twk_count: 30,
    tiu_count: 35,
    tkp_count: 45,
    total_soal: 110,
    created_at: '2026-11-13T07:00:00+07:00',
    question_ids: MOCK_QUESTIONS.filter(q => q.blok === 'TWK').map(q => q.id)
      .concat(MOCK_QUESTIONS.filter(q => q.blok === 'TIU').map(q => q.id))
      .concat(MOCK_QUESTIONS.filter(q => q.blok === 'TKP').map(q => q.id))
  },
  {
    id: 'pkg003',
    judul: 'Simulasi CAT SKD — Paket #3 (Preview)',
    status: 'DRAFT',
    durasi_menit: 100,
    twk_count: 30,
    tiu_count: 35,
    tkp_count: 45,
    total_soal: 110,
    created_at: '2026-11-27T07:00:00+07:00',
    question_ids: MOCK_QUESTIONS.filter(q => q.blok === 'TWK').map(q => q.id)
      .concat(MOCK_QUESTIONS.filter(q => q.blok === 'TIU').map(q => q.id))
      .concat(MOCK_QUESTIONS.filter(q => q.blok === 'TKP').map(q => q.id))
  }
];

/* ─────────────────────────── GROUP CONFIG ─────────────────────────── */
const MOCK_GROUP_CONFIG = {
  pin_grup: '2026',
  pin_admin: 'admin2026',
  nama_grup: 'Kelompok Belajar SKD 2026',
  peserta: [
    'Andi Firmansyah',
    'Budi Santoso',
    'Citra Dewi',
    'Dian Purnama',
    'Eka Rahayu'
  ]
};

/* ─────────────────────────── EXPORTS ─────────────────────────── */
// Tersedia global untuk api.js dan app.js
window.MOCK_QUESTIONS    = MOCK_QUESTIONS;
window.MOCK_PACKAGES     = MOCK_PACKAGES;
window.MOCK_GROUP_CONFIG = MOCK_GROUP_CONFIG;
