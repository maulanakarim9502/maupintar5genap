import React, { useState } from 'react';
import {
  ArrowLeft,
  Download,
  KeyRound,
  LogOut,
  Printer,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { AppSettings, CompletedExamReport } from '../types';
import { changeTeacherPassword, TeacherAccountInfo } from '../utils/auth';
import { NAMA_APLIKASI, NAMA_LEMBAGA, TEACHER_ACCOUNT } from '../config';

interface TeacherDashboardProps {
  reports: CompletedExamReport[];
  settings: AppSettings;
  teacherUser?: TeacherAccountInfo | null;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onClearReports: () => void;
  onOpenPrintCenter: () => void;
  onLogout: () => void;
  onBack: () => void;
}

export function TeacherDashboard({
  reports,
  settings,
  teacherUser,
  onUpdateSettings,
  onClearReports,
  onOpenPrintCenter,
  onLogout,
  onBack,
}: TeacherDashboardProps) {
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  function exportCSV() {
    const header = [
      'Waktu Selesai',
      'Nama Siswa',
      'Kelas',
      'Mata Pelajaran',
      'Bab',
      'Skor',
      'Benar',
      'Total Soal',
      'Durasi (detik)',
      'Pelanggaran',
      'Dihentikan Pelanggaran',
      'Aksi Diblokir',
      'Risiko AI',
      'Skor Risiko AI',
      'Ringkasan AI',
      'Rincian Pelanggaran',
    ];
    const escape = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = reports.map((r) =>
      [
        new Date(r.completedAt).toLocaleString('id-ID'),
        r.studentName,
        r.studentClass,
        r.subjectName,
        r.chapterTitle,
        r.score,
        r.correctCount,
        r.totalQuestions,
        r.durationUsedSec,
        r.violationCount,
        r.stoppedByViolation ? 'Ya' : 'Tidak',
        r.blockedActionCount,
        r.aiAssessment?.riskLevel ?? '-',
        r.aiAssessment?.riskScore ?? '-',
        r.aiAssessment?.summary ?? '-',
        r.violations.map((v) => `Soal ${v.questionIndex}: ${v.label}`).join('; '),
      ]
        .map(escape)
        .join(','),
    );
    const csv = '\uFEFF' + [header.map(escape).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-ujian-kelas5-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleChangePass(e: React.FormEvent) {
    e.preventDefault();
    setPassMsg(null);
    const res = await changeTeacherPassword(curPass, newPass);
    if (res.ok) {
      setPassMsg({ ok: true, text: res.message || 'Sandi berhasil diperbarui.' });
      setCurPass('');
      setNewPass('');
    } else {
      setPassMsg({ ok: false, text: res.error || 'Gagal mengganti sandi.' });
    }
  }

  return (
    <div className="space-y-6">
      <div className="no-print rounded-xl bg-white dark:bg-stone-900 board-card p-5 sm:p-6 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2.5 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700"
            aria-label="Kembali"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-extrabold text-stone-900 dark:text-stone-100">
              Panel Guru &amp; Pengawas Ujian
            </h1>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Masuk sebagai <strong className="text-emerald-700 dark:text-emerald-400">{teacherUser?.name || TEACHER_ACCOUNT.NAME}</strong> ({teacherUser?.authMethod === 'account' ? 'Login Akun Guru' : 'Verifikasi Sandi'}) · Laporan &amp; Pusat Cetak A4
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onOpenPrintCenter}
            className="btn-block inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold"
          >
            <Printer className="w-4 h-4" />
            <span>Buka Pusat Cetak A4</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-red-50 dark:hover:bg-red-950/40 text-stone-700 dark:text-stone-200 text-xs sm:text-sm font-semibold"
          >
            <LogOut className="w-4 h-4" />
            <span>Kunci Kembali</span>
          </button>
        </div>
      </div>

      {/* Security Policy Controls */}
      <div className="no-print grid md:grid-cols-2 gap-5">
        <div className="rounded-xl bg-white dark:bg-stone-900 board-card p-5 space-y-4">
          <div className="flex items-center gap-2 font-bold text-stone-900 dark:text-stone-100">
            <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            <span>Pengaturan Keamanan &amp; Lockdown Ujian</span>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Batas Pelanggaran Sebelum Kunci Otomatis
              </label>
              <select
                value={settings.strictMaxViolations}
                onChange={(e) => onUpdateSettings({ strictMaxViolations: Number(e.target.value) as 1 | 2 | 3 })}
                className="w-full h-11 rounded-lg border-2 border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950 px-3"
              >
                <option value={1}>1 Pelanggaran — Langsung Kunci Otomatis (Sangat Ketat)</option>
                <option value={2}>2 Pelanggaran — 1 Peringatan, ke-2 Kunci Otomatis</option>
                <option value={3}>3 Pelanggaran — 2 Peringatan, ke-3 Kunci Otomatis</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Durasi Waktu Ujian PG (menit)
              </label>
              <input
                type="number"
                min={5}
                max={90}
                value={settings.examTimerMinutes}
                onChange={(e) => onUpdateSettings({ examTimerMinutes: Math.max(5, Math.min(90, Number(e.target.value) || 30)) })}
                className="w-full h-11 rounded-lg border-2 border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950 px-3 font-math"
              />
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={settings.autoShuffleOnViolation}
                onChange={(e) => onUpdateSettings({ autoShuffleOnViolation: e.target.checked })}
                className="w-4 h-4 accent-emerald-700"
              />
              <span>Acak ulang soal &amp; pilihan otomatis jika terjadi pelanggaran</span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.aiProctorEnabled}
                onChange={(e) => onUpdateSettings({ aiProctorEnabled: e.target.checked })}
                className="w-4 h-4 accent-emerald-700"
              />
              <span>Aktifkan Deteksi Kecurangan Berbasis AI (Real-Time)</span>
            </label>
          </div>
        </div>

        {/* Change Teacher Password */}
        <div className="rounded-xl bg-white dark:bg-stone-900 board-card p-5 space-y-4">
          <div className="flex items-center gap-2 font-bold text-stone-900 dark:text-stone-100">
            <KeyRound className="w-5 h-5 text-amber-700 dark:text-amber-400" />
            <span>Ubah Kata Sandi Guru</span>
          </div>
          <form onSubmit={handleChangePass} className="space-y-3 text-sm">
            <input
              type="password"
              value={curPass}
              onChange={(e) => setCurPass(e.target.value)}
              placeholder="Sandi guru saat ini"
              autoComplete="off"
              className="w-full h-11 rounded-lg border-2 border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950 px-3"
            />
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="Sandi guru baru (min. 6 karakter)"
              autoComplete="off"
              className="w-full h-11 rounded-lg border-2 border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950 px-3"
            />
            {passMsg && (
              <p className={`text-xs font-medium ${passMsg.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                {passMsg.text}
              </p>
            )}
            <button
              type="submit"
              disabled={!curPass || newPass.length < 6}
              className="btn-block px-4 py-2.5 min-h-[42px] rounded-lg bg-stone-800 hover:bg-stone-700 disabled:opacity-45 text-white text-xs font-bold"
            >
              Simpan Sandi Baru
            </button>
          </form>
        </div>
      </div>

      {/* Exam Reports Table */}
      <div className="rounded-xl bg-white dark:bg-stone-900 board-card p-5 sm:p-6 space-y-4 print-sheet-wrapper">
        <div className="no-print flex items-center justify-between gap-3 flex-wrap">
          <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">
            Laporan Hasil &amp; Integritas Ujian ({reports.length} sesi)
          </h2>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              disabled={reports.length === 0}
              onClick={exportCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor CSV</span>
            </button>
            <button
              type="button"
              disabled={reports.length === 0}
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs font-bold disabled:opacity-40"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Laporan A4</span>
            </button>
            {reports.length > 0 && (
              confirmClear ? (
                <button
                  type="button"
                  onClick={() => {
                    onClearReports();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-bold"
                >
                  Konfirmasi Hapus Semua
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Riwayat</span>
                </button>
              )
            )}
          </div>
        </div>

        <div className="print-document overflow-x-auto">
          <div className="hidden print-only mb-3">
            <h1>LAPORAN HASIL &amp; KEAMANAN UJIAN — {NAMA_LEMBAGA}</h1>
            <p>{NAMA_APLIKASI} · SD/MI Kelas 5 Semester Genap</p>
          </div>

          {reports.length === 0 ? (
            <p className="text-sm text-stone-500 py-8 text-center font-sans">
              Belum ada sesi ujian yang tersimpan di perangkat ini.
            </p>
          ) : (
            <table className="w-full text-xs sm:text-sm font-sans border-collapse">
              <thead>
                <tr className="border-b-2 border-stone-300 dark:border-stone-700 text-left">
                  <th className="py-2 px-2">Siswa</th>
                  <th className="py-2 px-2">Mapel / Bab</th>
                  <th className="py-2 px-2 text-right">Nilai</th>
                  <th className="py-2 px-2 text-right">Pelanggaran</th>
                  <th className="py-2 px-2">Status AI</th>
                  <th className="py-2 px-2">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                {reports.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 px-2 font-semibold">
                      {r.studentName} <span className="text-stone-500 font-normal">({r.studentClass})</span>
                    </td>
                    <td className="py-2.5 px-2">
                      <div>{r.subjectName}</div>
                      <div className="text-xs text-stone-500">{r.chapterTitle}</div>
                    </td>
                    <td className="py-2.5 px-2 text-right font-math font-bold tabular-nums">
                      {r.score}
                    </td>
                    <td className={`py-2.5 px-2 text-right font-math font-bold tabular-nums ${r.violationCount > 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                      {r.violationCount} {r.stoppedByViolation ? '(Kunci)' : ''}
                    </td>
                    <td className="py-2.5 px-2 text-xs">
                      {r.aiAssessment ? `${r.aiAssessment.riskLevel} (${r.aiAssessment.riskScore})` : '-'}
                      {r.aiAssessment?.summary && (
                        <div className="text-[11px] text-stone-500 max-w-xs">{r.aiAssessment.summary}</div>
                      )}
                    </td>
                    <td className="py-2.5 px-2 text-xs text-stone-500 whitespace-nowrap">
                      {new Date(r.completedAt).toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Honest Technical Limitations & OS Lockdown Guide (BAGIAN 15.2) */}
      <div className="no-print rounded-xl bg-white dark:bg-stone-900 board-card p-5 sm:p-6 space-y-3 text-sm">
        <div className="flex items-center gap-2 font-bold text-stone-900 dark:text-stone-100">
          <Smartphone className="w-5 h-5 text-sky-700 dark:text-sky-400" />
          <span>Panduan Penguncian Perangkat Tingkat OS &amp; Keterbatasan Browser</span>
        </div>
        <p className="text-stone-600 dark:text-stone-300 leading-relaxed">
          Secara transparan: aplikasi berbasis web/browser dapat mengunci layar penuh, mendeteksi pindah tab/split-screen, memblokir salin-tempel/pintasan, serta mengunci sesi otomatis saat pelanggaran—namun <strong>browser tidak memiliki izin sistem operasi untuk memblokir tombol Home fisik, notifikasi sistem OS, atau HP kedua</strong>. Untuk penguncian perangkat penuh di kelas, aktifkan fitur bawaan berikut:
        </p>
        <div className="grid sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-lg border border-stone-200 dark:border-stone-700 p-3 bg-stone-50 dark:bg-stone-800/40">
            <div className="font-bold mb-1">HP / Tablet Android</div>
            <p className="text-stone-600 dark:text-stone-300">
              Aktifkan <strong>Jangan Ganggu (DND)</strong> lalu <strong>Pengaturan → Keamanan → Penyematan Aplikasi (Screen Pinning / App Pinning)</strong> sebelum siswa menekan Mulai Ujian.
            </p>
          </div>
          <div className="rounded-lg border border-stone-200 dark:border-stone-700 p-3 bg-stone-50 dark:bg-stone-800/40">
            <div className="font-bold mb-1">iPhone / iPad (iOS)</div>
            <p className="text-stone-600 dark:text-stone-300">
              Aktifkan <strong>Fokus / Jangan Ganggu</strong> lalu <strong>Pengaturan → Aksesibilitas → Akses Terpandu (Guided Access)</strong>, klik tombol samping 3× untuk mengunci.
            </p>
          </div>
          <div className="rounded-lg border border-stone-200 dark:border-stone-700 p-3 bg-stone-50 dark:bg-stone-800/40">
            <div className="font-bold mb-1">Laptop / Chromebook</div>
            <p className="text-stone-600 dark:text-stone-300">
              Gunakan <strong>Safe Exam Browser (SEB)</strong> atau <strong>Chrome Kiosk Mode</strong>, didampingi pengawasan langsung oleh Bapak/Ibu Guru.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
