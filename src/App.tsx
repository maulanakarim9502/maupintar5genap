import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Lock,
  LogIn,
  LogOut,
  Moon,
  Play,
  Printer,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Sun,
  Trophy,
  UserCheck,
  Volume2,
} from 'lucide-react';
import {
  CP_NOMOR,
  JENJANG,
  KONTEKS_LOKAL,
  KURIKULUM as KURIKULUM_LABEL,
  LOGO_URL,
  NAMA_APLIKASI,
  NAMA_LEMBAGA,
  NAMA_PEMANDU,
  SLOGAN_LEMBAGA,
  STORAGE_KEYS,
} from './config';
import { KURIKULUM, TOTAL_BAB, TOTAL_SUBBAB } from './data/kurikulum';
import { loadAllSubjectsData, loadSubBabData } from './data/loader';
import { SUARA_SCRIPTS, VoiceScriptLine } from './data/suara';
import {
  ActiveExamSession,
  AppSettings,
  CompletedExamReport,
  SubBabData,
} from './types';
import { playBlockClick, speakLine, stopSpeech, unlockAudioEngine } from './utils/audio';
import {
  checkTeacherSession,
  getSavedTeacherAccount,
  logoutTeacher,
  TeacherAccountInfo,
} from './utils/auth';
import { SubjectIcon } from './components/SubjectIcon';
import { VoiceGuideBar } from './components/VoiceGuideBar';
import { TeacherAuthModal } from './components/TeacherAuthModal';
import { ChapterView } from './components/ChapterView';
import { PrintCenter } from './components/PrintCenter';
import { TeacherDashboard } from './components/TeacherDashboard';

type Screen =
  | 'home'
  | 'subjects'
  | 'chapters'
  | 'chapter'
  | 'progress'
  | 'settings'
  | 'about'
  | 'print'
  | 'teacher';

const DEFAULT_SETTINGS: AppSettings = {
  darkMode: false,
  fontSize: 'normal',
  voiceEnabled: true,
  guideActive: true,
  voiceSpeed: 'normal',
  sfxEnabled: true,
  strictMaxViolations: 1, // Sangat ketat: 1 pelanggaran langsung kunci otomatis + acak ulang soal
  examTimerMinutes: 30,
  autoShuffleOnViolation: true,
  aiProctorEnabled: true,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [started, setStarted] = useState(false);
  const [screen, setScreen] = useState<Screen>('home');
  const [selectedMapelId, setSelectedMapelId] = useState<string>('pai');
  const [selectedSubBabId, setSelectedSubBabId] = useState<string>('pai-b6-s1');
  const [currentSubBab, setCurrentSubBab] = useState<SubBabData | null>(null);
  const [loadingSubBab, setLoadingSubBab] = useState(false);

  const [settings, setSettings] = useState<AppSettings>(() =>
    readStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS),
  );
  const [activeSession, setActiveSession] = useState<ActiveExamSession | null>(() =>
    readStorage<ActiveExamSession | null>(STORAGE_KEYS.ACTIVE_EXAM, null),
  );
  const [reports, setReports] = useState<CompletedExamReport[]>(() =>
    readStorage<CompletedExamReport[]>(STORAGE_KEYS.REPORTS, []),
  );
  const [shuffleSeeds, setShuffleSeeds] = useState<Record<string, number>>(() =>
    readStorage<Record<string, number>>(STORAGE_KEYS.SHUFFLE_SEEDS, {}),
  );
  const [readIds, setReadIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.PROGRESS, []),
  );
  const [studentProfile, setStudentProfile] = useState<{ name: string; cls: string }>(() =>
    readStorage(STORAGE_KEYS.STUDENT_PROFILE, { name: '', cls: '5A' }),
  );

  // Teacher Auth State (server-verified + Web Crypto resilient session)
  const [teacherAuthed, setTeacherAuthed] = useState(false);
  const [teacherUser, setTeacherUser] = useState<TeacherAccountInfo | null>(() => getSavedTeacherAccount());
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'password' | 'account'>('password');
  const pendingAuthCallbackRef = useRef<(() => void) | null>(null);

  // Print center target
  const [printTarget, setPrintTarget] = useState<{ mapelId?: string; subBabId?: string }>({});

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [allDataIndex, setAllDataIndex] = useState<SubBabData[] | null>(null);

  // Voice Guide queue state (fitur tempel: langsung siap sejak masuk web!)
  const [voiceQueue, setVoiceQueue] = useState<VoiceScriptLine[]>(SUARA_SCRIPTS.sambutan);
  const [voiceIdx, setVoiceIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const autoDubStartedRef = useRef(false);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  // Persist exam session (refresh-proof lockdown!)
  useEffect(() => {
    if (activeSession) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_EXAM, JSON.stringify(activeSession));
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_EXAM);
    }
  }, [activeSession]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SHUFFLE_SEEDS, JSON.stringify(shuffleSeeds));
  }, [shuffleSeeds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(readIds));
  }, [readIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STUDENT_PROFILE, JSON.stringify(studentProfile));
  }, [studentProfile]);

  // Check saved teacher token once
  useEffect(() => {
    checkTeacherSession().then((ok) => {
      setTeacherAuthed(ok);
      if (ok) {
        setTeacherUser(getSavedTeacherAccount());
      } else {
        setTeacherUser(null);
      }
    });
  }, []);

  // Force student right back into unfinished/locked exam after refresh!
  useEffect(() => {
    if (activeSession) {
      setStarted(true);
      setSelectedMapelId(activeSession.subjectId);
      setSelectedSubBabId(activeSession.subBabId);
      setScreen('chapter');
    }
  }, [activeSession]);

  // Load sub-bab lazily when viewing chapter
  useEffect(() => {
    if (screen !== 'chapter') return;
    let active = true;
    setLoadingSubBab(true);
    loadSubBabData(selectedMapelId, selectedSubBabId).then((data) => {
      if (!active) return;
      setCurrentSubBab(data);
      setLoadingSubBab(false);
    });
    return () => {
      active = false;
    };
  }, [screen, selectedMapelId, selectedSubBabId]);

  // Stop voice on print
  useEffect(() => {
    const onBeforePrint = () => {
      stopSpeech();
      setIsSpeaking(false);
    };
    window.addEventListener('beforeprint', onBeforePrint);
    return () => window.removeEventListener('beforeprint', onBeforePrint);
  }, []);

  // Play queued voice lines sequentially
  const playQueueAt = useCallback(
    (queue: VoiceScriptLine[], idx: number) => {
      if (!queue[idx]) {
        setIsSpeaking(false);
        return;
      }
      setVoiceIdx(idx);
      if (!settings.voiceEnabled || !settings.guideActive) {
        setIsSpeaking(false);
        return;
      }
      setIsSpeaking(true);
      speakLine(queue[idx].teks, {
        speed: settings.voiceSpeed,
        emosi: queue[idx].emosi,
        onStart: () => {
          autoDubStartedRef.current = true;
          setIsSpeaking(true);
        },
        onEnd: () => {
          if (idx + 1 < queue.length) {
            playQueueAt(queue, idx + 1);
          } else {
            setIsSpeaking(false);
          }
        },
        onError: () => setIsSpeaking(false),
      });
    },
    [settings.voiceEnabled, settings.guideActive, settings.voiceSpeed],
  );

  const enqueueScript = useCallback(
    (key: keyof typeof SUARA_SCRIPTS) => {
      if (!settings.guideActive) return;
      const lines = SUARA_SCRIPTS[key];
      if (!lines) return;
      setVoiceQueue(lines);
      playQueueAt(lines, 0);
    },
    [settings.guideActive, playQueueAt],
  );

  // Auto-play sticky dubbing immediately when entering the web (plus instant unlock on first tap)
  useEffect(() => {
    if (activeSession || !settings.guideActive || !settings.voiceEnabled) return;
    if (!autoDubStartedRef.current) {
      playQueueAt(SUARA_SCRIPTS.sambutan, 0);
    }
    const handleFirstGesture = () => {
      unlockAudioEngine();
      if (!autoDubStartedRef.current && settings.guideActive && settings.voiceEnabled) {
        autoDubStartedRef.current = true;
        playQueueAt(SUARA_SCRIPTS.sambutan, 0);
      }
    };
    window.addEventListener('pointerdown', handleFirstGesture, { once: true, capture: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true, capture: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture, { capture: true });
      window.removeEventListener('keydown', handleFirstGesture, { capture: true });
    };
  }, [activeSession, settings.guideActive, settings.voiceEnabled, playQueueAt]);

  // Speak chapter intro immediately when entering chapter view
  useEffect(() => {
    if (screen === 'chapter' && currentSubBab && !activeSession && settings.guideActive && settings.voiceEnabled) {
      const introLines: VoiceScriptLine[] = [
        { id: `intro-${currentSubBab.id}`, emosi: 'ceria', teks: currentSubBab.suaraPengantar },
        ...SUARA_SCRIPTS.halamanMateri,
      ];
      setVoiceQueue(introLines);
      playQueueAt(introLines, 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, currentSubBab?.id]);

  const speakCustomLines = useCallback(
    (texts: string[]) => {
      const lines: VoiceScriptLine[] = texts.map((teks, i) => ({
        id: `custom-${i}`,
        emosi: 'tenang',
        teks,
      }));
      setVoiceQueue(lines);
      setVoiceIdx(0);
      if (settings.voiceEnabled) {
        setIsSpeaking(true);
        const run = (i: number) => {
          if (!lines[i]) {
            setIsSpeaking(false);
            return;
          }
          setVoiceIdx(i);
          speakLine(lines[i].teks, {
            speed: settings.voiceSpeed,
            emosi: 'tenang',
            onEnd: () => run(i + 1),
            onError: () => setIsSpeaking(false),
          });
        };
        run(0);
      }
    },
    [settings.voiceEnabled, settings.voiceSpeed],
  );

  function updateSettings(patch: Partial<AppSettings>) {
    setSettings((prev) => ({ ...prev, ...patch }));
  }

  function requestTeacherAuth(callback: () => void, tab: 'password' | 'account' = 'password') {
    if (teacherAuthed) {
      callback();
      return;
    }
    setAuthInitialTab(tab);
    pendingAuthCallbackRef.current = callback;
    setAuthModalOpen(true);
  }

  function openProtectedPrint(mapelId?: string, subBabId?: string) {
    requestTeacherAuth(() => {
      setPrintTarget({ mapelId, subBabId });
      setScreen('print');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 'password');
  }

  function openProtectedTeacher(tab: 'password' | 'account' = 'password') {
    requestTeacherAuth(() => {
      setScreen('teacher');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, tab);
  }

  async function handleTeacherLogout() {
    await logoutTeacher();
    setTeacherAuthed(false);
    setTeacherUser(null);
    if (screen === 'teacher' || screen === 'print') {
      setScreen('home');
    }
  }

  function bumpShuffleSeed(subBabId: string): number {
    let nextVal = 1;
    setShuffleSeeds((prev) => {
      nextVal = (prev[subBabId] ?? 0) + 1;
      return { ...prev, [subBabId]: nextVal };
    });
    return nextVal;
  }

  function handleMarkRead(subBabId: string) {
    setReadIds((prev) => (prev.includes(subBabId) ? prev : [...prev, subBabId]));
  }

  function navigate(target: Screen) {
    if (activeSession) return; // Locked inside exam!
    playBlockClick(settings.sfxEnabled);
    setScreen(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (target === 'subjects') enqueueScript('pilihMapel');
    if (target === 'chapters') enqueueScript('pilihBab');
  }

  // Lazy load full search index only when user types in search
  useEffect(() => {
    if (searchQuery.trim().length >= 2 && !allDataIndex) {
      loadAllSubjectsData().then(setAllDataIndex);
    }
  }, [searchQuery, allDataIndex]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2 || !allDataIndex) return [];
    return allDataIndex
      .filter(
        (d) =>
          d.babJudul.toLowerCase().includes(q) ||
          d.subBabJudul.toLowerCase().includes(q) ||
          d.mapelNama.toLowerCase().includes(q) ||
          d.pengertian.toLowerCase().includes(q) ||
          d.kosakata.some((k) => k.istilah.toLowerCase().includes(q) || k.arti.toLowerCase().includes(q)),
      )
      .slice(0, 8);
  }, [searchQuery, allDataIndex]);

  // Best score & stars per subBab
  const bestBySubBab = useMemo(() => {
    const map = new Map<string, { score: number; stars: number }>();
    reports.forEach((r) => {
      const cur = map.get(r.subBabId);
      if (!cur || r.score > cur.score) {
        map.set(r.subBabId, { score: r.score, stars: r.stars });
      }
    });
    return map;
  }, [reports]);

  const totalStars = Array.from(bestBySubBab.values()).reduce((a, b) => a + b.stars, 0);
  const maxStars = TOTAL_BAB * 3;
  const currentSubject = KURIKULUM.find((s) => s.id === selectedMapelId) ?? KURIKULUM[0];

  // ── SPLASH WELCOME SCREEN (Unlocks browser audio on first tap) ───────────
  if (!started && !activeSession) {
    return (
      <div className="min-h-screen sandbox-sky flex flex-col justify-between">
        <div className="flex-1 flex items-center justify-center p-5">
          <div className="max-w-lg w-full rounded-2xl bg-white/95 dark:bg-stone-900/95 board-card p-7 sm:p-10 text-center space-y-5">
            <img
              src={LOGO_URL}
              alt={NAMA_LEMBAGA}
              className="w-32 h-32 sm:w-36 sm:h-36 mx-auto object-contain drop-shadow-sm"
            />
            <div className="space-y-2">
              <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                {NAMA_LEMBAGA} · {KONTEKS_LOKAL}
              </p>
              <h1 className="font-pixel text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 leading-tight text-balance">
                {NAMA_APLIKASI}
              </h1>
              <p className="text-sm text-stone-600 dark:text-stone-300">
                {JENJANG} · {KURIKULUM_LABEL}
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {KURIKULUM.length} Mata Pelajaran · {TOTAL_BAB} Bab Lengkap · {TOTAL_SUBBAB * 20} Soal PG Aman · {TOTAL_SUBBAB * 10} Soal Uraian
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                unlockAudioEngine();
                playBlockClick(settings.sfxEnabled);
                setStarted(true);
                autoDubStartedRef.current = true;
                enqueueScript('sambutan');
              }}
              className="btn-block w-full inline-flex items-center justify-center gap-2.5 py-4 px-6 min-h-[54px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-base sm:text-lg"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Ketuk untuk Mulai Petualangan!</span>
            </button>

            <div className="pt-1 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  unlockAudioEngine();
                  setStarted(true);
                  openProtectedTeacher('account');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-stone-700 dark:text-stone-300 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 border border-stone-300 dark:border-stone-700"
              >
                <LogIn className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>Login Guru / Pengawas</span>
              </button>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                Pemandu suara <strong>{NAMA_PEMANDU}</strong> siap menuntun anak secara instan tanpa menunggu loading. {SLOGAN_LEMBAGA}.
              </p>
            </div>
          </div>
        </div>
        <div className="grass-strip" aria-hidden="true" />
        <VoiceGuideBar
          visible={settings.guideActive}
          isSpeaking={isSpeaking}
          subtitle={voiceQueue[voiceIdx]?.teks ?? ''}
          voiceEnabled={settings.voiceEnabled}
          voiceSpeed={settings.voiceSpeed}
          onTogglePlay={() => {
            unlockAudioEngine();
            if (isSpeaking) {
              stopSpeech();
              setIsSpeaking(false);
            } else {
              playQueueAt(voiceQueue, voiceIdx);
            }
          }}
          onReplay={() => {
            unlockAudioEngine();
            playQueueAt(voiceQueue, 0);
          }}
          onSkip={() => {
            unlockAudioEngine();
            stopSpeech();
            if (voiceIdx + 1 < voiceQueue.length) {
              playQueueAt(voiceQueue, voiceIdx + 1);
            } else {
              setIsSpeaking(false);
            }
          }}
          onToggleMute={() => {
            const next = !settings.voiceEnabled;
            if (!next) {
              stopSpeech();
              setIsSpeaking(false);
            }
            updateSettings({ voiceEnabled: next });
          }}
          onToggleSpeed={() =>
            updateSettings({ voiceSpeed: settings.voiceSpeed === 'slow' ? 'normal' : 'slow' })
          }
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen sandbox-sky flex flex-col">
      {/* Strict 3-Zone Top Bar */}
      <header className="no-print sticky top-0 z-30 bg-white/95 dark:bg-stone-900/95 backdrop-blur-xs border-b-2 border-stone-300 dark:border-stone-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="font-pixel text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100 whitespace-nowrap shrink-0 text-left"
          >
            {NAMA_APLIKASI}
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-stone-600 dark:text-stone-300">
            <button
              type="button"
              onClick={() => navigate('home')}
              className={`hover:text-stone-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${screen === 'home' ? 'text-emerald-700 dark:text-emerald-400 underline underline-offset-4' : ''}`}
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => navigate('subjects')}
              className={`hover:text-stone-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${['subjects', 'chapters', 'chapter'].includes(screen) ? 'text-emerald-700 dark:text-emerald-400 underline underline-offset-4' : ''}`}
            >
              Mata Pelajaran
            </button>
            <button
              type="button"
              onClick={() => navigate('progress')}
              className={`hover:text-stone-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${screen === 'progress' ? 'text-emerald-700 dark:text-emerald-400 underline underline-offset-4' : ''}`}
            >
              Dunia Saya
            </button>
            <button
              type="button"
              onClick={() => navigate('settings')}
              className={`hover:text-stone-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${screen === 'settings' ? 'text-emerald-700 dark:text-emerald-400 underline underline-offset-4' : ''}`}
            >
              Pengaturan
            </button>
            <button
              type="button"
              onClick={() => navigate('about')}
              className={`hover:text-stone-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${screen === 'about' ? 'text-emerald-700 dark:text-emerald-400 underline underline-offset-4' : ''}`}
            >
              Tentang
            </button>
          </nav>

          <div className="shrink-0 flex items-center gap-2">
            {!teacherAuthed ? (
              <>
                <button
                  type="button"
                  onClick={() => openProtectedTeacher('account')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border-2 border-emerald-700 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-xs font-bold whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Login</span>
                </button>
                <button
                  type="button"
                  onClick={() => openProtectedTeacher('password')}
                  className="btn-block inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-stone-800 hover:bg-stone-700 text-white text-xs font-bold whitespace-nowrap shrink-0"
                >
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Guru &amp; Cetak</span>
                  <span className="sm:hidden">Guru</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openProtectedTeacher('password')}
                  className="btn-block inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold whitespace-nowrap shrink-0"
                >
                  <UserCheck className="w-3.5 h-3.5 text-amber-300" />
                  <span>{teacherUser?.name ? `Panel: ${teacherUser.name.split(' ')[0]}` : 'Panel Guru'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleTeacherLogout}
                  title="Keluar & Kunci Kembali Akses Guru"
                  className="inline-flex items-center gap-1 px-2.5 py-2 min-h-[40px] rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-red-50 dark:hover:bg-red-950/40 text-stone-700 dark:text-stone-200 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Keluar</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-28">
        {/* HOME SCREEN */}
        {screen === 'home' && (
          <div className="space-y-8">
            <section className="rounded-2xl bg-white dark:bg-stone-900 board-card p-6 sm:p-10 grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <p className="text-xs sm:text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                  {JENJANG} · {KURIKULUM_LABEL} · Porong, Sidoarjo
                </p>
                <h1 className="font-pixel text-2xl sm:text-4xl text-stone-900 dark:text-stone-100 leading-snug text-balance">
                  Belajar, Hafalkan, Tulis Ulang, &amp; Ujian Jujur!
                </h1>
                <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 max-w-xl leading-relaxed">
                  Seluruh <strong>{KURIKULUM.length} mata pelajaran</strong> dan <strong>{TOTAL_BAB} bab semester genap</strong> (termasuk BTQ, Bahasa Jawa, &amp; Seni) siap dipelajari bersama pemandu suara <strong>{NAMA_PEMANDU}</strong>. Dilengkapi kotak <em>Hafalkan</em>, 10 soal uraian per bab, serta 20 soal pilihan ganda dengan <strong>Mode Lockdown &amp; Pengawas AI</strong>.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate('subjects')}
                    className="btn-block inline-flex items-center gap-2 px-6 py-3.5 min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm sm:text-base font-bold"
                  >
                    <BookOpen className="w-5 h-5" />
                    <span>Mulai Belajar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playBlockClick(settings.sfxEnabled);
                      enqueueScript('caraBelajar');
                    }}
                    className="btn-block inline-flex items-center gap-2 px-5 py-3.5 min-h-[48px] rounded-xl bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/50 text-stone-900 dark:text-amber-200 text-sm font-bold"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Dengarkan Cara Belajar</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col items-center justify-center bg-emerald-50/70 dark:bg-stone-800/60 rounded-xl border border-stone-200 dark:border-stone-700 p-6 text-center space-y-3">
                <img
                  src={LOGO_URL}
                  alt={NAMA_LEMBAGA}
                  className="w-36 h-36 sm:w-44 sm:h-44 object-contain"
                />
                <div className="text-sm font-extrabold text-stone-900 dark:text-stone-100">{NAMA_LEMBAGA}</div>
                <div className="text-xs text-stone-600 dark:text-stone-400">{SLOGAN_LEMBAGA}</div>
              </div>
            </section>

            {/* Quick Game Block Menu Grid */}
            <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                type="button"
                onClick={() => navigate('subjects')}
                className="btn-block text-left rounded-xl bg-white dark:bg-stone-900 p-5 space-y-1.5"
              >
                <div className="text-emerald-700 dark:text-emerald-400 font-bold text-xs">{KURIKULUM.length} Dunia Mapel</div>
                <div className="font-bold text-base text-stone-900 dark:text-stone-100">Pilih Mata Pelajaran</div>
                <div className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                  {TOTAL_BAB} bab · {(TOTAL_SUBBAB * 30).toLocaleString('id-ID')} soal siap pakai
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate('progress')}
                className="btn-block text-left rounded-xl bg-white dark:bg-stone-900 p-5 space-y-1.5"
              >
                <div className="text-amber-700 dark:text-amber-400 font-bold text-xs flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5" /> Progres XP
                </div>
                <div className="font-bold text-base text-stone-900 dark:text-stone-100">Dunia Saya</div>
                <div className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                  {totalStars}/{maxStars} bintang · {readIds.length}/{TOTAL_BAB} bab dibaca
                </div>
              </button>

              <button
                type="button"
                onClick={() => openProtectedPrint()}
                className="btn-block text-left rounded-xl bg-white dark:bg-stone-900 p-5 space-y-1.5"
              >
                <div className="text-stone-700 dark:text-stone-300 font-bold text-xs flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-amber-600" /> Khusus Sandi Guru
                </div>
                <div className="font-bold text-base text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                  <Printer className="w-4 h-4" /> Pusat Cetak A4
                </div>
                <div className="text-xs text-stone-500 dark:text-stone-400">Materi, PG, Uraian, Paket Hafalan</div>
              </button>

              <button
                type="button"
                onClick={() => navigate('settings')}
                className="btn-block text-left rounded-xl bg-white dark:bg-stone-900 p-5 space-y-1.5"
              >
                <div className="text-sky-700 dark:text-sky-400 font-bold text-xs flex items-center gap-1">
                  <Settings className="w-3.5 h-3.5" /> Preferensi
                </div>
                <div className="font-bold text-base text-stone-900 dark:text-stone-100">Pengaturan</div>
                <div className="text-xs text-stone-500 dark:text-stone-400">Mode gelap, huruf, suara {NAMA_PEMANDU}</div>
              </button>
            </section>

            {/* Quick Search */}
            <section className="rounded-xl bg-white dark:bg-stone-900 board-card p-5 space-y-3">
              <label htmlFor="global-search" className="block text-sm font-bold text-stone-900 dark:text-stone-100">
                Cari Materi atau Kosakata Kelas 5
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="global-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ketik misal: Candi Pari, alveolus, pantun, trapesium, superlative, aksara..."
                  className="w-full h-11 rounded-lg border-2 border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950 pl-10 pr-4 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:border-emerald-700"
                />
              </div>
              {searchQuery.trim().length >= 2 && (
                <div className="divide-y divide-stone-200 dark:divide-stone-800 pt-1">
                  {searchResults.length === 0 ? (
                    <p className="text-xs text-stone-500 py-2">Tidak ditemukan materi yang cocok.</p>
                  ) : (
                    searchResults.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSelectedMapelId(item.mapelId);
                          setSelectedSubBabId(item.id);
                          setScreen('chapter');
                          setSearchQuery('');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="w-full text-left py-2.5 hover:bg-stone-50 dark:hover:bg-stone-800/50 px-2 rounded transition-colors"
                      >
                        <div className="text-sm font-bold text-stone-900 dark:text-stone-100">
                          {item.mapelNama} · Bab {item.babNo}: {item.babJudul}
                        </div>
                        <div className="text-xs text-stone-500 dark:text-stone-400 line-clamp-1">
                          {item.pengertian}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </section>
          </div>
        )}

        {/* SUBJECTS GRID ("PILIH DUNIA") */}
        {screen === 'subjects' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h1 className="font-pixel text-xl sm:text-2xl text-stone-900 dark:text-stone-100">
                  Pilih Dunia Mata Pelajaran
                </h1>
                <p className="text-sm text-stone-600 dark:text-stone-300 mt-1">
                  {KURIKULUM.length} mata pelajaran lengkap · Semester Genap Kelas 5 (Kurikulum Merdeka &amp; Mulok Sidoarjo)
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-700 dark:text-stone-300 hover:underline"
              >
                <ArrowLeft className="w-4 h-4" /> Kembali
              </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {KURIKULUM.map((subj) => {
                const subIds = subj.bab.flatMap((b) => b.subBabs.map((sb) => sb.id));
                const doneCount = subIds.filter((id) => readIds.includes(id) || bestBySubBab.has(id)).length;
                const pct = Math.round((doneCount / Math.max(1, subIds.length)) * 100);
                const earnedStars = subIds.reduce((acc, id) => acc + (bestBySubBab.get(id)?.stars ?? 0), 0);

                return (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => {
                      playBlockClick(settings.sfxEnabled);
                      setSelectedMapelId(subj.id);
                      setScreen('chapters');
                      enqueueScript('pilihBab');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="btn-block text-left rounded-xl bg-white dark:bg-stone-900 p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className={`w-12 h-12 rounded-xl border-2 border-stone-800/20 flex items-center justify-center ${subj.warnaBg} ${subj.warnaTeks} shrink-0`}>
                          <SubjectIcon id={subj.id} className="w-6 h-6" />
                        </div>
                        <span className="font-math text-xs font-bold text-stone-500 dark:text-stone-400 tabular-nums">
                          ★ {earnedStars}/{subIds.length * 3}
                        </span>
                      </div>
                      <div>
                        <div className="text-xs text-stone-500 dark:text-stone-400">
                          {subj.bab.length} Bab · {subj.bab.length * 20} PG · {subj.bab.length * 10} Uraian
                          {subj.opsional ? ' · Opsional' : ''}
                          {subj.agama ? ` · ${subj.agama}` : ''}
                        </div>
                        <h2 className="text-base font-extrabold text-stone-900 dark:text-stone-100 mt-0.5 leading-snug">
                          {subj.nama}
                        </h2>
                        <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 line-clamp-2">
                          {subj.deskripsi}
                        </p>
                      </div>
                    </div>

                    {/* Pixel XP Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-stone-600 dark:text-stone-400 tabular-nums">
                        <span>Progres XP</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-2.5 w-full rounded bg-stone-200 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 overflow-hidden">
                        <div
                          className="h-full transition-all duration-300"
                          style={{ width: `${pct}%`, backgroundColor: subj.warna }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* CHAPTERS LIST ("PILIH BAB / LEVEL") */}
        {screen === 'chapters' && (
          <div className="space-y-6">
            <div className="rounded-xl bg-white dark:bg-stone-900 board-card p-5 sm:p-6 flex items-start justify-between gap-4 flex-wrap">
              <div className="flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => navigate('subjects')}
                  className="p-2.5 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 shrink-0"
                  aria-label="Kembali ke mata pelajaran"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {currentSubject.bab.length} Bab Semester Genap · {currentSubject.bukuAcuan}
                  </p>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-stone-100 mt-0.5">
                    {currentSubject.nama}
                  </h1>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openProtectedPrint(currentSubject.id)}
                className="btn-block inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-xs font-bold"
              >
                {!teacherAuthed && <Lock className="w-3.5 h-3.5 text-amber-600" />}
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Mapel Ini (Guru)</span>
              </button>
            </div>

            <div className="space-y-3">
              {currentSubject.bab.map((bab) => {
                const sb = bab.subBabs[0];
                const best = bestBySubBab.get(sb.id);
                const isRead = readIds.includes(sb.id);
                return (
                  <button
                    key={bab.id}
                    type="button"
                    onClick={() => {
                      playBlockClick(settings.sfxEnabled);
                      setSelectedSubBabId(sb.id);
                      setScreen('chapter');
                      enqueueScript('halamanMateri');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="btn-block w-full text-left rounded-xl bg-white dark:bg-stone-900 p-5 flex items-center justify-between gap-4 flex-wrap"
                  >
                    <div className="flex items-start gap-4 min-w-0 flex-1">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center font-pixel text-base font-bold text-white shrink-0 border-2 border-black/20"
                        style={{ backgroundColor: currentSubject.warna }}
                      >
                        {bab.babNo}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs text-stone-500 dark:text-stone-400">
                          Bab {bab.babNo} · {bab.halamanBuku} · 20 PG · 10 Uraian
                          {isRead ? ' · Sudah dibaca' : ''}
                          {!bab.verifikasi ? ' · Perlu cek halaman buku lokal' : ''}
                        </div>
                        <h2 className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-stone-100 mt-0.5">
                          {bab.judul}
                        </h2>
                        <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-0.5">
                          {bab.ringkas}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3].map((st) => (
                          <Star
                            key={st}
                            className={`w-5 h-5 ${best && st <= best.stars ? 'fill-amber-400 text-amber-600' : 'text-stone-300 dark:text-stone-700'}`}
                          />
                        ))}
                      </div>
                      {best && (
                        <span className="font-math text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {best.score}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* CHAPTER DETAIL */}
        {screen === 'chapter' && (
          loadingSubBab || !currentSubBab ? (
            <div className="rounded-xl bg-white dark:bg-stone-900 board-card p-12 text-center text-sm text-stone-500">
              Memuat materi &amp; soal bab...
            </div>
          ) : (
            <ChapterView
              subject={currentSubject}
              subBab={currentSubBab}
              settings={settings}
              teacherAuthenticated={teacherAuthed}
              activeSession={activeSession}
              studentName={studentProfile.name}
              studentClass={studentProfile.cls}
              shuffleSeed={shuffleSeeds[currentSubBab.id] ?? 0}
              onSaveProfile={(name, cls) => setStudentProfile({ name, cls })}
              onUpdateSession={setActiveSession}
              onBumpShuffleSeed={bumpShuffleSeed}
              onCompleteReport={(rep) => setReports((prev) => [rep, ...prev])}
              onRequestTeacherAuth={requestTeacherAuth}
              onOpenPrint={(mId, sbId) => openProtectedPrint(mId, sbId)}
              onSpeakCustom={speakCustomLines}
              onSpeakEvent={enqueueScript}
              onMarkRead={handleMarkRead}
              isRead={readIds.includes(currentSubBab.id)}
              onBack={() => navigate('chapters')}
            />
          )
        )}

        {/* PROGRESS ("DUNIA SAYA") */}
        {screen === 'progress' && (
          <div className="space-y-6">
            <div className="rounded-xl bg-white dark:bg-stone-900 board-card p-6 grid sm:grid-cols-3 gap-4">
              <div>
                <div className="text-xs text-stone-500 dark:text-stone-400">Total Bintang Diraih</div>
                <div className="font-math text-2xl font-extrabold text-amber-600 dark:text-amber-400 tabular-nums mt-1">
                  ★ {totalStars} / {maxStars}
                </div>
              </div>
              <div>
                <div className="text-xs text-stone-500 dark:text-stone-400">Bab Selesai Dibaca</div>
                <div className="font-math text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums mt-1">
                  {readIds.length} / {TOTAL_BAB}
                </div>
              </div>
              <div>
                <div className="text-xs text-stone-500 dark:text-stone-400">Ujian PG Diselesaikan</div>
                <div className="font-math text-2xl font-extrabold text-stone-900 dark:text-stone-100 tabular-nums mt-1">
                  {reports.length} sesi
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-white dark:bg-stone-900 board-card p-6 space-y-4">
              <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">Riwayat Ujian Terakhir</h2>
              {reports.length === 0 ? (
                <p className="text-sm text-stone-500">Belum ada riwayat ujian. Yuk mulai belajar dan kerjakan kuis pilihan ganda!</p>
              ) : (
                <div className="divide-y divide-stone-200 dark:divide-stone-800">
                  {reports.slice(0, 15).map((r) => (
                    <div key={r.id} className="py-3 flex items-center justify-between gap-3 flex-wrap text-sm">
                      <div>
                        <div className="font-bold text-stone-900 dark:text-stone-100">
                          {r.subjectName} — {r.chapterTitle}
                        </div>
                        <div className="text-xs text-stone-500 dark:text-stone-400">
                          {r.studentName} ({r.studentClass}) · {new Date(r.completedAt).toLocaleString('id-ID')} · Pelanggaran: {r.violationCount}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-math font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          Nilai {r.score}
                        </span>
                        <span className="text-amber-500 font-bold">{'★'.repeat(r.stars)}{'☆'.repeat(3 - r.stars)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* SETTINGS */}
        {screen === 'settings' && (
          <div className="max-w-2xl rounded-xl bg-white dark:bg-stone-900 board-card p-6 space-y-5">
            <h1 className="text-xl font-extrabold text-stone-900 dark:text-stone-100">Pengaturan Tampilan &amp; Suara</h1>

            <div className="flex items-center justify-between py-2 border-b border-stone-200 dark:border-stone-800">
              <div>
                <div className="font-bold text-sm">Tema Layar (Terang / Gelap)</div>
                <div className="text-xs text-stone-500">Tidak memengaruhi warna cetak A4 (selalu hitam-putih hemat tinta).</div>
              </div>
              <button
                type="button"
                onClick={() => updateSettings({ darkMode: !settings.darkMode })}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-lg bg-stone-100 dark:bg-stone-800 text-sm font-bold"
              >
                {settings.darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                <span>{settings.darkMode ? 'Gelap' : 'Terang'}</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-2 border-b border-stone-200 dark:border-stone-800 flex-wrap">
              <div>
                <div className="font-bold text-sm">Ukuran Huruf Bacaan</div>
                <div className="text-xs text-stone-500">Cetak A4 tetap mengunci Times New Roman 11 pt.</div>
              </div>
              <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-lg">
                {(['normal', 'large', 'xlarge'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => updateSettings({ fontSize: sz })}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold ${
                      settings.fontSize === sz
                        ? 'bg-emerald-600 text-white'
                        : 'text-stone-600 dark:text-stone-300'
                    }`}
                  >
                    {sz === 'normal' ? 'Sedang' : sz === 'large' ? 'Besar' : 'Sangat Besar'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <label className="flex items-center justify-between cursor-pointer">
                <span>Pemandu Suara {NAMA_PEMANDU} Aktif</span>
                <input
                  type="checkbox"
                  checked={settings.guideActive}
                  onChange={(e) => {
                    if (!e.target.checked) stopSpeech();
                    updateSettings({ guideActive: e.target.checked });
                  }}
                  className="w-5 h-5 accent-emerald-700"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>Suara Dubbing Menyala</span>
                <input
                  type="checkbox"
                  checked={settings.voiceEnabled}
                  onChange={(e) => {
                    if (!e.target.checked) stopSpeech();
                    updateSettings({ voiceEnabled: e.target.checked });
                  }}
                  className="w-5 h-5 accent-emerald-700"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>Efek Suara Klik Tombol Blok</span>
                <input
                  type="checkbox"
                  checked={settings.sfxEnabled}
                  onChange={(e) => updateSettings({ sfxEnabled: e.target.checked })}
                  className="w-5 h-5 accent-emerald-700"
                />
              </label>
            </div>
          </div>
        )}

        {/* ABOUT & SOURCES */}
        {screen === 'about' && (
          <div className="rounded-xl bg-white dark:bg-stone-900 board-card p-6 sm:p-8 space-y-5 text-sm leading-relaxed">
            <h1 className="text-xl font-extrabold text-stone-900 dark:text-stone-100">
              Tentang {NAMA_APLIKASI}, Sumber Kurikulum, &amp; Mode Ujian Aman
            </h1>
            <p className="text-stone-700 dark:text-stone-300">
              Dikembangkan untuk mendukung metode belajar <strong>Baca → Hafalkan → Tulis Ulang → Ujian Jujur</strong> bagi siswa {JENJANG} di {KONTEKS_LOKAL}. Seluruh tema blok pixel dibuat orisinal dengan CSS tanpa meniru atau menggunakan aset merek berhak cipta.
            </p>

            <div className="space-y-2">
              <h2 className="font-bold text-base text-stone-900 dark:text-stone-100">Acuan Kurikulum &amp; Buku Resmi</h2>
              <p className="text-xs text-stone-600 dark:text-stone-400">Standar CP: {CP_NOMOR}</p>
              <ul className="list-disc pl-5 space-y-1 text-stone-700 dark:text-stone-300 text-xs sm:text-sm">
                {KURIKULUM.map((s) => (
                  <li key={s.id}>
                    <strong>{s.nama}:</strong> {s.bukuAcuan}
                  </li>
                ))}
              </ul>
              <p className="text-xs text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 rounded-lg p-3 mt-2">
                <strong>Penyelarasan Modul SIBER &amp; CP Sidoarjo:</strong> Seluruh {TOTAL_BAB} Bab/Unit telah diselaraskan dengan buku resmi SIBI/Kemendikbudristek, Mulok Jawa Timur <em>Tantri Basa Kelas V</em> (Wulangan 5–8), Mulok BTQ Sidoarjo/Jawa Timur, serta Keputusan Kepala BSKAP No. 046/H/KR/2025 dengan susunan modul pendamping Sigap Belajar (SIBER).
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-base text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700" /> Transparansi Mode Ujian Aman &amp; AI
              </h2>
              <p className="text-stone-700 dark:text-stone-300">
                Ujian pilihan ganda berjalan dengan penguncian layar penuh, pencegahan salin-tempel/pintasan, penangkapan perpindahan tab/split-screen, sesi tahan-refresh, pengacakan ulang soal otomatis saat pelanggaran, serta analisis risiko perilaku berbasis AI di server. Browser web tidak memiliki izin sistem operasi untuk memblokir tombol Home fisik atau notifikasi OS; guru disarankan memadukannya dengan Android Screen Pinning / iOS Guided Access / Do Not Disturb.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-bold text-base text-stone-900 dark:text-stone-100">Tentang Ilustrasi, Artikel SIBER, &amp; Cetak Anti-Plagiasi</h2>
              <p className="text-stone-700 dark:text-stone-300">
                Setiap bab dilengkapi artikel pemahaman kontekstual, aktivitas mandiri &amp; kelompok gaya SIBER, serta ilustrasi edukatif dan tabel HTML terverifikasi demi ketepatan rumus Matematika dan Aksara Jawa. Dokumen A4 yang dicetak guru dilindungi watermark resmi dan cap hak cipta {NAMA_LEMBAGA}.
              </p>
            </div>

            <div className="pt-2 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Aman untuk anak · Tanpa iklan · Tanpa pelacak tersembunyi · Akses guru &amp; cetak dilindungi kata sandi.</span>
            </div>
          </div>
        )}

        {/* PASSWORD-LOCKED PRINT CENTER */}
        {screen === 'print' && teacherAuthed && (
          <PrintCenter
            initialMapelId={printTarget.mapelId}
            initialSubBabId={printTarget.subBabId}
            onLockPrint={handleTeacherLogout}
            onBack={() => navigate('home')}
          />
        )}

        {/* PASSWORD-LOCKED TEACHER DASHBOARD */}
        {screen === 'teacher' && teacherAuthed && (
          <TeacherDashboard
            reports={reports}
            settings={settings}
            teacherUser={teacherUser}
            onUpdateSettings={updateSettings}
            onClearReports={() => setReports([])}
            onOpenPrintCenter={() => {
              setPrintTarget({});
              setScreen('print');
            }}
            onLogout={handleTeacherLogout}
            onBack={() => navigate('home')}
          />
        )}
      </main>

      {/* Grass Footer Accent */}
      <footer className="no-print mt-auto">
        <div className="grass-strip" aria-hidden="true" />
        <div className="bg-[#5a3f2a] dark:bg-[#1a1410] text-stone-200 text-xs py-3 px-4 text-center">
          {NAMA_APLIKASI} · {NAMA_LEMBAGA} ({KONTEKS_LOKAL}) · {JENJANG}
        </div>
      </footer>

      {/* MauPintar Voice Guide Bar (hidden during active locked exam & print) */}
      <VoiceGuideBar
        visible={settings.guideActive && !activeSession && screen !== 'print'}
        isSpeaking={isSpeaking}
        subtitle={voiceQueue[voiceIdx]?.teks ?? ''}
        voiceEnabled={settings.voiceEnabled}
        voiceSpeed={settings.voiceSpeed}
        onTogglePlay={() => {
          if (isSpeaking) {
            stopSpeech();
            setIsSpeaking(false);
          } else {
            playQueueAt(voiceQueue, voiceIdx);
          }
        }}
        onReplay={() => playQueueAt(voiceQueue, 0)}
        onSkip={() => {
          stopSpeech();
          if (voiceIdx + 1 < voiceQueue.length) {
            playQueueAt(voiceQueue, voiceIdx + 1);
          } else {
            setIsSpeaking(false);
          }
        }}
        onToggleMute={() => {
          const next = !settings.voiceEnabled;
          if (!next) {
            stopSpeech();
            setIsSpeaking(false);
          }
          updateSettings({ voiceEnabled: next });
        }}
        onToggleSpeed={() =>
          updateSettings({ voiceSpeed: settings.voiceSpeed === 'slow' ? 'normal' : 'slow' })
        }
      />

      {/* Strict Teacher Auth & Backup Account Login Modal */}
      <TeacherAuthModal
        open={authModalOpen}
        initialTab={authInitialTab}
        title={authInitialTab === 'account' ? 'Login Akun Guru' : 'Verifikasi Guru & Pusat Cetak'}
        description="Masuk menggunakan kata sandi guru atau login akun guru terdaftar untuk mengakses Panel Guru, kunci jawaban, dan Pusat Cetak A4."
        onClose={() => {
          setAuthModalOpen(false);
          pendingAuthCallbackRef.current = null;
        }}
        onSuccess={(user) => {
          setTeacherAuthed(true);
          if (user) {
            setTeacherUser(user);
          } else {
            setTeacherUser(getSavedTeacherAccount());
          }
          setAuthModalOpen(false);
          const cb = pendingAuthCallbackRef.current;
          pendingAuthCallbackRef.current = null;
          cb?.();
        }}
      />
    </div>
  );
}
