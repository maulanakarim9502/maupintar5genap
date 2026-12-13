import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Compass,
  Eye,
  EyeOff,
  FileText,
  HelpCircle,
  Layers,
  Lightbulb,
  Lock,
  Newspaper,
  Printer,
  ShieldCheck,
  Sparkles,
  Users,
  Volume2,
} from 'lucide-react';
import {
  ActiveExamSession,
  AppSettings,
  CompletedExamReport,
  SubBabData,
  SubjectMeta,
} from '../types';
import { ExamLockdown } from './ExamLockdown';
import { QuestionStimulusBlock } from './QuestionStimulusBlock';

type ChapterTab = 'materi' | 'pilgan' | 'uraian';

interface ChapterViewProps {
  subject: SubjectMeta;
  subBab: SubBabData;
  settings: AppSettings;
  teacherAuthenticated: boolean;
  activeSession: ActiveExamSession | null;
  studentName: string;
  studentClass: string;
  shuffleSeed: number;
  initialTab?: ChapterTab;
  onSaveProfile: (name: string, cls: string) => void;
  onUpdateSession: (session: ActiveExamSession | null) => void;
  onBumpShuffleSeed: (subBabId: string) => number;
  onCompleteReport: (report: CompletedExamReport) => void;
  onRequestTeacherAuth: (onAuthed: () => void) => void;
  onOpenPrint: (mapelId: string, subBabId: string) => void;
  onSpeakCustom: (lines: string[]) => void;
  onSpeakEvent: (key: 'aturanUjian' | 'pelanggaran' | 'hasilTinggi' | 'hasilSedang' | 'hasilRendah') => void;
  onMarkRead: (subBabId: string) => void;
  isRead: boolean;
  onBack: () => void;
}

export function ChapterView({
  subject,
  subBab,
  settings,
  teacherAuthenticated,
  activeSession,
  studentName,
  studentClass,
  shuffleSeed,
  initialTab = 'materi',
  onSaveProfile,
  onUpdateSession,
  onBumpShuffleSeed,
  onCompleteReport,
  onRequestTeacherAuth,
  onOpenPrint,
  onSpeakCustom,
  onSpeakEvent,
  onMarkRead,
  isRead,
  onBack,
}: ChapterViewProps) {
  const [tab, setTab] = useState<ChapterTab>(
    activeSession && activeSession.subBabId === subBab.id ? 'pilgan' : initialTab,
  );
  const [hideHafalan, setHideHafalan] = useState(false);
  const [showUraianKeys, setShowUraianKeys] = useState(false);

  const fontSizeClass =
    settings.fontSize === 'xlarge'
      ? 'text-lg leading-relaxed'
      : settings.fontSize === 'large'
        ? 'text-base sm:text-[17px] leading-relaxed'
        : 'text-[15px] sm:text-base leading-relaxed';

  function handleReadMaterialAloud() {
    const lines = [
      subBab.suaraPengantar,
      `Pengertian: ${subBab.pengertian}`,
      `Contoh nyata: ${subBab.contoh.join('. ')}`,
      `Sekarang ayo hafalkan poin inti: ${subBab.hafalkan.join('. ')}`,
    ];
    onSpeakCustom(lines);
  }

  function handleToggleUraianKeys() {
    if (showUraianKeys) {
      setShowUraianKeys(false);
      return;
    }
    if (teacherAuthenticated) {
      setShowUraianKeys(true);
    } else {
      onRequestTeacherAuth(() => setShowUraianKeys(true));
    }
  }

  function handlePrintClick() {
    if (teacherAuthenticated) {
      onOpenPrint(subBab.mapelId, subBab.id);
    } else {
      onRequestTeacherAuth(() => onOpenPrint(subBab.mapelId, subBab.id));
    }
  }

  return (
    <div className="space-y-5">
      {/* Chapter Header */}
      <div className="rounded-xl bg-white dark:bg-stone-900 board-card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-start gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="p-2.5 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-100 shrink-0"
              aria-label="Kembali ke daftar bab"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-xs text-stone-500 dark:text-stone-400">
                <span>{subject.nama}</span>
                <span aria-hidden="true"> · </span>
                <span>Bab {subBab.babNo}</span>
                <span aria-hidden="true"> · </span>
                <span>{subBab.verifikasi ? 'Terverifikasi Buku Resmi' : 'Rujukan CP Mulok Jatim'}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-stone-100 mt-0.5 text-balance">
                {subBab.babJudul}
              </h1>
              <p className="text-sm text-stone-600 dark:text-stone-300 mt-0.5">
                {subBab.subBabJudul}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handlePrintClick}
            className="btn-block inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-900 dark:text-stone-100 text-xs font-bold whitespace-nowrap"
          >
            {!teacherAuthenticated && <Lock className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />}
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak A4 (Guru)</span>
          </button>
        </div>

        {/* Pixel Hotbar Tabs */}
        <div className="flex items-center gap-1.5 p-1.5 bg-stone-100 dark:bg-stone-800/80 rounded-xl mt-5 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('materi')}
            className={`flex-1 min-w-fit inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
              tab === 'materi'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-stone-700 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-700/60'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Materi &amp; Hafalan</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('uraian')}
            className={`flex-1 min-w-fit inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
              tab === 'uraian'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-stone-700 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-700/60'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Soal Uraian (10)</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('pilgan')}
            className={`flex-1 min-w-fit inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
              tab === 'pilgan'
                ? 'bg-amber-500 text-stone-950 shadow-xs'
                : 'text-stone-700 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-700/60'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Ujian PG Aman (20)</span>
          </button>
        </div>
      </div>

      {/* TAB 1: MATERI */}
      {tab === 'materi' && (
        <article className={`rounded-xl bg-white dark:bg-stone-900 board-card p-5 sm:p-8 space-y-7 ${fontSizeClass}`}>
          {/* Top action bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200 dark:border-stone-800">
            <button
              type="button"
              onClick={handleReadMaterialAloud}
              className="btn-block inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/60 text-stone-900 dark:text-amber-200 text-xs sm:text-sm font-bold"
            >
              <Volume2 className="w-4 h-4" />
              <span>Bacakan Pengertian, Contoh &amp; Hafalan</span>
            </button>
            <button
              type="button"
              onClick={() => onMarkRead(subBab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-lg text-xs font-bold border transition-colors ${
                isRead
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                  : 'border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:border-emerald-600'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isRead ? 'Sudah Dibaca' : 'Tandai Selesai Baca'}</span>
            </button>
          </div>

          {!subBab.verifikasi && subBab.catatanVerifikasi && (
            <div className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
              <strong>Catatan Verifikasi:</strong> {subBab.catatanVerifikasi}
            </div>
          )}

          {/* Identitas Modul SIBER & Profil Pelajar Pancasila */}
          <section className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-extrabold text-emerald-900 dark:text-emerald-300 flex items-center gap-2">
                <Layers className="w-4 h-4 shrink-0" />
                <span>{subBab.modulPorong}</span>
              </div>
              <span className="text-[11px] font-bold text-stone-600 dark:text-stone-300">
                Kurikulum Merdeka Fase C · BSKAP 046/H/KR/2025
              </span>
            </div>
            {subBab.aktivitasSiber && subBab.aktivitasSiber.profilP5.length > 0 && (
              <div className="text-xs text-stone-700 dark:text-stone-300 flex flex-wrap items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <strong>Dimensi Profil Pelajar Pancasila (P5):</strong>
                <span>{subBab.aktivitasSiber.profilP5.join(' · ')}</span>
              </div>
            )}
          </section>

          {/* Peta Bab */}
          <section className="space-y-2">
            <h2 className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-stone-100">
              Peta Bab &amp; Tujuan Pembelajaran
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm border-collapse border border-stone-300 dark:border-stone-700">
                <thead>
                  <tr className="bg-stone-100 dark:bg-stone-800 text-left">
                    <th className="border border-stone-300 dark:border-stone-700 p-2.5">Capaian Pembelajaran (CP)</th>
                    <th className="border border-stone-300 dark:border-stone-700 p-2.5">Tujuan Pembelajaran (ATP)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-stone-300 dark:border-stone-700 p-2.5">{subBab.cp.join(' ')}</td>
                    <td className="border border-stone-300 dark:border-stone-700 p-2.5">{subBab.atp.join(' ')}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Artikel Pemahaman Kontekstual */}
          {subBab.artikelPemahaman && (
            <section className="rounded-xl border border-amber-300/80 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20 p-5 space-y-2.5">
              <h2 className="text-base sm:text-lg font-extrabold text-amber-950 dark:text-amber-200 flex items-center gap-2">
                <Newspaper className="w-4 h-4 shrink-0 text-amber-700 dark:text-amber-400" />
                <span>{subBab.artikelPemahaman.judul}</span>
              </h2>
              {subBab.artikelPemahaman.paragraf.map((para, idx) => (
                <p key={idx} className="text-stone-800 dark:text-stone-200">
                  {para}
                </p>
              ))}
            </section>
          )}

          {/* Pertanyaan Pemantik */}
          {subBab.pemantik.length > 0 && (
            <section className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50/70 dark:bg-sky-950/25 p-4 sm:p-5 space-y-2">
              <h2 className="text-sm sm:text-base font-extrabold text-sky-900 dark:text-sky-300 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 shrink-0" />
                <span>Pertanyaan Pemantik</span>
              </h2>
              <ul className="list-disc pl-5 space-y-1 text-stone-800 dark:text-stone-200 text-sm sm:text-base">
                {subBab.pemantik.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </section>
          )}

          {/* PENGERTIAN & CONTOH (WAJIB) */}
          <section className="rounded-xl border-2 border-emerald-600/50 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 p-5 space-y-3">
            <h2 className="text-base sm:text-lg font-extrabold text-emerald-900 dark:text-emerald-300">
              Pengertian
            </h2>
            <p className="text-stone-900 dark:text-stone-100 font-medium">{subBab.pengertian}</p>
            <div className="pt-2 border-t border-emerald-200 dark:border-emerald-900">
              <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-300 mb-1.5">
                Contoh Nyata (Rumah, Sekolah, &amp; Sekitar Porong–Sidoarjo):
              </h3>
              <ol className="list-decimal pl-5 space-y-1.5 text-stone-800 dark:text-stone-200">
                {subBab.contoh.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ol>
            </div>
          </section>

          {/* Penjelasan Materi */}
          <section className="space-y-5">
            {subBab.penjelasan.map((sec, idx) => (
              <div key={idx} className="space-y-2.5">
                <h2 className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-stone-100">
                  {sec.judul}
                </h2>
                {sec.paragraf.map((p, pi) => (
                  <p key={pi} className="text-stone-800 dark:text-stone-200">
                    {p}
                  </p>
                ))}
                {sec.poin && (
                  <ul className="list-disc pl-5 space-y-1.5 text-stone-800 dark:text-stone-200">
                    {sec.poin.map((pt, pti) => (
                      <li key={pti}>{pt}</li>
                    ))}
                  </ul>
                )}
                {sec.rumus && (
                  <div className="rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/70 p-4 font-math text-sm sm:text-base space-y-1.5 text-stone-900 dark:text-stone-100">
                    {sec.rumus.map((r, ri) => (
                      <div key={ri} className="font-semibold">
                        {r}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </section>

          {/* Tabel Pendukung */}
          {subBab.tabel?.map((tb, ti) => (
            <section key={ti} className="space-y-2">
              <h3 className="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">{tb.judul}</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm border-collapse border border-stone-300 dark:border-stone-700">
                  <thead>
                    <tr className="bg-stone-100 dark:bg-stone-800 text-left">
                      {tb.kolom.map((k, ki) => (
                        <th key={ki} className="border border-stone-300 dark:border-stone-700 p-2.5 font-bold">
                          {k}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tb.baris.map((row, ri) => (
                      <tr key={ri} className="odd:bg-white even:bg-stone-50/70 dark:odd:bg-stone-900 dark:even:bg-stone-800/40">
                        {row.map((cell, ci) => (
                          <td key={ci} className="border border-stone-300 dark:border-stone-700 p-2.5 tabular-nums">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}

          {/* Kosakata / Kata Kunci */}
          {subBab.kosakata.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-stone-100">
                Kata Kunci &amp; Kosakata
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm border-collapse border border-stone-300 dark:border-stone-700">
                  <thead>
                    <tr className="bg-stone-100 dark:bg-stone-800 text-left">
                      <th className="border border-stone-300 dark:border-stone-700 p-2.5">Istilah</th>
                      <th className="border border-stone-300 dark:border-stone-700 p-2.5">Arti Sederhana</th>
                      <th className="border border-stone-300 dark:border-stone-700 p-2.5">Contoh Kalimat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subBab.kosakata.map((k, ki) => (
                      <tr key={ki}>
                        <td className="border border-stone-300 dark:border-stone-700 p-2.5 font-bold text-stone-900 dark:text-stone-100">
                          {k.istilah}
                        </td>
                        <td className="border border-stone-300 dark:border-stone-700 p-2.5">{k.arti}</td>
                        <td className="border border-stone-300 dark:border-stone-700 p-2.5 italic text-stone-600 dark:text-stone-300">
                          {k.contoh}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* KOTAK HAFALKAN (with interactive hide/reveal for memory check!) */}
          <section className="rounded-xl border-2 border-amber-500/80 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-extrabold text-amber-950 dark:text-amber-200 flex items-center gap-2">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Kotak Hafalkan (Tulis Ulang di Uraian!)</span>
              </h2>
              <button
                type="button"
                onClick={() => setHideHafalan((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-stone-900 border border-amber-400 dark:border-amber-700 text-xs font-bold text-amber-900 dark:text-amber-200"
              >
                {hideHafalan ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{hideHafalan ? 'Tampilkan Lagi' : 'Tutup untuk Uji Hafalan'}</span>
              </button>
            </div>
            {hideHafalan ? (
              <p className="text-sm italic text-amber-900 dark:text-amber-200 py-3">
                Kotak Hafalkan sedang ditutup! Coba sebutkan atau tulis ulang poin-poin intinya di buku tulismu, lalu klik "Tampilkan Lagi" untuk mencocokkan.
              </p>
            ) : (
              <ol className="list-decimal pl-5 space-y-1.5 text-stone-900 dark:text-stone-100 font-medium">
                {subBab.hafalkan.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ol>
            )}
          </section>

          {/* Latihan Berpikir & Tahukah Kamu */}
          <div className="grid md:grid-cols-2 gap-4">
            <section className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/50 p-4 space-y-2">
              <h3 className="text-sm font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-600" />
                <span>Latihan Berpikir</span>
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-sm text-stone-700 dark:text-stone-300">
                {subBab.latihanBerpikir.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </section>
            <section className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/50 p-4 space-y-2">
              <h3 className="text-sm font-extrabold text-stone-900 dark:text-stone-100">Tahukah Kamu?</h3>
              <p className="text-sm text-stone-700 dark:text-stone-300">{subBab.tahukahKamu}</p>
            </section>
          </div>

          {/* Aktivitas Siswa (Gaya Modul Pendamping SIBER) */}
          {subBab.aktivitasSiber && (
            <section className="space-y-4">
              <h2 className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>Aktivitas Siswa (Tugas Mandiri, Kelompok, Perbaikan, &amp; Pengayaan)</span>
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 space-y-2">
                  <h3 className="text-sm font-extrabold text-emerald-900 dark:text-emerald-300">
                    Tugas Mandiri
                  </h3>
                  <ol className="list-decimal pl-5 space-y-1 text-sm text-stone-800 dark:text-stone-200">
                    {subBab.aktivitasSiber.tugasMandiri.map((t, ti) => (
                      <li key={ti}>{t}</li>
                    ))}
                  </ol>
                </div>
                <div className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/20 p-4 space-y-2">
                  <h3 className="text-sm font-extrabold text-sky-900 dark:text-sky-300 flex items-center gap-1.5">
                    <Users className="w-4 h-4 shrink-0" />
                    <span>Tugas Kelompok</span>
                  </h3>
                  <p className="text-sm text-stone-800 dark:text-stone-200">{subBab.aktivitasSiber.tugasKelompok}</p>
                </div>
                <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/20 p-4 space-y-1.5">
                  <h3 className="text-sm font-extrabold text-amber-900 dark:text-amber-300">
                    Perbaikan (Remedial)
                  </h3>
                  <p className="text-sm text-stone-800 dark:text-stone-200">{subBab.aktivitasSiber.perbaikan}</p>
                </div>
                <div className="rounded-xl border border-violet-200 dark:border-violet-900 bg-violet-50/40 dark:bg-violet-950/20 p-4 space-y-1.5">
                  <h3 className="text-sm font-extrabold text-violet-900 dark:text-violet-300">
                    Pengayaan
                  </h3>
                  <p className="text-sm text-stone-800 dark:text-stone-200">{subBab.aktivitasSiber.pengayaan}</p>
                </div>
              </div>
            </section>
          )}

          {/* Gambar / Visual Konsep Terverifikasi */}
          {subBab.gambar.map((img) => (
            <figure
              key={img.id}
              className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/40 p-4 space-y-2"
            >
              {img.file ? (
                <img
                  src={img.file}
                  alt={img.alt}
                  referrerPolicy="no-referrer"
                  className="w-full max-w-sm sm:max-w-md max-h-60 mx-auto rounded-lg object-contain bg-white border border-stone-200 dark:border-stone-700"
                />
              ) : (
                <div className="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 p-4 sm:p-5 space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                    {img.visualType === 'diagram-html'
                      ? 'Panduan Diagram & Konsep Terverifikasi'
                      : 'Ringkasan Visual Konsep Bab'}
                  </div>
                  <p className="text-sm font-medium text-stone-800 dark:text-stone-200">
                    {img.alt}
                  </p>
                </div>
              )}
              <figcaption className="text-xs text-stone-600 dark:text-stone-400 text-center">
                {img.caption}
              </figcaption>
            </figure>
          ))}

          {/* Rangkuman & Sumber */}
          <section className="space-y-3 pt-4 border-t border-stone-200 dark:border-stone-800">
            <h2 className="text-base font-extrabold text-stone-900 dark:text-stone-100">Rangkuman</h2>
            <ul className="list-disc pl-5 space-y-1 text-stone-800 dark:text-stone-200">
              {subBab.rangkuman.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
            <div className="pt-3 text-xs text-stone-500 dark:text-stone-400 space-y-1">
              <div>
                <strong>Sumber &amp; Rujukan:</strong>{' '}
                {subBab.sumber.map((s) => `${s.judul} (${s.penerbit}, ${s.tahun}${s.halaman ? `, ${s.halaman}` : ''})`).join('; ')}.
              </div>
              <div>
                <strong>Dokumen Lokal:</strong> {subBab.modulPorong}.
              </div>
            </div>
          </section>

          {/* Bottom next steps */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-stone-200 dark:border-stone-800">
            <button
              type="button"
              onClick={() => {
                onMarkRead(subBab.id);
                setTab('uraian');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="btn-block px-5 py-2.5 min-h-[44px] rounded-lg bg-stone-200 dark:bg-stone-700 text-stone-900 dark:text-stone-100 text-sm font-bold"
            >
              Lanjut: Soal Uraian (10)
            </button>
            <button
              type="button"
              onClick={() => {
                onMarkRead(subBab.id);
                setTab('pilgan');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="btn-block px-5 py-2.5 min-h-[44px] rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold"
            >
              Kerjakan Ujian PG Aman (20)
            </button>
          </div>
        </article>
      )}

      {/* TAB 2: SOAL URAIAN */}
      {tab === 'uraian' && (
        <div className="rounded-xl bg-white dark:bg-stone-900 board-card p-5 sm:p-8 space-y-5">
          <div className="flex items-start justify-between gap-3 flex-wrap pb-4 border-b border-stone-200 dark:border-stone-800">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-stone-900 dark:text-stone-100">
                10 Soal Uraian — Metode Tulis Ulang Hafalan
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
                Total skor: 100 · Tuliskan jawabanmu di buku tulis atau lembar cetak A4 tanpa melihat materi.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleToggleUraianKeys}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-lg border border-amber-400 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-xs font-bold"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{showUraianKeys ? 'Sembunyikan Kunci' : 'Kunci Jawaban (Guru)'}</span>
              </button>
              <button
                type="button"
                onClick={handlePrintClick}
                className="btn-block inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Uraian A4</span>
              </button>
            </div>
          </div>

          <ol className="space-y-4">
            {subBab.uraian.map((u, idx) => (
              <li
                key={u.id}
                className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/70 dark:bg-stone-800/40 p-4 space-y-2"
              >
                <QuestionStimulusBlock
                  stimulusTeks={u.stimulusTeks}
                  stimulusTabel={u.stimulusTabel}
                  stimulusGambar={u.stimulusGambar}
                  compact
                />
                <div className="flex items-start justify-between gap-3">
                  <p className={`font-semibold text-stone-900 dark:text-stone-100 ${fontSizeClass}`}>
                    {idx + 1}. {u.soal}
                  </p>
                  <span className="font-math text-xs font-bold text-stone-500 dark:text-stone-400 shrink-0 tabular-nums">
                    Skor {u.skor}
                  </span>
                </div>
                <textarea
                  rows={2}
                  placeholder="Latihan ketik jawabanmu di sini (opsional)..."
                  className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 p-2.5 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:border-emerald-700"
                />
                {showUraianKeys && teacherAuthenticated && (
                  <div className="rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-3 text-xs sm:text-sm space-y-1">
                    <div className="font-bold text-emerald-900 dark:text-emerald-300">
                      Kunci Jawaban: <span className="font-normal text-stone-900 dark:text-stone-100">{u.kunci}</span>
                    </div>
                    <div className="text-stone-600 dark:text-stone-300">
                      <strong>Pedoman Skor:</strong> {u.pedoman}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* TAB 3: UJIAN PILIHAN GANDA AMAN */}
      {tab === 'pilgan' && (
        <ExamLockdown
          subBab={subBab}
          settings={settings}
          activeSession={activeSession}
          defaultStudentName={studentName}
          defaultStudentClass={studentClass}
          shuffleSeed={shuffleSeed}
          onSaveProfile={onSaveProfile}
          onUpdateSession={onUpdateSession}
          onBumpShuffleSeed={onBumpShuffleSeed}
          onCompleteReport={onCompleteReport}
          onExitToChapter={() => setTab('materi')}
          onSpeakEvent={onSpeakEvent}
        />
      )}
    </div>
  );
}
