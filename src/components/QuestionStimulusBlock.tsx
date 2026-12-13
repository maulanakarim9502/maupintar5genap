import { StimulusImage, TableBlock } from '../types';

interface QuestionStimulusBlockProps {
  stimulusTeks?: string;
  stimulusTabel?: TableBlock;
  stimulusGambar?: StimulusImage;
  compact?: boolean;
}

export function QuestionStimulusBlock({
  stimulusTeks,
  stimulusTabel,
  stimulusGambar,
  compact = false,
}: QuestionStimulusBlockProps) {
  if (!stimulusTeks && !stimulusTabel && !stimulusGambar) return null;

  return (
    <div className="space-y-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/90 dark:bg-stone-800/50 p-3.5 sm:p-4 text-xs sm:text-sm">
      {stimulusTeks && (
        <div className="space-y-1">
          <div className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
            Bacaan / Kutipan Soal
          </div>
          <p className="text-stone-800 dark:text-stone-200 leading-relaxed whitespace-pre-line">
            {stimulusTeks}
          </p>
        </div>
      )}

      {stimulusGambar && (
        <figure className="space-y-1.5">
          <img
            src={stimulusGambar.file}
            alt={stimulusGambar.alt}
            referrerPolicy="no-referrer"
            className={`mx-auto rounded-lg object-contain border border-stone-200 dark:border-stone-700 bg-white ${
              compact ? 'max-w-[260px] max-h-44' : 'max-w-xs sm:max-w-sm max-h-52'
            }`}
          />
          {stimulusGambar.caption && (
            <figcaption className="text-[11px] text-stone-600 dark:text-stone-400 text-center">
              {stimulusGambar.caption}
            </figcaption>
          )}
        </figure>
      )}

      {stimulusTabel && (
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-stone-900 dark:text-stone-100">
            {stimulusTabel.judul}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900">
              <thead>
                <tr className="bg-stone-100 dark:bg-stone-800 text-left">
                  {stimulusTabel.kolom.map((k, ki) => (
                    <th key={ki} className="border border-stone-300 dark:border-stone-700 px-2.5 py-1.5 font-bold">
                      {k}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stimulusTabel.baris.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci} className="border border-stone-300 dark:border-stone-700 px-2.5 py-1.5 tabular-nums">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
