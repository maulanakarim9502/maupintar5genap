import { Volume2, VolumeX, Play, Pause, RotateCcw, SkipForward, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { LOGO_URL, NAMA_PEMANDU } from '../config';

interface VoiceGuideBarProps {
  visible: boolean;
  isSpeaking: boolean;
  subtitle: string;
  voiceEnabled: boolean;
  voiceSpeed: 'slow' | 'normal';
  onTogglePlay: () => void;
  onReplay: () => void;
  onSkip: () => void;
  onToggleMute: () => void;
  onToggleSpeed: () => void;
}

export function VoiceGuideBar({
  visible,
  isSpeaking,
  subtitle,
  voiceEnabled,
  voiceSpeed,
  onTogglePlay,
  onReplay,
  onSkip,
  onToggleMute,
  onToggleSpeed,
}: VoiceGuideBarProps) {
  const [minimized, setMinimized] = useState(false);

  if (!visible || !subtitle) return null;

  if (minimized) {
    return (
      <div className="fixed bottom-3 right-3 z-50 no-print">
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="btn-block flex items-center gap-2 rounded-xl bg-amber-100 dark:bg-stone-800 px-3 py-2 text-xs font-bold text-stone-900 dark:text-stone-100 min-h-[44px]"
          aria-label={`Tampilkan pemandu suara ${NAMA_PEMANDU}`}
        >
          <img src={LOGO_URL} alt={NAMA_PEMANDU} className="w-6 h-6 rounded-full object-contain" />
          <span>{isSpeaking ? `${NAMA_PEMANDU} Berbicara...` : `Dubing ${NAMA_PEMANDU}`}</span>
          <ChevronUp className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:max-w-md z-50 no-print">
      <div className="rounded-xl bg-white/95 dark:bg-stone-900/95 board-card px-3.5 py-2.5 backdrop-blur-xs shadow-lg">
        <div className="flex items-start gap-2.5">
          <div className="relative shrink-0">
            <img
              src={LOGO_URL}
              alt={`Pemandu ${NAMA_PEMANDU}`}
              className={`w-10 h-10 rounded-lg object-contain bg-amber-50 dark:bg-stone-800 p-0.5 border ${
                isSpeaking ? 'border-emerald-500 ring-2 ring-emerald-400/50' : 'border-stone-200 dark:border-stone-700'
              }`}
            />
            {isSpeaking && (
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 animate-ping"
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2 mb-0.5">
              <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                Pemandu {NAMA_PEMANDU} {isSpeaking ? '· Memandu Suara' : '· Ketuk Putar / Tempel'}
              </span>
              <button
                type="button"
                onClick={() => setMinimized(true)}
                className="p-1 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100"
                aria-label="Perkecil kotak pemandu suara"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs sm:text-[13px] leading-snug text-stone-800 dark:text-stone-200 line-clamp-2">
              <span className={isSpeaking ? 'bg-amber-100 dark:bg-amber-900/40 px-0.5 rounded' : ''}>
                {subtitle}
              </span>
            </p>
            <div className="flex items-center gap-1 mt-1.5 flex-wrap">
              <button
                type="button"
                onClick={onTogglePlay}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold"
                title={isSpeaking ? 'Jeda' : 'Putar'}
              >
                {isSpeaking ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isSpeaking ? 'Jeda' : 'Putar Arahan'}</span>
              </button>
              <button
                type="button"
                onClick={onReplay}
                className="p-1.5 rounded-md bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300"
                title="Ulangi dari awal"
                aria-label="Ulangi suara"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onSkip}
                className="p-1.5 rounded-md bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300"
                title="Lewati"
                aria-label="Lewati kalimat"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onToggleSpeed}
                className="px-2 py-1 rounded-md bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-[11px] font-semibold text-stone-700 dark:text-stone-300"
                title="Kecepatan bicara"
              >
                {voiceSpeed === 'slow' ? '0.8× Lambat' : '1.0× Normal'}
              </button>
              <button
                type="button"
                onClick={onToggleMute}
                className="ml-auto p-1.5 rounded-md bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300"
                title={voiceEnabled ? 'Matikan suara' : 'Nyalakan suara'}
                aria-label={voiceEnabled ? 'Matikan suara' : 'Nyalakan suara'}
              >
                {voiceEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-stone-400" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
