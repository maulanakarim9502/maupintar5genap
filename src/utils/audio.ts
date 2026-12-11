let audioCtx: AudioContext | null = null;

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playBlockClick(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(340, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(190, ctx.currentTime + 0.045);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.055);
  } catch {
    // ignore audio block
  }
}

export function playAlertBeep(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.setValueAtTime(390, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.09, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.34);
  } catch {
    // ignore
  }
}

export function playSuccessChime(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = ctx.currentTime + i * 0.09;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  } catch {
    // ignore
  }
}

export function pickIndonesianVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const exactId = voices.find((v) => v.lang.toLowerCase() === 'id-id' && /google|gadis|ardi|damayanti/i.test(v.name));
  if (exactId) return exactId;
  const anyId = voices.find((v) => v.lang.toLowerCase().startsWith('id'));
  if (anyId) return anyId;
  const ms = voices.find((v) => v.lang.toLowerCase().startsWith('ms'));
  return ms ?? voices[0];
}

export function stopSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakLine(
  text: string,
  options: {
    speed: 'slow' | 'normal';
    emosi?: 'ceria' | 'tenang' | 'penasaran' | 'semangat' | 'lembut';
    onEnd?: () => void;
    onError?: () => void;
  },
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options.onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'id-ID';
  const voice = pickIndonesianVoice();
  if (voice) utter.voice = voice;

  const baseRate = options.speed === 'slow' ? 0.84 : 0.99;
  const emotionTune: Record<string, { pitch: number; rateOffset: number }> = {
    ceria: { pitch: 1.32, rateOffset: 0.03 },
    semangat: { pitch: 1.38, rateOffset: 0.05 },
    penasaran: { pitch: 1.28, rateOffset: 0 },
    tenang: { pitch: 1.2, rateOffset: -0.04 },
    lembut: { pitch: 1.18, rateOffset: -0.06 },
  };
  const tune = emotionTune[options.emosi ?? 'ceria'];
  utter.pitch = tune.pitch;
  utter.rate = Math.max(0.7, Math.min(1.3, baseRate + tune.rateOffset));
  utter.volume = 1;

  utter.onend = () => options.onEnd?.();
  utter.onerror = () => options.onError?.();
  window.speechSynthesis.speak(utter);
}
