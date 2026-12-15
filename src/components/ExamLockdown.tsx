import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BrainCircuit,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Heart,
  Lock,
  Maximize2,
  MonitorSmartphone,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Shuffle,
  Star,
  XCircle,
} from 'lucide-react';
import {
  ActiveExamSession,
  AIProctorAssessment,
  AppSettings,
  CompletedExamReport,
  OptionKey,
  StimulusImage,
  SubBabData,
  TableBlock,
  ViolationEvent,
} from '../types';
import { seededShuffle } from '../data/helpers';
import { playAlertBeep, playBlockClick, playSuccessChime } from '../utils/audio';
import { TeacherAuthModal } from './TeacherAuthModal';
import { QuestionStimulusBlock } from './QuestionStimulusBlock';

interface ExamLockdownProps {
  subBab: SubBabData;
  settings: AppSettings;
  activeSession: ActiveExamSession | null;
  defaultStudentName: string;
  defaultStudentClass: string;
  shuffleSeed: number;
  onSaveProfile: (name: string, cls: string) => void;
  onUpdateSession: (session: ActiveExamSession | null) => void;
  onBumpShuffleSeed: (subBabId: string) => number;
  onCompleteReport: (report: CompletedExamReport) => void;
  onExitToChapter: () => void;
  onSpeakEvent: (key: 'aturanUjian' | 'pelanggaran' | 'hasilTinggi' | 'hasilSedang' | 'hasilRendah') => void;
}

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

function formatTime(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

async function enterStrictFullscreen(): Promise<boolean> {
  const el = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };
  try {
    if (el.requestFullscreen) {
      await el.requestFullscreen();
    } else if (el.webkitRequestFullscreen) {
      await el.webkitRequestFullscreen();
    }
    // Optional Chromium Keyboard Lock API in fullscreen
    const nav = navigator as Navigator & {
      keyboard?: { lock?: (keys?: string[]) => Promise<void> };
    };
    if (nav.keyboard?.lock) {
      nav.keyboard.lock(['Escape', 'Tab']).catch(() => {});
    }
    return true;
  } catch {
    return false;
  }
}

function isCurrentlyFullscreen(): boolean {
  const doc = document as Document & { webkitFullscreenElement?: Element | null };
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

export function ExamLockdown({
  subBab,
  settings,
  activeSession,
  defaultStudentName,
  defaultStudentClass,
  shuffleSeed,
  onSaveProfile,
  onUpdateSession,
  onBumpShuffleSeed,
  onCompleteReport,
  onExitToChapter,
  onSpeakEvent,
}: ExamLockdownProps) {
  const [studentName, setStudentName] = useState(defaultStudentName);
  const [studentClass, setStudentClass] = useState(defaultStudentClass || '5A');
  const [agreedRules, setAgreedRules] = useState(false);
  const [enableCameraConsent, setEnableCameraConsent] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [warningOverlay, setWarningOverlay] = useState<string | null>(null);
  const [confirmFinishOpen, setConfirmFinishOpen] = useState(false);
  const [unlockModalOpen, setUnlockModalOpen] = useState(false);
  const [teacherActionOpen, setTeacherActionOpen] = useState(false);
  const [lastAiError, setLastAiError] = useState<string | null>(null);
  const [aiChecking, setAiChecking] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<{
    report: CompletedExamReport;
    answers: Record<string, OptionKey>;
    questionOrder: string[];
  } | null>(null);

  const sessionRef = useRef<ActiveExamSession | null>(activeSession);
  sessionRef.current = activeSession;
  const lastViolationAtRef = useRef<number>(0);
  const baselineSizeRef = useRef<{ w: number; h: number }>({ w: window.innerWidth, h: window.innerHeight });
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const startedFullscreenGraceRef = useRef<number>(0);

  // Strip answer keys from active memory view during exam (only look up on finish)
  const sanitizedQuestions = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        soal: string;
        stimulusTeks?: string;
        stimulusTabel?: TableBlock;
        stimulusGambar?: StimulusImage;
        pilihan: Record<OptionKey, string>;
        level: string;
        indikator: string;
      }
    >();
    subBab.pilgan.forEach((q) => {
      map.set(q.id, {
        id: q.id,
        soal: q.soal,
        stimulusTeks: q.stimulusTeks,
        stimulusTabel: q.stimulusTabel,
        stimulusGambar: q.stimulusGambar,
        pilihan: q.pilihan,
        level: q.level,
        indikator: q.indikator,
      });
    });
    return map;
  }, [subBab.pilgan]);

  const isThisSessionActive = Boolean(activeSession && activeSession.subBabId === subBab.id && !submittedResult);

  // Stop optional camera/screen stream helper
  const stopMediaStream = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  // Capture optional low-res snapshot if student consented to camera proctoring
  const captureConsentedFrame = useCallback((): string | undefined => {
    const vid = videoRef.current;
    if (!vid || !cameraActive || vid.videoWidth === 0) return undefined;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 180;
      const ctx = canvas.getContext('2d');
      if (!ctx) return undefined;
      ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/jpeg', 0.55);
    } catch {
      return undefined;
    }
  }, [cameraActive]);

  // Call Gemini AI real-time integrity analysis endpoint
  const runAIProctorAnalysis = useCallback(
    async (sess: ActiveExamSession, includeFrame = false): Promise<AIProctorAssessment | undefined> => {
      if (!settings.aiProctorEnabled) return undefined;
      setAiChecking(true);
      setLastAiError(null);
      const times = Object.values(sess.answerTimesSec);
      const avgAnswerSec = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
      const tooFastCount = times.filter((t) => t < 3).length;
      const longIdleCount = times.filter((t) => t > 45).length;

      try {
        const res = await fetch('/api/ai/proctor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            telemetry: {
              subjectTitle: sess.subjectName,
              chapterTitle: sess.chapterTitle,
              answeredCount: Object.keys(sess.answers).length,
              totalQuestions: sess.questionOrder.length,
              avgAnswerSec,
              tooFastCount,
              longIdleCount,
              violationCount: sess.violations.length,
              mouseLeaveCount: sess.mouseLeaveCount,
              blockedActionCount: sess.blockedActionCount,
              resizeAnomalyCount: sess.resizeAnomalyCount,
              recentEvents: sess.violations.map((v) => v.label),
            },
            frameBase64: includeFrame ? captureConsentedFrame() : undefined,
          }),
        });
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json') && res.ok) {
          const data = await res.json();
          setAiChecking(false);
          if (data.ok) {
            const assessment: AIProctorAssessment = {
              riskLevel: data.riskLevel,
              riskScore: data.riskScore,
              shouldLock: Boolean(data.shouldLock),
              summary: data.summary,
              indicators: Array.isArray(data.indicators) ? data.indicators : [],
              recommendation: data.recommendation || '',
              source: data.source || 'gemini-4-hydrogen',
              analyzedAt: data.analyzedAt || new Date().toISOString(),
            };
            if (sessionRef.current && sessionRef.current.sessionId === sess.sessionId) {
              onUpdateSession({ ...sessionRef.current, aiAssessment: assessment });
            }
            return assessment;
          }
        }
        throw new Error('Fallback local heuristic');
      } catch {
        setAiChecking(false);
        const riskScore = Math.min(
          100,
          sess.violations.length * 40 +
            tooFastCount * 6 +
            sess.blockedActionCount * 8 +
            sess.resizeAnomalyCount * 20,
        );
        const riskLevel: AIProctorAssessment['riskLevel'] =
          riskScore >= 60 ? 'TINGGI' : riskScore >= 25 ? 'WASPADA' : 'AMAN';
        const fallbackAssessment: AIProctorAssessment = {
          riskLevel,
          riskScore,
          shouldLock: sess.violations.length >= 2 || riskScore >= 75,
          summary:
            riskLevel === 'AMAN'
              ? 'Aktivitas ujian berlangsung normal tanpa indikasi pelanggaran fokus layar.'
              : 'Terdeteksi beberapa catatan aktivitas layar/kecepatan jawab yang perlu diperhatikan guru.',
          indicators: [
            `Pelanggaran layar/tab: ${sess.violations.length} kali`,
            `Aksi diblokir (salin/pintasan): ${sess.blockedActionCount} kali`,
            `Jawaban sangat cepat (<3 dtk): ${tooFastCount} soal`,
          ],
          recommendation:
            riskLevel === 'AMAN'
              ? 'Pertahankan kejujuran saat ujian.'
              : 'Guru dapat meninjau log pelanggaran atau mengaktifkan acak ulang soal.',
          source: 'local-proctor-guard',
          analyzedAt: new Date().toISOString(),
        };
        if (sessionRef.current && sessionRef.current.sessionId === sess.sessionId) {
          onUpdateSession({ ...sessionRef.current, aiAssessment: fallbackAssessment });
        }
        return fallbackAssessment;
      }
    },
    [settings.aiProctorEnabled, captureConsentedFrame, onUpdateSession],
  );

  // Release wake lock & camera on unmount
  useEffect(() => {
    return () => {
      wakeLockRef.current?.release().catch(() => {});
      stopMediaStream();
    };
  }, [stopMediaStream]);

  // Speak exam rules when entering briefing screen
  useEffect(() => {
    if (!isThisSessionActive && !submittedResult) {
      onSpeakEvent('aturanUjian');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subBab.id]);

  // Countdown timer tick
  const finishExam = useCallback(
    async (sess: ActiveExamSession, stoppedByViolation: boolean) => {
      // Grade only at submission time
      let correct = 0;
      const keyMap = new Map(subBab.pilgan.map((q) => [q.id, q.kunci]));
      sess.questionOrder.forEach((qid) => {
        if (sess.answers[qid] && sess.answers[qid] === keyMap.get(qid)) {
          correct++;
        }
      });
      const total = sess.questionOrder.length || 20;
      const score = Math.round((correct / total) * 100);
      const stars = score >= 85 ? 3 : score >= 70 ? 2 : score >= 50 ? 1 : 0;

      const times = Object.values(sess.answerTimesSec);
      const tooFast = times.filter((t) => t < 3).length;
      const suspiciousFlags: string[] = [];
      if (tooFast >= 6) suspiciousFlags.push(`${tooFast} soal dijawab sangat cepat (<3 detik)`);
      if (sess.blockedActionCount >= 3) suspiciousFlags.push(`${sess.blockedActionCount} percobaan salin/pintasan diblokir`);
      if (sess.resizeAnomalyCount >= 1) suspiciousFlags.push(`${sess.resizeAnomalyCount} perubahan ukuran layar (indikasi split-screen)`);
      if (sess.mouseLeaveCount >= 5) suspiciousFlags.push(`Kursor keluar area ujian ${sess.mouseLeaveCount} kali`);
      if (stoppedByViolation) suspiciousFlags.push('Ujian dihentikan/dikunci karena pelanggaran keamanan');

      const finalAi = settings.aiProctorEnabled ? await runAIProctorAnalysis(sess, false) : sess.aiAssessment;

      const report: CompletedExamReport = {
        id: sess.sessionId,
        studentName: sess.studentName,
        studentClass: sess.studentClass,
        subjectId: sess.subjectId,
        subjectName: sess.subjectName,
        chapterTitle: sess.chapterTitle,
        subBabId: sess.subBabId,
        subBabTitle: sess.subBabTitle,
        score,
        correctCount: correct,
        totalQuestions: total,
        stars,
        durationUsedSec: Math.min(sess.durationSec, Math.max(1, Math.floor((Date.now() - sess.startedAt) / 1000))),
        completedAt: new Date().toISOString(),
        stoppedByViolation,
        violationCount: sess.violations.length,
        violations: sess.violations,
        blockedActionCount: sess.blockedActionCount,
        suspiciousFlags,
        shuffleSeed: sess.shuffleSeed,
        aiAssessment: finalAi ?? sess.aiAssessment,
      };

      // If there were violations, automatically bump shuffle seed for next attempt
      if (sess.violations.length > 0 && settings.autoShuffleOnViolation) {
        onBumpShuffleSeed(sess.subBabId);
      }

      stopMediaStream();
      wakeLockRef.current?.release().catch(() => {});
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }

      onCompleteReport(report);
      onUpdateSession(null);
      setSubmittedResult({
        report,
        answers: sess.answers,
        questionOrder: sess.questionOrder,
      });

      if (score >= 85) {
        playSuccessChime(settings.sfxEnabled);
        onSpeakEvent('hasilTinggi');
      } else if (score >= 65) {
        onSpeakEvent('hasilSedang');
      } else {
        onSpeakEvent('hasilRendah');
      }
    },
    [subBab.pilgan, settings, runAIProctorAnalysis, onBumpShuffleSeed, stopMediaStream, onCompleteReport, onUpdateSession, onSpeakEvent],
  );

  useEffect(() => {
    if (!isThisSessionActive || !activeSession) return;
    const id = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      const s = sessionRef.current;
      if (s && !s.locked) {
        const elapsed = Math.floor((now - s.startedAt) / 1000);
        if (elapsed >= s.durationSec) {
          finishExam(s, false);
        }
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [isThisSessionActive, activeSession, finishExam]);

  // Record a strict violation & auto-lock device when reaching threshold (default: 1 = immediate!)
  const recordViolation = useCallback(
    (type: ViolationEvent['type'], label: string) => {
      const s = sessionRef.current;
      if (!s || s.locked) return;
      const now = Date.now();
      // Ignore duplicate burst events within 1.2 seconds (e.g. blur + visibilitychange firing together)
      if (now - lastViolationAtRef.current < 1200) return;
      lastViolationAtRef.current = now;

      playAlertBeep(settings.sfxEnabled);
      onSpeakEvent('pelanggaran');

      const event: ViolationEvent = {
        timestamp: new Date().toISOString(),
        type,
        label,
        questionIndex: s.currentIndex + 1,
      };
      const nextViolations = [...s.violations, event];
      const shouldLockNow = nextViolations.length >= settings.strictMaxViolations;

      // Bump next attempt shuffle seed immediately on any violation
      if (settings.autoShuffleOnViolation) {
        onBumpShuffleSeed(s.subBabId);
      }

      const updated: ActiveExamSession = {
        ...s,
        violations: nextViolations,
        locked: shouldLockNow,
        lockReason: shouldLockNow
          ? `Perangkat dikunci otomatis akibat pelanggaran (${label}). Soal akan diacak ulang untuk pengerjaan selanjutnya.`
          : s.lockReason,
      };
      onUpdateSession(updated);

      if (!shouldLockNow) {
        setWarningOverlay(
          `Peringatan ${nextViolations.length}/${settings.strictMaxViolations}: ${label}. Kembali ke layar penuh sekarang!`,
        );
      }

      if (settings.aiProctorEnabled) {
        runAIProctorAnalysis(updated, true);
      }
    },
    [settings, onSpeakEvent, onBumpShuffleSeed, onUpdateSession, runAIProctorAnalysis],
  );

  // Strict lockdown browser listeners
  useEffect(() => {
    if (!isThisSessionActive) return;

    // Trap history back button
    window.history.pushState({ examLock: true }, '', window.location.href);
    const onPopState = () => {
      window.history.pushState({ examLock: true }, '', window.location.href);
      recordViolation('BACK_BUTTON', 'Percobaan menekan tombol Kembali (Back)');
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        recordViolation('TAB_SWITCH', 'Berpindah tab, membuka aplikasi lain, atau menekan Home');
      }
    };

    const onBlur = () => {
      // Grace window right after opening teacher modal
      if (unlockModalOpen || teacherActionOpen) return;
      if (Date.now() - startedFullscreenGraceRef.current < 1500) return;
      recordViolation('WINDOW_BLUR', 'Fokus layar hilang (notifikasi/aplikasi mengambang/pindah jendela)');
    };

    const onPageHide = () => {
      recordViolation('PAGE_HIDE', 'Mencoba menutup atau menyembunyikan halaman ujian');
    };

    const onFullscreenChange = () => {
      if (Date.now() - startedFullscreenGraceRef.current < 1500) return;
      if (!isCurrentlyFullscreen() && sessionRef.current && !sessionRef.current.locked) {
        recordViolation('EXIT_FULLSCREEN', 'Keluar dari mode Layar Penuh (Fullscreen)');
      }
    };

    const onResize = () => {
      if (Date.now() - startedFullscreenGraceRef.current < 1500) return;
      const base = baselineSizeRef.current;
      const dw = Math.abs(window.innerWidth - base.w);
      const dh = Math.abs(window.innerHeight - base.h);
      if (dw > 160 || dh > 180) {
        const s = sessionRef.current;
        if (s && !s.locked) {
          onUpdateSession({ ...s, resizeAnomalyCount: s.resizeAnomalyCount + 1 });
        }
        recordViolation('RESIZE_SPLIT', 'Perubahan ukuran layar drastis (split-screen / floating window)');
      }
    };

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };

    const bumpBlocked = (reason?: string, countAsViolation = false) => {
      const s = sessionRef.current;
      if (s && !s.locked) {
        onUpdateSession({ ...s, blockedActionCount: s.blockedActionCount + 1 });
      }
      if (countAsViolation && reason) {
        recordViolation('SHORTCUT_BLOCKED', reason);
      }
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      bumpBlocked();
    };

    const onClipboard = (e: ClipboardEvent) => {
      e.preventDefault();
      recordViolation('COPY_PASTE', 'Percobaan salin/potong/tempel teks ujian');
    };

    const onDragOrSelect = (e: Event) => {
      e.preventDefault();
    };

    const onMouseLeave = () => {
      const s = sessionRef.current;
      if (s && !s.locked) {
        onUpdateSession({ ...s, mouseLeaveCount: s.mouseLeaveCount + 1 });
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (unlockModalOpen || teacherActionOpen) return;
      const key = e.key.toLowerCase();
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        recordViolation('SCREENSHOT_KEY', 'Percobaan tangkapan layar (PrintScreen)');
        return;
      }
      if (
        e.key === 'F12' ||
        e.key === 'F5' ||
        ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'a', 'p', 's', 'u', 'f', 'r', 'w', 't', 'n'].includes(key)) ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c', 'k'].includes(key)) ||
        (e.altKey && e.key === 'Tab')
      ) {
        e.preventDefault();
        e.stopPropagation();
        bumpBlocked(`Pintasan keyboard diblokir (${e.key})`, ['c', 'v', 'x', 'f12', 'u'].includes(key));
      }
    };

    window.addEventListener('popstate', onPopState);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onBlur);
    window.addEventListener('pagehide', onPageHide);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange as EventListener);
    window.addEventListener('resize', onResize);
    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('copy', onClipboard);
    document.addEventListener('cut', onClipboard);
    document.addEventListener('paste', onClipboard);
    document.addEventListener('dragstart', onDragOrSelect);
    document.addEventListener('selectstart', onDragOrSelect);
    document.documentElement.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('keydown', onKeyDown, true);

    return () => {
      window.removeEventListener('popstate', onPopState);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', onFullscreenChange as EventListener);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('copy', onClipboard);
      document.removeEventListener('cut', onClipboard);
      document.removeEventListener('paste', onClipboard);
      document.removeEventListener('dragstart', onDragOrSelect);
      document.removeEventListener('selectstart', onDragOrSelect);
      document.documentElement.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [isThisSessionActive, recordViolation, onUpdateSession, unlockModalOpen, teacherActionOpen]);

  // Start a new locked exam session
  async function handleStartExam() {
    const cleanName = studentName.trim();
    if (!cleanName || !agreedRules) return;
    playBlockClick(settings.sfxEnabled);
    onSaveProfile(cleanName, studentClass.trim() || '5A');

    // Request optional consented camera proctor
    setCameraError(null);
    if (enableCameraConsent && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 180 }, audio: false });
        mediaStreamRef.current = stream;
        setCameraActive(true);
        setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(() => {});
          }
        }, 100);
      } catch {
        setCameraError('Izin kamera ditolak/tidak tersedia. Ujian tetap berjalan dengan pengawas layar & perilaku AI.');
      }
    }

    // Request Screen Wake Lock
    try {
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
      };
      if (nav.wakeLock?.request) {
        wakeLockRef.current = await nav.wakeLock.request('screen');
      }
    } catch {
      // ignore unsupported
    }

    startedFullscreenGraceRef.current = Date.now();
    await enterStrictFullscreen();
    baselineSizeRef.current = { w: window.innerWidth, h: window.innerHeight };

    const seed = shuffleSeed;
    const shuffledIds = seededShuffle(
      subBab.pilgan.map((q) => q.id),
      seed,
    );
    const optionOrder: Record<string, OptionKey[]> = {};
    shuffledIds.forEach((qid, idx) => {
      optionOrder[qid] = seededShuffle(OPTION_KEYS, seed * 31 + idx + 7);
    });

    const newSession: ActiveExamSession = {
      sessionId: `ex-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      studentName: cleanName,
      studentClass: studentClass.trim() || '5A',
      subjectId: subBab.mapelId,
      subjectName: subBab.mapelNama,
      chapterId: `b${subBab.babNo}`,
      chapterTitle: `Bab ${subBab.babNo}: ${subBab.babJudul}`,
      subBabId: subBab.id,
      subBabTitle: subBab.subBabJudul,
      startedAt: Date.now(),
      durationSec: settings.examTimerMinutes * 60,
      shuffleSeed: seed,
      questionOrder: shuffledIds,
      optionOrder,
      answers: {},
      answerTimesSec: {},
      questionEnteredAt: Date.now(),
      currentIndex: 0,
      violations: [],
      blockedActionCount: 0,
      mouseLeaveCount: 0,
      resizeAnomalyCount: 0,
      locked: false,
    };

    setSubmittedResult(null);
    setWarningOverlay(null);
    onUpdateSession(newSession);
  }

  function handleSelectOption(qid: string, opt: OptionKey) {
    if (!activeSession || activeSession.locked) return;
    playBlockClick(settings.sfxEnabled);
    const spent = Math.max(0.5, (Date.now() - activeSession.questionEnteredAt) / 1000);
    const prevSpent = activeSession.answerTimesSec[qid] ?? 0;
    const nextAnswers = { ...activeSession.answers, [qid]: opt };
    const updated: ActiveExamSession = {
      ...activeSession,
      answers: nextAnswers,
      answerTimesSec: { ...activeSession.answerTimesSec, [qid]: Number((prevSpent + spent).toFixed(1)) },
      questionEnteredAt: Date.now(),
    };
    onUpdateSession(updated);

    // Periodic real-time Gemini AI check every 5 answered questions
    const count = Object.keys(nextAnswers).length;
    if (settings.aiProctorEnabled && count > 0 && count % 5 === 0) {
      runAIProctorAnalysis(updated, cameraActive);
    }
  }

  function handleJumpQuestion(index: number) {
    if (!activeSession || activeSession.locked) return;
    const clamped = Math.max(0, Math.min(activeSession.questionOrder.length - 1, index));
    playBlockClick(settings.sfxEnabled);
    onUpdateSession({
      ...activeSession,
      currentIndex: clamped,
      questionEnteredAt: Date.now(),
    });
  }

  // Teacher actions after entering secret password
  async function handleTeacherResumeAndReshuffle() {
    if (!activeSession) return;
    const nextSeed = onBumpShuffleSeed(activeSession.subBabId);
    const answeredIds = activeSession.questionOrder.filter((id) => Boolean(activeSession.answers[id]));
    const unansweredIds = seededShuffle(
      activeSession.questionOrder.filter((id) => !activeSession.answers[id]),
      nextSeed,
    );
    const newOrder = [...answeredIds, ...unansweredIds];
    const newOptionOrder = { ...activeSession.optionOrder };
    unansweredIds.forEach((id, idx) => {
      newOptionOrder[id] = seededShuffle(OPTION_KEYS, nextSeed * 17 + idx);
    });

    startedFullscreenGraceRef.current = Date.now();
    await enterStrictFullscreen();
    baselineSizeRef.current = { w: window.innerWidth, h: window.innerHeight };

    onUpdateSession({
      ...activeSession,
      locked: false,
      lockReason: undefined,
      shuffleSeed: nextSeed,
      questionOrder: newOrder,
      optionOrder: newOptionOrder,
      currentIndex: Math.min(answeredIds.length, newOrder.length - 1),
      questionEnteredAt: Date.now(),
    });
    setTeacherActionOpen(false);
    setWarningOverlay(null);
  }

  async function handleTeacherRestartShuffled() {
    if (!activeSession) return;
    const nextSeed = onBumpShuffleSeed(activeSession.subBabId);
    const shuffledIds = seededShuffle(
      subBab.pilgan.map((q) => q.id),
      nextSeed,
    );
    const optionOrder: Record<string, OptionKey[]> = {};
    shuffledIds.forEach((qid, idx) => {
      optionOrder[qid] = seededShuffle(OPTION_KEYS, nextSeed * 31 + idx + 7);
    });

    startedFullscreenGraceRef.current = Date.now();
    await enterStrictFullscreen();
    baselineSizeRef.current = { w: window.innerWidth, h: window.innerHeight };

    onUpdateSession({
      ...activeSession,
      sessionId: `ex-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      startedAt: Date.now(),
      shuffleSeed: nextSeed,
      questionOrder: shuffledIds,
      optionOrder,
      answers: {},
      answerTimesSec: {},
      questionEnteredAt: Date.now(),
      currentIndex: 0,
      locked: false,
      lockReason: undefined,
    });
    setTeacherActionOpen(false);
    setWarningOverlay(null);
  }

  function handleTeacherForceSubmit() {
    if (!activeSession) return;
    setTeacherActionOpen(false);
    finishExam(activeSession, true);
  }

  // ── 1. SUBMITTED RESULT VIEW ─────────────────────────────────────────────
  if (submittedResult) {
    const { report, answers, questionOrder } = submittedResult;
    const fullMap = new Map(subBab.pilgan.map((q) => [q.id, q]));
    const hearts = Math.max(0, 5 - report.violationCount);

    return (
      <div className="space-y-6">
        <div className="rounded-xl bg-white dark:bg-stone-900 board-card p-6 sm:p-8 text-center">
          <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">
            Hasil Ujian Pilihan Ganda · {report.studentName} ({report.studentClass})
          </p>
          <h2 className="font-pixel text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 mt-2">
            Nilai: <span className="font-math tabular-nums text-emerald-700 dark:text-emerald-400">{report.score}</span> / 100
          </h2>

          <div className="flex items-center justify-center gap-2 mt-4" aria-label={`${report.stars} dari 3 bintang`}>
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-9 h-9 ${s <= report.stars ? 'fill-amber-400 text-amber-600' : 'text-stone-300 dark:text-stone-700'}`}
              />
            ))}
          </div>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-xs text-stone-600 dark:text-stone-300">
            <span>Nyawa Kejujuran:</span>
            {[1, 2, 3, 4, 5].map((h) => (
              <Heart key={h} className={`w-4 h-4 ${h <= hearts ? 'fill-red-500 text-red-600' : 'text-stone-300 dark:text-stone-700'}`} />
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 text-left">
            <div className="rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/60 p-3">
              <div className="text-xs text-stone-500 dark:text-stone-400">Benar / Salah</div>
              <div className="font-math text-lg font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                {report.correctCount} / {report.totalQuestions - report.correctCount}
              </div>
            </div>
            <div className="rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/60 p-3">
              <div className="text-xs text-stone-500 dark:text-stone-400">Durasi</div>
              <div className="font-math text-lg font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                {formatTime(report.durationUsedSec)}
              </div>
            </div>
            <div className="rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/60 p-3">
              <div className="text-xs text-stone-500 dark:text-stone-400">Pelanggaran</div>
              <div className={`font-math text-lg font-bold tabular-nums ${report.violationCount > 0 ? 'text-red-700 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                {report.violationCount} kali
              </div>
            </div>
            <div className="rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/60 p-3">
              <div className="text-xs text-stone-500 dark:text-stone-400">Status AI</div>
              <div className="text-sm font-bold text-stone-900 dark:text-stone-100 mt-0.5">
                {report.aiAssessment ? `${report.aiAssessment.riskLevel} (${report.aiAssessment.riskScore})` : report.violationCount === 0 ? 'AMAN' : 'PERLU CEK'}
              </div>
            </div>
          </div>

          {report.stoppedByViolation && (
            <div className="mt-4 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/50 p-3 text-sm text-red-800 dark:text-red-300 text-left">
              <strong>Catatan:</strong> Sesi ini dihentikan karena pelanggaran keamanan. Urutan soal dan pilihan jawaban telah diacak ulang untuk pengerjaan berikutnya.
            </div>
          )}

          {report.aiAssessment && (
            <div className="mt-4 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/50 p-4 text-left text-sm">
              <div className="flex items-center gap-2 font-bold text-stone-900 dark:text-stone-100 mb-1">
                <BrainCircuit className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>Ringkasan Pengawas AI ({report.aiAssessment.riskLevel})</span>
              </div>
              <p className="text-stone-700 dark:text-stone-300">{report.aiAssessment.summary}</p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            <button
              type="button"
              onClick={() => {
                onBumpShuffleSeed(subBab.id);
                setSubmittedResult(null);
              }}
              className="btn-block inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold"
            >
              <Shuffle className="w-4 h-4" />
              <span>Ulangi & Acak Ulang Soal</span>
            </button>
            <button
              type="button"
              onClick={onExitToChapter}
              className="btn-block inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-stone-200 dark:bg-stone-700 text-stone-900 dark:text-stone-100 text-sm font-bold"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Kembali ke Materi Bab</span>
            </button>
          </div>
        </div>

        {/* Pembahasan (only shown after submission) */}
        <div className="rounded-xl bg-white dark:bg-stone-900 board-card p-6 space-y-4">
          <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
            Pembahasan 20 Soal Pilihan Ganda
          </h3>
          <div className="divide-y divide-stone-200 dark:divide-stone-800">
            {questionOrder.map((qid, idx) => {
              const q = fullMap.get(qid);
              if (!q) return null;
              const chosen = answers[qid];
              const isCorrect = chosen === q.kunci;
              return (
                <div key={qid} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-start gap-2.5">
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-2 text-sm flex-1 min-w-0">
                      <QuestionStimulusBlock
                        stimulusTeks={q.stimulusTeks}
                        stimulusTabel={q.stimulusTabel}
                        stimulusGambar={q.stimulusGambar}
                        compact
                      />
                      <p className="font-semibold text-stone-900 dark:text-stone-100">
                        {idx + 1}. {q.soal}
                      </p>
                      <p className="text-stone-600 dark:text-stone-300">
                        Jawabanmu:{' '}
                        <strong className={isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}>
                          {chosen ? `${chosen}. ${q.pilihan[chosen]}` : 'Belum dijawab'}
                        </strong>
                        {!isCorrect && (
                          <>
                            {' · '}Kunci:{' '}
                            <strong className="text-emerald-700 dark:text-emerald-400">
                              {q.kunci}. {q.pilihan[q.kunci]}
                            </strong>
                          </>
                        )}
                      </p>
                      <p className="text-stone-600 dark:text-stone-400 bg-stone-50 dark:bg-stone-800/70 rounded-lg px-3 py-2 border border-stone-200 dark:border-stone-700">
                        <strong>Pembahasan:</strong> {q.pembahasan}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ── 2. BRIEFING / PRE-EXAM LOCKDOWN SCREEN ───────────────────────────────
  if (!isThisSessionActive || !activeSession) {
    return (
      <div className="rounded-xl bg-white dark:bg-stone-900 board-card p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-950/60 border-2 border-red-700 flex items-center justify-center text-red-700 dark:text-red-300 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">
              Mode Ujian Aman · Lockdown Ketat + Pengawas AI · 20 Soal PG
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-stone-100 mt-0.5">
              Bab {subBab.babNo}: {subBab.babJudul}
            </h2>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="exam-student-name" className="block text-sm font-semibold text-stone-800 dark:text-stone-200 mb-1">
              Nama Lengkap Siswa
            </label>
            <input
              id="exam-student-name"
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Contoh: Aisyah Putri"
              className="w-full h-12 rounded-lg border-2 border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950 px-3.5 text-base text-stone-900 dark:text-stone-100 focus:outline-none focus:border-emerald-700"
            />
          </div>
          <div>
            <label htmlFor="exam-student-class" className="block text-sm font-semibold text-stone-800 dark:text-stone-200 mb-1">
              Kelas
            </label>
            <input
              id="exam-student-class"
              type="text"
              value={studentClass}
              onChange={(e) => setStudentClass(e.target.value)}
              placeholder="Contoh: 5A"
              className="w-full h-12 rounded-lg border-2 border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950 px-3.5 text-base text-stone-900 dark:text-stone-100 focus:outline-none focus:border-emerald-700"
            />
          </div>
        </div>

        <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4 space-y-2.5 text-sm text-stone-800 dark:text-stone-200">
          <div className="font-bold flex items-center gap-2 text-amber-900 dark:text-amber-300">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Aturan Ketat Mode Ujian Aman (Wajib Dibaca)</span>
          </div>
          <ul className="list-disc pl-5 space-y-1 text-stone-700 dark:text-stone-300">
            <li>Ujian berjalan dalam <strong>Layar Penuh (Fullscreen)</strong> dengan waktu <strong>{settings.examTimerMinutes} menit</strong> dan layar dijaga tetap menyala.</li>
            <li>Siswa <strong>hanya bisa keluar setelah selesai</strong> dan menekan tombol <em>Selesai &amp; Kumpulkan</em>.</li>
            <li>Dilarang pindah tab, membuka aplikasi lain, membagi layar (split-screen), menekan tombol Kembali/Home, menyalin teks, atau mengambil tangkapan layar.</li>
            <li>Batas pelanggaran aktif: <strong>{settings.strictMaxViolations} pelanggaran</strong>. Jika melanggar, <strong>perangkat langsung terkunci otomatis</strong> (hanya bisa dibuka dengan sandi guru) dan <strong>soal diacak ulang</strong> untuk pengerjaan selanjutnya.</li>
            <li>Sistem deteksi kecurangan berbasis AI memantau aktivitas di dalam halaman ujian secara objektif (kecepatan jawab, perpindahan fokus, klik/pintasan terblokir).</li>
            <li><strong>Saran Lockdown HP/Tablet:</strong> Aktifkan mode <em>Jangan Ganggu (Do Not Disturb)</em> untuk mematikan notifikasi serta <em>Screen Pinning</em> (Android) / <em>Guided Access</em> (iPhone/iPad) sebelum mulai.</li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <label className="flex items-start gap-3 cursor-pointer p-3 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/40">
            <input
              type="checkbox"
              checked={enableCameraConsent}
              onChange={(e) => setEnableCameraConsent(e.target.checked)}
              className="mt-1 w-4 h-4 accent-emerald-700"
            />
            <span className="text-sm text-stone-700 dark:text-stone-300">
              <strong className="inline-flex items-center gap-1.5 text-stone-900 dark:text-stone-100">
                <Camera className="w-4 h-4" /> Opsional: Aktifkan Pengawasan Kamera AI
              </strong>{' '}
              — Meminta izin kamera browser secara transparan (hanya aktif selama ujian, tidak direkam permanen).
            </span>
          </label>

          <label className="flex items-start gap-3 cursor-pointer p-3 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30">
            <input
              type="checkbox"
              checked={agreedRules}
              onChange={(e) => setAgreedRules(e.target.checked)}
              className="mt-1 w-4 h-4 accent-emerald-700"
            />
            <span className="text-sm font-medium text-stone-900 dark:text-stone-100">
              Saya siap mengerjakan 20 soal dengan <strong>jujur tanpa bantuan AI atau buku</strong>, dan menyetujui pemantauan aktivitas layar selama ujian berlangsung.
            </span>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-xs text-stone-500 dark:text-stone-400">
            Kode acak paket: #{shuffleSeed + 1} · Kunci jawaban terkunci selama ujian
          </span>
          <button
            type="button"
            disabled={!studentName.trim() || !agreedRules}
            onClick={handleStartExam}
            className="btn-block inline-flex items-center gap-2 px-6 py-3 min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 text-white text-sm sm:text-base font-bold"
          >
            <Maximize2 className="w-4 h-4" />
            <span>Saya Siap — Mulai Ujian Aman</span>
          </button>
        </div>
      </div>
    );
  }

  // ── 3. FULLSCREEN ACTIVE LOCKDOWN EXAM INTERFACE ─────────────────────────
  const elapsedSec = Math.floor((nowMs - activeSession.startedAt) / 1000);
  const remainingSec = Math.max(0, activeSession.durationSec - elapsedSec);
  const currentQId = activeSession.questionOrder[activeSession.currentIndex];
  const currentQ = sanitizedQuestions.get(currentQId);
  const currentOptions = activeSession.optionOrder[currentQId] ?? OPTION_KEYS;
  const answeredCount = Object.keys(activeSession.answers).length;
  const riskLevel = activeSession.aiAssessment?.riskLevel ?? (activeSession.violations.length > 0 ? 'TINGGI' : activeSession.blockedActionCount > 1 ? 'WASPADA' : 'AMAN');

  return (
    <div className="fixed inset-0 z-[90] bg-[#f4f7f5] dark:bg-[#111613] text-stone-900 dark:text-stone-100 overflow-y-auto exam-lockdown no-print">
      {/* Anti-screenshot subtle diagonal watermark */}
      <div
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden opacity-[0.045] select-none grid grid-cols-3 gap-12 p-8 -rotate-12"
        aria-hidden="true"
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="text-xs font-mono font-bold whitespace-nowrap text-stone-900 dark:text-stone-100">
            {activeSession.studentName} · {activeSession.studentClass} · {activeSession.sessionId.slice(-6)}
          </div>
        ))}
      </div>

      {/* Top Lockdown Bar */}
      <header className="sticky top-0 z-20 bg-stone-900 text-white border-b-4 border-emerald-600 px-4 py-2.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0">
            <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold truncate">
                LOCKDOWN · {activeSession.subjectName} — {activeSession.chapterTitle}
              </div>
              <div className="text-[11px] text-stone-300 truncate">
                {activeSession.studentName} ({activeSession.studentClass}) · Terjawab {answeredCount}/{activeSession.questionOrder.length} · Notifikasi Diredam
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-stone-200">
              <Eye className="w-3.5 h-3.5 text-sky-400" />
              <span>AI: {aiChecking ? 'Memindai...' : riskLevel}</span>
            </div>
            <div className={`flex items-center gap-1.5 font-math text-sm font-bold tabular-nums px-2.5 py-1 rounded bg-stone-800 ${remainingSec < 180 ? 'text-red-400' : 'text-amber-300'}`}>
              <Clock className="w-4 h-4" />
              <span>{formatTime(remainingSec)}</span>
            </div>
            <button
              type="button"
              onClick={() => setUnlockModalOpen(true)}
              className="px-2.5 py-1.5 rounded bg-stone-800 hover:bg-stone-700 text-[11px] font-semibold text-stone-200 whitespace-nowrap"
              title="Khusus Guru / Pengawas"
            >
              Akses Guru
            </button>
          </div>
        </div>
      </header>

      {/* Main Exam Area */}
      <main className="relative z-10 max-w-4xl mx-auto px-4 py-6 space-y-5">
        {cameraError && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-950/50 dark:border-amber-800 px-3.5 py-2 text-xs text-amber-900 dark:text-amber-200">
            {cameraError}
          </div>
        )}
        {lastAiError && (
          <div className="rounded-lg border border-stone-300 bg-stone-100 dark:bg-stone-800 dark:border-stone-700 px-3.5 py-2 text-xs text-stone-700 dark:text-stone-300">
            Info Pengawas AI: {lastAiError} (Penguncian layar tetap aktif penuh.)
          </div>
        )}

        {/* Question Card */}
        {currentQ && (
          <div className="rounded-xl bg-white dark:bg-stone-900 board-card p-5 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
              <span className="font-bold text-stone-800 dark:text-stone-200">
                Soal {activeSession.currentIndex + 1} dari {activeSession.questionOrder.length}
              </span>
              <span>
                Pelanggaran: {activeSession.violations.length}/{settings.strictMaxViolations} · Paket #{activeSession.shuffleSeed + 1}
              </span>
            </div>

            <QuestionStimulusBlock
              stimulusTeks={currentQ.stimulusTeks}
              stimulusTabel={currentQ.stimulusTabel}
              stimulusGambar={currentQ.stimulusGambar}
            />

            <p className="text-base sm:text-lg font-semibold leading-relaxed text-stone-900 dark:text-stone-100">
              {currentQ.soal}
            </p>

            <div className="space-y-3 pt-1">
              {currentOptions.map((origKey, displayIdx) => {
                const displayLetter = OPTION_KEYS[displayIdx];
                const isSelected = activeSession.answers[currentQ.id] === origKey;
                return (
                  <button
                    key={origKey}
                    type="button"
                    onClick={() => handleSelectOption(currentQ.id, origKey)}
                    className={`w-full text-left flex items-start gap-3.5 p-4 min-h-[52px] rounded-xl border-2 transition-colors ${
                      isSelected
                        ? 'border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-stone-950 dark:text-white'
                        : 'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/60 hover:border-stone-400 dark:hover:border-stone-500 text-stone-800 dark:text-stone-100'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-math text-sm font-bold shrink-0 border ${
                        isSelected
                          ? 'bg-emerald-700 text-white border-emerald-800'
                          : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-300 dark:border-stone-600'
                      }`}
                    >
                      {displayLetter}
                    </span>
                    <span className="text-sm sm:text-base leading-snug pt-0.5">
                      {currentQ.pilihan[origKey]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Navigation buttons */}
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-stone-200 dark:border-stone-800">
              <button
                type="button"
                disabled={activeSession.currentIndex === 0}
                onClick={() => handleJumpQuestion(activeSession.currentIndex - 1)}
                className="btn-block inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-lg bg-stone-200 dark:bg-stone-700 disabled:opacity-40 text-stone-900 dark:text-stone-100 text-sm font-bold"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Sebelumnya</span>
              </button>

              {activeSession.currentIndex < activeSession.questionOrder.length - 1 ? (
                <button
                  type="button"
                  onClick={() => handleJumpQuestion(activeSession.currentIndex + 1)}
                  className="btn-block inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[44px] rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold"
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmFinishOpen(true)}
                  className="btn-block inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[44px] rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 text-sm font-bold"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Selesai &amp; Kumpulkan</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Question Number Hotbar */}
        <div className="rounded-xl bg-white dark:bg-stone-900 board-card p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold text-stone-700 dark:text-stone-300">
              Peta Nomor Soal ({answeredCount}/{activeSession.questionOrder.length} terjawab)
            </span>
            <button
              type="button"
              onClick={() => setConfirmFinishOpen(true)}
              className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              Selesai Ujian
            </button>
          </div>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {activeSession.questionOrder.map((qid, idx) => {
              const answered = Boolean(activeSession.answers[qid]);
              const isCurrent = idx === activeSession.currentIndex;
              return (
                <button
                  key={qid}
                  type="button"
                  onClick={() => handleJumpQuestion(idx)}
                  className={`h-10 rounded-lg font-math text-xs font-bold border-2 transition-colors ${
                    isCurrent
                      ? 'border-stone-900 dark:border-white bg-amber-300 text-stone-950'
                      : answered
                        ? 'border-emerald-700 bg-emerald-600 text-white'
                        : 'border-stone-300 dark:border-stone-700 bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional consented camera thumbnail */}
        {cameraActive && (
          <div className="fixed bottom-3 right-3 z-30 rounded-lg overflow-hidden border-2 border-stone-800 bg-black w-28 sm:w-36 shadow-lg">
            <video ref={videoRef} muted playsInline className="w-full h-auto block" />
            <div className="bg-stone-900/90 text-[10px] text-emerald-300 px-1.5 py-0.5 text-center font-medium">
              Kamera AI Aktif
            </div>
          </div>
        )}
      </main>

      {/* Non-locking Warning Overlay (only when teacher sets max violations > 1) */}
      {warningOverlay && !activeSession.locked && (
        <div className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-xl bg-white dark:bg-stone-900 border-4 border-amber-500 p-6 text-center space-y-4">
            <AlertTriangle className="w-12 h-12 text-amber-600 mx-auto" />
            <h3 className="text-lg font-extrabold text-stone-900 dark:text-stone-100">
              Peringatan Keamanan Ujian!
            </h3>
            <p className="text-sm text-stone-700 dark:text-stone-300">{warningOverlay}</p>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Kejadian ini tercatat dalam laporan guru dan pengawas AI.
            </p>
            <button
              type="button"
              onClick={async () => {
                startedFullscreenGraceRef.current = Date.now();
                await enterStrictFullscreen();
                baselineSizeRef.current = { w: window.innerWidth, h: window.innerHeight };
                setWarningOverlay(null);
              }}
              className="btn-block w-full py-3 min-h-[46px] rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold"
            >
              Masuk Layar Penuh &amp; Lanjutkan Ujian
            </button>
          </div>
        </div>
      )}

      {/* HARD AUTOMATIC LOCKDOWN OVERLAY ON VIOLATION */}
      {activeSession.locked && (
        <div className="fixed inset-0 z-[105] bg-red-950/95 text-white flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-2xl bg-stone-950 border-4 border-red-600 p-6 sm:p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-red-600/20 border-2 border-red-500 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-9 h-9 text-red-400" />
            </div>
            <h2 className="font-pixel text-xl sm:text-2xl text-red-300">
              AKSES PERANGKAT DIKUNCI
            </h2>
            <p className="text-sm text-stone-200 leading-relaxed">
              {activeSession.lockReason || 'Sistem mendeteksi pelanggaran aturan ujian dan langsung mengunci layar secara otomatis.'}
            </p>

            <div className="rounded-xl bg-stone-900 border border-stone-800 p-4 text-left text-xs space-y-1.5">
              <div className="font-bold text-stone-300">Catatan Pelanggaran ({activeSession.violations.length}):</div>
              {activeSession.violations.slice(-4).map((v, i) => (
                <div key={i} className="text-red-300">
                  · Soal #{v.questionIndex} — {v.label} ({new Date(v.timestamp).toLocaleTimeString('id-ID')})
                </div>
              ))}
              <div className="pt-1 text-amber-300 flex items-center gap-1.5">
                <MonitorSmartphone className="w-3.5 h-3.5 shrink-0" />
                <span>Refresh halaman tidak akan membuka kunci. Soal otomatis diacak ulang.</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setUnlockModalOpen(true)}
              className="btn-block w-full py-3.5 min-h-[48px] rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-sm font-extrabold"
            >
              Buka Kunci (Khusus Sandi Guru)
            </button>
          </div>
        </div>
      )}

      {/* Confirm Submit Dialog */}
      {confirmFinishOpen && !activeSession.locked && (
        <div className="fixed inset-0 z-[100] bg-black/75 flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-xl bg-white dark:bg-stone-900 board-card p-6 space-y-4">
            <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
              Kumpulkan Jawaban Sekarang?
            </h3>
            <p className="text-sm text-stone-600 dark:text-stone-300">
              Kamu sudah menjawab <strong>{answeredCount} dari {activeSession.questionOrder.length} soal</strong>.
              {answeredCount < activeSession.questionOrder.length && (
                <> Masih ada <strong>{activeSession.questionOrder.length - answeredCount} soal</strong> yang belum dijawab.</>
              )}
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmFinishOpen(false)}
                className="px-4 py-2.5 min-h-[44px] rounded-lg bg-stone-200 dark:bg-stone-700 text-stone-900 dark:text-stone-100 text-sm font-semibold"
              >
                Cek Lagi
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmFinishOpen(false);
                  finishExam(activeSession, false);
                }}
                className="btn-block px-5 py-2.5 min-h-[44px] rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold"
              >
                Ya, Kumpulkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Teacher Password Unlock Modal */}
      <TeacherAuthModal
        open={unlockModalOpen}
        title="Buka Kunci / Kontrol Pengawas"
        description="Masukkan kata sandi guru untuk membuka kunci perangkat, mengacak ulang soal, atau menghentikan ujian."
        onClose={() => setUnlockModalOpen(false)}
        onSuccess={() => {
          setUnlockModalOpen(false);
          setTeacherActionOpen(true);
        }}
      />

      {/* Teacher Decision Panel After Password Verified */}
      {teacherActionOpen && (
        <div className="fixed inset-0 z-[115] bg-black/80 flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-xl bg-white dark:bg-stone-900 board-card p-6 space-y-4">
            <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
              Tindakan Guru / Pengawas
            </h3>
            <p className="text-sm text-stone-600 dark:text-stone-300">
              Pilih tindakan untuk sesi ujian <strong>{activeSession.studentName}</strong> ({activeSession.violations.length} pelanggaran):
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleTeacherResumeAndReshuffle}
                className="btn-block w-full py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold text-left"
              >
                1. Buka Kunci &amp; Lanjutkan (Acak Ulang Sisa Soal)
              </button>
              <button
                type="button"
                onClick={handleTeacherRestartShuffled}
                className="btn-block w-full py-3 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 text-sm font-bold text-left"
              >
                2. Mulai Ulang dari Awal (Semua 20 Soal Diacak Baru)
              </button>
              <button
                type="button"
                onClick={handleTeacherForceSubmit}
                className="btn-block w-full py-3 px-4 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-bold text-left"
              >
                3. Hentikan &amp; Kumpulkan Otomatis (Tanda Pelanggaran)
              </button>
              <button
                type="button"
                onClick={() => setTeacherActionOpen(false)}
                className="w-full py-2.5 rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-sm font-semibold"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
