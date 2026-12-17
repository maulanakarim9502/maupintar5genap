import React, { useEffect, useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { TEACHER_ACCOUNT } from '../config';
import {
  loginTeacherWithAccount,
  loginTeacherWithGoogleToken,
  TeacherAccountInfo,
  verifyTeacherPassword,
} from '../utils/auth';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (cfg: {
            client_id: string;
            callback: (res: { credential?: string }) => void;
          }) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
        };
      };
    };
  }
}

interface TeacherAuthModalProps {
  open: boolean;
  title?: string;
  description?: string;
  initialTab?: 'password' | 'account';
  onSuccess: (user?: TeacherAccountInfo) => void;
  onClose?: () => void;
  cancellable?: boolean;
}

const GOOGLE_CLIENT_ID =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GOOGLE_CLIENT_ID) || '';

export function TeacherAuthModal({
  open,
  title = 'Akses Guru & Pengawas',
  description = 'Area ini dilindungi khusus untuk Bapak/Ibu Guru atau Pengelola MauPintar.',
  initialTab = 'password',
  onSuccess,
  onClose,
  cancellable = true,
}: TeacherAuthModalProps) {
  const [activeTab, setActiveTab] = useState<'password' | 'account'>(initialTab);

  // Tab 1: Password State
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [passLoading, setPassLoading] = useState(false);
  const [passError, setPassError] = useState<string | null>(null);

  // Tab 2: Account Login State (Google email / registered master account)
  const [identifier, setIdentifier] = useState('');
  const [credential, setCredential] = useState('');
  const [showCred, setShowCred] = useState(false);
  const [accountLoading, setAccountLoading] = useState(false);
  const [accountError, setAccountError] = useState<string | null>(null);

  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      setPassError(null);
      setAccountError(null);
      setPassword('');
      setIdentifier('');
      setCredential('');
    }
  }, [open, initialTab]);

  // Optional real Sign In With Google button if VITE_GOOGLE_CLIENT_ID is configured
  useEffect(() => {
    if (!open || activeTab !== 'account' || !GOOGLE_CLIENT_ID) return;

    let cancelled = false;
    const renderBtn = () => {
      if (cancelled || !googleBtnRef.current || !window.google?.accounts?.id) return;
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (res) => {
          if (!res?.credential) return;
          setAccountLoading(true);
          setAccountError(null);
          const result = await loginTeacherWithGoogleToken(res.credential);
          setAccountLoading(false);
          if (result.ok) {
            onSuccess(result.user);
          } else {
            setAccountError(result.error || 'Akun Google tidak memiliki izin guru.');
          }
        },
      });
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 340,
        text: 'signin_with',
        locale: 'id',
      });
    };

    if (window.google?.accounts?.id) {
      renderBtn();
    } else {
      const existing = document.querySelector<HTMLScriptElement>('script[src="https://accounts.google.com/gsi/client"]');
      if (!existing) {
        const s = document.createElement('script');
        s.src = 'https://accounts.google.com/gsi/client';
        s.async = true;
        s.defer = true;
        s.onload = renderBtn;
        document.head.appendChild(s);
      } else {
        existing.addEventListener('load', renderBtn, { once: true });
      }
    }

    return () => {
      cancelled = true;
    };
  }, [open, activeTab, onSuccess]);

  if (!open) return null;

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!password.trim() || passLoading) return;
    setPassLoading(true);
    setPassError(null);
    const result = await verifyTeacherPassword(password);
    setPassLoading(false);
    if (result.ok) {
      setPassword('');
      setPassError(null);
      onSuccess(result.user);
    } else {
      setPassError(result.error || 'Kata sandi guru tidak cocok.');
      setPassword('');
    }
  }

  async function handleAccountSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!identifier.trim() || !credential.trim() || accountLoading) return;
    setAccountLoading(true);
    setAccountError(null);
    const result = await loginTeacherWithAccount(identifier, credential);
    setAccountLoading(false);
    if (result.ok) {
      setIdentifier('');
      setCredential('');
      setAccountError(null);
      onSuccess(result.user);
    } else {
      setAccountError(result.error || 'Login akun Google gagal.');
      setCredential('');
    }
  }

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-auth-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-stone-900 board-card p-6 relative overflow-hidden shadow-2xl">
        {cancellable && onClose && (
          <button
            type="button"
            onClick={() => {
              setPassword('');
              setCredential('');
              setPassError(null);
              setAccountError(null);
              onClose();
            }}
            className="absolute right-4 top-4 p-2 rounded-lg text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
            aria-label="Tutup dialog"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950/80 border-2 border-amber-700 flex items-center justify-center text-amber-800 dark:text-amber-300 shrink-0">
            {activeTab === 'account' ? <UserCheck className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
          </div>
          <div>
            <h2 id="teacher-auth-title" className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100 font-pixel">
              {title}
            </h2>
            <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" /> Verifikasi Aman
              </span>
              <span>•</span>
              <span>Khusus Guru &amp; Pengawas</span>
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 mb-4 leading-relaxed">
          {description}
        </p>

        {/* Tab Selection */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-stone-100 dark:bg-stone-800 rounded-xl mb-5">
          <button
            type="button"
            onClick={() => {
              setActiveTab('password');
              setPassError(null);
              setAccountError(null);
            }}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'password'
                ? 'bg-white dark:bg-stone-900 text-emerald-700 dark:text-emerald-400 shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>Sandi Guru</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('account');
              setPassError(null);
              setAccountError(null);
            }}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'account'
                ? 'bg-white dark:bg-stone-900 text-emerald-700 dark:text-emerald-400 shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Login Akun Google</span>
          </button>
        </div>

        {/* TAB 1: KATA SANDI GURU */}
        {activeTab === 'password' && (
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="teacher-pass-input"
                className="block text-sm font-semibold text-stone-800 dark:text-stone-200 mb-1.5"
              >
                Kata Sandi Guru
              </label>
              <div className="relative">
                <input
                  id="teacher-pass-input"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="off"
                  autoFocus
                  placeholder="Masukkan kata sandi guru..."
                  className="w-full h-12 rounded-lg border-2 border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950 px-3.5 pr-11 text-base text-stone-900 dark:text-stone-100 focus:outline-none focus:border-emerald-700"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200"
                  aria-label={showPass ? 'Sembunyikan sandi' : 'Lihat sandi'}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {passError && (
              <div className="flex items-start gap-2 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/50 p-3 text-sm text-red-800 dark:text-red-300">
                <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <span>{passError}</span>
                  <p className="text-xs text-red-700 dark:text-red-400">
                    Jika kata sandi terkendala, silakan klik tab <strong>Login Akun Google</strong> untuk masuk memakai akun Gmail guru terdaftar.
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('account');
                  setPassError(null);
                }}
                className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                Login dengan Akun Google →
              </button>
              <div className="flex items-center gap-2.5 ml-auto">
                {cancellable && onClose && (
                  <button
                    type="button"
                    onClick={() => {
                      setPassword('');
                      setPassError(null);
                      onClose();
                    }}
                    className="px-4 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold text-stone-700 dark:text-stone-300 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700"
                  >
                    Batal
                  </button>
                )}
                <button
                  type="submit"
                  disabled={passLoading || !password.trim()}
                  className="btn-block px-5 py-2.5 min-h-[44px] rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-bold whitespace-nowrap"
                >
                  {passLoading ? 'Memeriksa...' : 'Buka Akses'}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* TAB 2: LOGIN AKUN GOOGLE TERDAFTAR (PENGGANTI SANDI) */}
        {activeTab === 'account' && (
          <div className="space-y-3.5">
            <div className="p-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-950/60 text-xs text-stone-600 dark:text-stone-300">
              <p className="font-bold text-stone-800 dark:text-stone-100">
                Akun Google Pengelola: {TEACHER_ACCOUNT.NAME}
              </p>
              <p className="mt-0.5 text-stone-500 dark:text-stone-400">
                Masuk menggunakan akun Gmail terdaftar (<span className="font-mono">{TEACHER_ACCOUNT.MASKED_EMAIL}</span>) beserta PIN akses atau sandi guru.
              </p>
            </div>

            {GOOGLE_CLIENT_ID && (
              <div className="flex flex-col items-center gap-2 py-1">
                <div ref={googleBtnRef} />
                <span className="text-[11px] text-stone-400 uppercase tracking-wider font-semibold">
                  atau verifikasi email Google
                </span>
              </div>
            )}

            <form onSubmit={handleAccountSubmit} className="space-y-3.5">
              <div>
                <label
                  htmlFor="teacher-id-input"
                  className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1"
                >
                  Email Akun Google (Gmail) Terdaftar
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="teacher-id-input"
                    type="email"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    autoComplete="email"
                    autoFocus
                    placeholder="Masukkan email Gmail guru..."
                    className="w-full h-11 rounded-lg border-2 border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950 pl-9 pr-3 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:border-emerald-700"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="teacher-cred-input"
                  className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1"
                >
                  PIN Akses atau Kata Sandi Guru
                </label>
                <div className="relative">
                  <input
                    id="teacher-cred-input"
                    type={showCred ? 'text' : 'password'}
                    value={credential}
                    onChange={(e) => setCredential(e.target.value)}
                    autoComplete="off"
                    placeholder="Masukkan PIN atau sandi guru..."
                    className="w-full h-11 rounded-lg border-2 border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950 px-3 pr-10 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:border-emerald-700"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCred((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200"
                    aria-label={showCred ? 'Sembunyikan' : 'Lihat'}
                  >
                    {showCred ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {accountError && (
                <div className="flex items-start gap-2 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/50 p-2.5 text-xs text-red-800 dark:text-red-300">
                  <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{accountError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                {cancellable && onClose && (
                  <button
                    type="button"
                    onClick={() => {
                      setIdentifier('');
                      setCredential('');
                      setAccountError(null);
                      onClose();
                    }}
                    className="px-4 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold text-stone-700 dark:text-stone-300 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700"
                  >
                    Batal
                  </button>
                )}
                <button
                  type="submit"
                  disabled={accountLoading || !identifier.trim() || !credential.trim()}
                  className="btn-block px-5 py-2.5 min-h-[44px] rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-bold whitespace-nowrap"
                >
                  {accountLoading ? 'Memverifikasi...' : 'Masuk Akun Google'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
