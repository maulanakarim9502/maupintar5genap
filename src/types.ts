export type OptionKey = 'A' | 'B' | 'C' | 'D';
export type DifficultyLevel = 'mudah' | 'sedang' | 'sulit';

export interface SourceRef {
  jenis: 'buku' | 'cp' | 'modul' | 'artikel';
  judul: string;
  penerbit: string;
  tahun: number;
  halaman?: string;
  url?: string;
}

export interface VocabItem {
  istilah: string;
  arti: string;
  contoh: string;
}

export interface TableBlock {
  judul: string;
  kolom: string[];
  baris: string[][];
}

export interface MaterialImageMeta {
  id: string;
  file: string | null;
  caption: string;
  alt: string;
  prompt: string;
  model: string;
  dibuatAI: boolean;
  statusCek: 'ok' | 'perlu-cek-guru' | 'menunggu-generate';
  visualType: 'illustration' | 'diagram-html';
}

export interface StimulusImage {
  file: string;
  caption?: string;
  alt: string;
}

export interface PGQuestion {
  id: string;
  indikator: string;
  soal: string;
  stimulusTeks?: string;
  stimulusTabel?: TableBlock;
  stimulusGambar?: StimulusImage;
  pilihan: Record<OptionKey, string>;
  kunci: OptionKey;
  pembahasan: string;
  level: DifficultyLevel;
}

export interface UraianQuestion {
  id: string;
  indikator: string;
  soal: string;
  stimulusTeks?: string;
  stimulusTabel?: TableBlock;
  stimulusGambar?: StimulusImage;
  skor: number;
  kunci: string;
  pedoman: string;
  garis: number;
  tipeTulisUlang: boolean;
}

export interface SubBabSection {
  judul: string;
  paragraf: string[];
  poin?: string[];
  rumus?: string[];
}

export interface SubBabData {
  id: string;
  mapelId: string;
  mapelNama: string;
  babNo: number;
  babJudul: string;
  subBabNo: number;
  subBabJudul: string;
  verifikasi: boolean;
  catatanVerifikasi?: string;
  modulPorong: string;
  cp: string[];
  atp: string[];
  sumber: SourceRef[];
  pemantik: string[];
  kosakata: VocabItem[];
  pengertian: string;
  contoh: string[];
  penjelasan: SubBabSection[];
  tabel?: TableBlock[];
  hafalkan: string[];
  latihanBerpikir: string[];
  tahukahKamu: string;
  rangkuman: string[];
  suaraPengantar: string;
  gambar: MaterialImageMeta[];
  artikelPemahaman?: {
    judul: string;
    paragraf: string[];
  };
  aktivitasSiber?: {
    profilP5: string[];
    tugasMandiri: string[];
    tugasKelompok: string;
    perbaikan: string;
    pengayaan: string;
  };
  pilgan: PGQuestion[];
  uraian: UraianQuestion[];
}

export interface ChapterMeta {
  id: string;
  babNo: number;
  judul: string;
  ringkas: string;
  ikon: string;
  halamanBuku: string;
  verifikasi: boolean;
  subBabs: {
    id: string;
    subBabNo: number;
    judul: string;
    ringkas: string;
  }[];
}

export interface SubjectMeta {
  id: string;
  nama: string;
  singkatan: string;
  deskripsi: string;
  warna: string;
  warnaTeks: string;
  warnaBg: string;
  ikon: string;
  opsional?: boolean;
  agama?: string;
  bukuAcuan: string;
  cpAcuan: string;
  bab: ChapterMeta[];
}

export interface ViolationEvent {
  timestamp: string;
  type:
    | 'EXIT_FULLSCREEN'
    | 'TAB_SWITCH'
    | 'WINDOW_BLUR'
    | 'PAGE_HIDE'
    | 'RESIZE_SPLIT'
    | 'BACK_BUTTON'
    | 'COPY_PASTE'
    | 'SHORTCUT_BLOCKED'
    | 'SCREENSHOT_KEY'
    | 'AI_RISK_LOCK';
  label: string;
  questionIndex: number;
}

export interface AIProctorAssessment {
  riskLevel: 'AMAN' | 'WASPADA' | 'TINGGI';
  riskScore: number;
  shouldLock: boolean;
  summary: string;
  indicators: string[];
  recommendation: string;
  source: string;
  analyzedAt: string;
}

export interface ActiveExamSession {
  sessionId: string;
  studentName: string;
  studentClass: string;
  subjectId: string;
  subjectName: string;
  chapterId: string;
  chapterTitle: string;
  subBabId: string;
  subBabTitle: string;
  startedAt: number;
  durationSec: number;
  shuffleSeed: number;
  questionOrder: string[];
  optionOrder: Record<string, OptionKey[]>;
  answers: Record<string, OptionKey>;
  answerTimesSec: Record<string, number>;
  questionEnteredAt: number;
  currentIndex: number;
  violations: ViolationEvent[];
  blockedActionCount: number;
  mouseLeaveCount: number;
  resizeAnomalyCount: number;
  locked: boolean;
  lockReason?: string;
  aiAssessment?: AIProctorAssessment;
}

export interface CompletedExamReport {
  id: string;
  studentName: string;
  studentClass: string;
  subjectId: string;
  subjectName: string;
  chapterTitle: string;
  subBabId: string;
  subBabTitle: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  stars: number;
  durationUsedSec: number;
  completedAt: string;
  stoppedByViolation: boolean;
  violationCount: number;
  violations: ViolationEvent[];
  blockedActionCount: number;
  suspiciousFlags: string[];
  shuffleSeed: number;
  aiAssessment?: AIProctorAssessment;
}

export interface AppSettings {
  darkMode: boolean;
  fontSize: 'normal' | 'large' | 'xlarge';
  voiceEnabled: boolean;
  guideActive: boolean;
  voiceSpeed: 'slow' | 'normal';
  sfxEnabled: boolean;
  strictMaxViolations: 1 | 2 | 3;
  examTimerMinutes: number;
  autoShuffleOnViolation: boolean;
  aiProctorEnabled: boolean;
}
