import { DifficultyLevel, OptionKey, PGQuestion, UraianQuestion } from '../types';

export type PGTuple = [
  soal: string,
  A: string,
  B: string,
  C: string,
  D: string,
  kunci: OptionKey,
  pembahasan: string,
  level: DifficultyLevel,
  indikator?: string,
];

export type UraianTuple = [
  soal: string,
  kunci: string,
  pedoman?: string,
  skor?: number,
  garis?: number,
  tipeTulisUlang?: boolean,
];

export function buildPG(prefix: string, defaultIndikator: string, rows: PGTuple[]): PGQuestion[] {
  return rows.map((row, idx) => ({
    id: `${prefix}-pg-${idx + 1}`,
    indikator: row[8] || defaultIndikator,
    soal: row[0],
    pilihan: {
      A: row[1],
      B: row[2],
      C: row[3],
      D: row[4],
    },
    kunci: row[5],
    pembahasan: row[6],
    level: row[7],
  }));
}

export function buildUraian(prefix: string, defaultIndikator: string, rows: UraianTuple[]): UraianQuestion[] {
  return rows.map((row, idx) => ({
    id: `${prefix}-ur-${idx + 1}`,
    indikator: defaultIndikator,
    soal: row[0],
    kunci: row[1],
    pedoman: row[2] || 'Skor penuh bila jawaban memuat poin inti yang benar dan kalimat jelas; setengah skor bila sebagian benar.',
    skor: row[3] ?? 10,
    garis: row[4] ?? (idx < 6 ? 3 : 4),
    tipeTulisUlang: row[5] ?? idx < 7,
  }));
}

export function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed + 1) * 9301 + 49297;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
