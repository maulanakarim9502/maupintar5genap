import React, { useState } from 'react';
import { Lock, Eye, EyeOff, ShieldAlert, X } from 'lucide-react';
import { verifyTeacherPassword } from '../utils/auth';

interface TeacherAuthModalProps {
  open: boolean;
  title?: string;
  description?: string;
  onSuccess: () => void;
  onClose?: () => void;
  cancellable?: boolean;
}

export function TeacherAuthModal({
  open,
  title = 'Verifikasi Sandi Guru',
  description = 'Area ini dilindungi dan hanya dapat diakses oleh Bapak/Ibu Guru atau pengawas ujian.',
  onSuccess,
  onClose,
  cancellable = true,
}: TeacherAuthModalProps) {
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!password.trim() || loading) return;
    setLoading(true);
    setError(null);
    const result = await verifyTeacherPassword(password);
    setLoading(false);
    if (result.ok) {
      setPassword('');
      setError(null);
      onSuccess();
    } else {
      setError(result.error || 'Kata sandi tidak valid.');
      setPassword('');
    }
  }

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-auth-title"
    >
      <div className="w-full max-w-md rounded-xl bg-white dark:bg-stone-900 board-card p-6 relative">
        {cancellable && onClose && (
          <button
            type="button"
            onClick={() => {
              setPassword('');
              setError(null);
              onClose();
            }}
            className="absolute right-4 top-4 p-2 rounded-lg text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
            aria-label="Tutup dialog"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-lg bg-amber-100 dark:bg-amber-950/80 border-2 border-amber-700 flex items-center justify-center text-amber-800 dark:text-amber-300 shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 id="teacher-auth-title" className="text-lg font-bold text-stone-900 dark:text-stone-100">
              {title}
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Akses Terbatas • Khusus Guru & Pengawas
            </p>
          </div>
        </div>

        <p className="text-sm text-stone-600 dark:text-stone-300 mb-4 leading-relaxed">
          {description}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="teacher-pass-input" className="block text-sm font-semibold text-stone-800 dark:text-stone-200 mb-1.5">
              Kata Sandi Guru
            </label>
            <div className="relative">
              <input
                id="teacher-pass-input"
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="off"
                autoFocus
                placeholder="Masukkan kata sandi..."
                className="w-full h-12 rounded-lg border-2 border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950 px-3.5 pr-11 text-base text-stone-900 dark:text-stone-100 focus:outline-none focus:border-emerald-700"
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200"
                aria-label={show ? 'Sembunyikan sandi' : 'Lihat sandi'}
              >
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/50 p-3 text-sm text-red-800 dark:text-red-300">
              <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-1">
            {cancellable && onClose && (
              <button
                type="button"
                onClick={() => {
                  setPassword('');
                  setError(null);
                  onClose();
                }}
                className="px-4 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold text-stone-700 dark:text-stone-300 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700"
              >
                Batal
              </button>
            )}
            <button
              type="submit"
              disabled={loading || !password.trim()}
              className="btn-block px-5 py-2.5 min-h-[44px] rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-bold whitespace-nowrap"
            >
              {loading ? 'Memeriksa...' : 'Buka Akses'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
