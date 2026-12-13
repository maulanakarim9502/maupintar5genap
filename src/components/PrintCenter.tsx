import { useEffect, useState } from 'react';
import { Printer, CheckSquare, Square, FileText, ArrowLeft, BookOpen, Lock } from 'lucide-react';
import { KURIKULUM } from '../data/kurikulum';
import { loadSubjectData } from '../data/loader';
import { StimulusImage, SubBabData, TableBlock } from '../types';
import {
  JENJANG,
  KURIKULUM as KURIKULUM_LABEL,
  LOGO_URL,
  NAMA_APLIKASI,
  NAMA_LEMBAGA,
  SLOGAN_LEMBAGA,
} from '../config';
import { stopSpeech } from '../utils/audio';

type PrintKind = 'materi' | 'pilgan' | 'uraian' | 'paket';

interface PrintCenterProps {
  initialMapelId?: string;
  initialSubBabId?: string;
  onLockPrint?: () => void;
  onBack: () => void;
}

function PrintQuestionStimulus({
  stimulusTeks,
  stimulusTabel,
  stimulusGambar,
}: {
  stimulusTeks?: string;
  stimulusTabel?: TableBlock;
  stimulusGambar?: StimulusImage;
}) {
  if (!stimulusTeks && !stimulusTabel && !stimulusGambar) return null;
  return (
    <div style={{ border: '0.8pt solid #555', padding: '5pt 7pt', margin: '3pt 0 5pt 0', backgroundColor: '#fafafa' }}>
      {stimulusTeks && (
        <div style={{ fontSize: '10pt', marginBottom: stimulusTabel || stimulusGambar ? '4pt' : 0, whiteSpace: 'pre-line' }}>
          <strong>Bacaan:</strong> {stimulusTeks}
        </div>
      )}
      {stimulusGambar && (
        <div style={{ textAlign: 'center', margin: '4pt 0' }}>
          <img
            src={stimulusGambar.file}
            alt={stimulusGambar.alt}
            style={{ maxWidth: '75mm', maxHeight: '48mm', objectFit: 'contain', border: '0.5pt solid #888', display: 'inline-block' }}
          />
          {stimulusGambar.caption && (
            <div style={{ fontSize: '8.5pt', fontStyle: 'italic', marginTop: '2pt' }}>{stimulusGambar.caption}</div>
          )}
        </div>
      )}
      {stimulusTabel && (
        <div style={{ marginTop: '3pt' }}>
          <div style={{ fontSize: '9.5pt', fontWeight: 700, marginBottom: '2pt' }}>{stimulusTabel.judul}</div>
          <table>
            <thead>
              <tr>
                {stimulusTabel.kolom.map((k, ki) => (
                  <th key={ki}>{k}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stimulusTabel.baris.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function PrintCenter({ initialMapelId, initialSubBabId, onLockPrint, onBack }: PrintCenterProps) {
  const [mapelId, setMapelId] = useState(initialMapelId || 'pai');
  const [loadedMapel, setLoadedMapel] = useState<Record<string, SubBabData>>({});
  const [selectedIds, setSelectedIds] = useState<string[]>(initialSubBabId ? [initialSubBabId] : []);
  const [printKind, setPrintKind] = useState<PrintKind>('paket');
  const [includeKeys, setIncludeKeys] = useState(false);
  const [includeRewriteSheet, setIncludeRewriteSheet] = useState(true);
  const [schoolName, setSchoolName] = useState(NAMA_LEMBAGA);
  const [loading, setLoading] = useState(false);

  const currentSubject = KURIKULUM.find((s) => s.id === mapelId) ?? KURIKULUM[0];

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadSubjectData(mapelId).then((data) => {
      if (!active) return;
      setLoadedMapel(data);
      const keys = Object.keys(data);
      setSelectedIds((prev) => {
        const valid = prev.filter((id) => keys.includes(id));
        return valid.length > 0 ? valid : keys.slice(0, 1);
      });
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [mapelId]);

  const allSubBabIds = currentSubject.bab.flatMap((b) => b.subBabs.map((s) => s.id));
  const selectedDocs: SubBabData[] = allSubBabIds
    .filter((id) => selectedIds.includes(id))
    .map((id) => loadedMapel[id])
    .filter(Boolean);

  function toggleId(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function selectAll() {
    setSelectedIds(allSubBabIds);
  }

  function handlePrint() {
    stopSpeech();
    setTimeout(() => {
      window.print();
    }, 100);
  }

  return (
    <div className="space-y-6">
      {/* Control Panel (hidden during print) */}
      <div className="no-print rounded-xl bg-white dark:bg-stone-900 board-card p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="p-2.5 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-100"
              aria-label="Kembali"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-extrabold text-stone-900 dark:text-stone-100">
                Pusat Cetak Guru (A4 · Times New Roman 11 pt)
              </h1>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Area terverifikasi sandi guru · Tema game dimatikan otomatis saat cetak (hemat tinta)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {onLockPrint && (
              <button
                type="button"
                onClick={onLockPrint}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-100 dark:bg-stone-800 hover:bg-red-50 dark:hover:bg-red-950/40 text-stone-800 dark:text-stone-200 text-xs font-bold whitespace-nowrap"
              >
                <Lock className="w-3.5 h-3.5 text-amber-600" />
                <span>Kunci Mode Cetak</span>
              </button>
            )}
            <button
              type="button"
              disabled={selectedDocs.length === 0}
              onClick={handlePrint}
              className="btn-block inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 text-white text-sm font-bold whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Simpan PDF (A4)</span>
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="print-mapel" className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
              1. Pilih Mata Pelajaran
            </label>
            <select
              id="print-mapel"
              value={mapelId}
              onChange={(e) => setMapelId(e.target.value)}
              className="w-full h-11 rounded-lg border-2 border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950 px-3 text-sm text-stone-900 dark:text-stone-100"
            >
              {KURIKULUM.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama} ({s.bab.length} bab)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="print-kind" className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
              2. Jenis Dokumen Cetak
            </label>
            <select
              id="print-kind"
              value={printKind}
              onChange={(e) => setPrintKind(e.target.value as PrintKind)}
              className="w-full h-11 rounded-lg border-2 border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950 px-3 text-sm text-stone-900 dark:text-stone-100"
            >
              <option value="paket">Paket Belajar Hafalan (Materi + Uraian)</option>
              <option value="materi">Materi Bacaan Lengkap</option>
              <option value="pilgan">Soal Pilihan Ganda (20 soal/bab)</option>
              <option value="uraian">Soal Uraian (10 soal/bab + garis)</option>
            </select>
          </div>

          <div>
            <label htmlFor="print-school" className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
              3. Nama Sekolah / Lembaga (Kop)
            </label>
            <input
              id="print-school"
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              className="w-full h-11 rounded-lg border-2 border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950 px-3 text-sm text-stone-900 dark:text-stone-100"
            />
          </div>
        </div>

        {/* Chapter multi-select */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold text-stone-700 dark:text-stone-300">
              Pilih Bab ({selectedIds.length} dari {allSubBabIds.length} dipilih)
            </span>
            <div className="flex items-center gap-3 text-xs">
              <button type="button" onClick={selectAll} className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">
                Pilih Semua Bab
              </button>
              <button type="button" onClick={() => setSelectedIds([])} className="font-semibold text-stone-500 hover:underline">
                Kosongkan
              </button>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {currentSubject.bab.map((b) =>
              b.subBabs.map((sb) => {
                const checked = selectedIds.includes(sb.id);
                return (
                  <button
                    key={sb.id}
                    type="button"
                    onClick={() => toggleId(sb.id)}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-left text-xs transition-colors ${
                      checked
                        ? 'border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-stone-900 dark:text-stone-100 font-semibold'
                        : 'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/40 text-stone-600 dark:text-stone-300'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                    )}
                    <span>
                      Bab {b.babNo}: {b.judul}
                    </span>
                  </button>
                );
              }),
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 pt-2 border-t border-stone-200 dark:border-stone-800 text-sm">
          {printKind !== 'materi' && (
            <label className="inline-flex items-center gap-2 cursor-pointer text-stone-800 dark:text-stone-200">
              <input
                type="checkbox"
                checked={includeKeys}
                onChange={(e) => setIncludeKeys(e.target.checked)}
                className="w-4 h-4 accent-emerald-700"
              />
              <span>Sertakan Kunci Jawaban (halaman terpisah khusus guru)</span>
            </label>
          )}
          {printKind === 'paket' && (
            <label className="inline-flex items-center gap-2 cursor-pointer text-stone-800 dark:text-stone-200">
              <input
                type="checkbox"
                checked={includeRewriteSheet}
                onChange={(e) => setIncludeRewriteSheet(e.target.checked)}
                className="w-4 h-4 accent-emerald-700"
              />
              <span>Sertakan Lembar "Tulis Ulang Materi" (bergaris + kata kunci)</span>
            </label>
          )}
        </div>
      </div>

      {/* Live A4 Preview Sheet */}
      {loading ? (
        <div className="no-print text-center py-12 text-sm text-stone-500">Memuat data cetak...</div>
      ) : selectedDocs.length === 0 ? (
        <div className="no-print rounded-xl bg-white dark:bg-stone-900 board-card p-10 text-center text-stone-500">
          <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Pilih minimal satu bab di atas untuk melihat pratinjau A4.</p>
        </div>
      ) : (
        <div className="print-sheet-wrapper mx-auto max-w-[210mm] bg-white border border-stone-300 shadow-lg p-6 sm:p-[18mm]">
          <div className="no-print flex items-center justify-between text-xs text-stone-500 pb-3 mb-4 border-b border-dashed border-stone-300">
            <span className="inline-flex items-center gap-1.5 font-sans">
              <BookOpen className="w-3.5 h-3.5" /> Pratinjau Kertas A4 Potret · Times New Roman 11 pt
            </span>
            <span className="font-sans">Tip: Di dialog cetak browser, pilih "Simpan sebagai PDF" &amp; ukuran A4</span>
          </div>

          {/* Live Screen Preview Watermark */}
          <div className="print-preview-watermark" aria-hidden="true">
            <img
              src={LOGO_URL}
              alt=""
              style={{ width: '170pt', height: '170pt', objectFit: 'contain', opacity: 0.075 }}
            />
            <div
              style={{
                fontSize: '9pt',
                fontWeight: 700,
                letterSpacing: '0.16em',
                color: '#000',
                opacity: 0.085,
                transform: 'rotate(-20deg)',
                marginTop: '6pt',
              }}
            >
              DOKUMEN ASLI · {NAMA_LEMBAGA.toUpperCase()} · DILARANG MENGGANDAKAN
            </div>
          </div>

          {/* Repeating Fixed Watermark on Every Printed A4 Page */}
          <div className="print-watermark-fixed" aria-hidden="true">
            <img
              src={LOGO_URL}
              alt=""
              style={{ width: '190pt', height: '190pt', objectFit: 'contain', opacity: 0.085 }}
            />
            <div
              style={{
                fontSize: '10pt',
                fontWeight: 700,
                letterSpacing: '0.18em',
                color: '#000',
                opacity: 0.09,
                transform: 'rotate(-22deg)',
                marginTop: '10pt',
                textAlign: 'center',
              }}
            >
              DOKUMEN ASLI · {NAMA_LEMBAGA.toUpperCase()} · DILARANG MENGGANDAKAN
            </div>
          </div>

          <div className="print-document print-document-layer">
            {selectedDocs.map((doc, docIdx) => (
              <div key={doc.id} className={docIdx > 0 ? 'page-break-before' : ''}>
                {/* Kop Dokumen Resmi dengan Logo Anti-Plagiasi */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12pt', borderBottom: '2.5px solid #000', paddingBottom: '6pt', marginBottom: '10pt' }}>
                  <img src={LOGO_URL} alt={NAMA_LEMBAGA} style={{ width: '48pt', height: '48pt', objectFit: 'contain' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '12pt', fontWeight: 700, textTransform: 'uppercase' }}>{schoolName}</div>
                    <div style={{ fontSize: '9.5pt' }}>
                      {NAMA_APLIKASI} — {JENJANG} · {KURIKULUM_LABEL}
                    </div>
                    <div style={{ fontSize: '9pt' }}>
                      {doc.modulPorong} · Bab {doc.babNo}: {doc.babJudul}
                    </div>
                  </div>
                  <div style={{ border: '1px solid #000', padding: '3pt 6pt', textAlign: 'center', fontSize: '8pt', fontWeight: 700, lineHeight: 1.2 }}>
                    <div>DOKUMEN ASLI</div>
                    <div>ANTI-PLAGIASI</div>
                  </div>
                </div>

                {/* Paket Cover & Identitas Modul SIBER + Dimensi P5 */}
                {printKind === 'paket' && (
                  <div className="avoid-break" style={{ marginBottom: '12pt', padding: '9pt', border: '1.5px solid #000' }}>
                    <h1 style={{ textAlign: 'center', margin: '0 0 3pt 0' }}>
                      MODUL PENDAMPING BELAJAR (GAYA SIBER) — BAB {doc.babNo}: {doc.babJudul.toUpperCase()}
                    </h1>
                    <p style={{ textAlign: 'center', fontSize: '9.5pt', margin: '0 0 6pt 0' }}>
                      Metode Belajar: Baca Artikel → Pahami Inti → Hafalkan → Tulis Ulang → Uji Kompetensi Mandiri
                    </p>
                    {doc.aktivitasSiber && doc.aktivitasSiber.profilP5.length > 0 && (
                      <div style={{ fontSize: '9.5pt', borderTop: '1px solid #000', borderBottom: '1px solid #000', padding: '3pt 4pt', marginBottom: '6pt' }}>
                        <strong>Dimensi Profil Pelajar Pancasila (P5):</strong> {doc.aktivitasSiber.profilP5.join(' · ')}
                      </div>
                    )}
                    <table>
                      <thead>
                        <tr>
                          <th style={{ width: '26%' }}>Sub Bab</th>
                          <th style={{ width: '37%' }}>Capaian Pembelajaran (CP)</th>
                          <th style={{ width: '37%' }}>Tujuan Pembelajaran (ATP)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>{doc.subBabJudul}</td>
                          <td>{doc.cp.join(' ')}</td>
                          <td>{doc.atp.join(' ')}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Identity Header for worksheets */}
                {(printKind === 'pilgan' || printKind === 'uraian') && (
                  <table style={{ marginBottom: '10pt' }}>
                    <tbody>
                      <tr>
                        <td style={{ width: '50%' }}>Nama Siswa: ...........................................</td>
                        <td style={{ width: '25%' }}>Kelas: ..............</td>
                        <td style={{ width: '25%' }}>Nilai: ..............</td>
                      </tr>
                      <tr>
                        <td>Bab: Bab {doc.babNo} — {doc.babJudul}</td>
                        <td colSpan={2}>Hari / Tanggal: .......................................</td>
                      </tr>
                    </tbody>
                  </table>
                )}

                {/* MATERI SECTION */}
                {(printKind === 'materi' || printKind === 'paket') && (
                  <div>
                    <h1>Bab {doc.babNo}: {doc.babJudul}</h1>
                    <p style={{ fontStyle: 'italic', fontSize: '10pt' }}>Sub Bab: {doc.subBabJudul}</p>

                    {doc.artikelPemahaman && (
                      <div className="avoid-break" style={{ border: '1px solid #000', padding: '7pt 9pt', margin: '8pt 0' }}>
                        <strong>{doc.artikelPemahaman.judul.toUpperCase()}</strong>
                        {doc.artikelPemahaman.paragraf.map((para, pi) => (
                          <p key={pi} style={{ margin: '3pt 0 0 0' }}>{para}</p>
                        ))}
                      </div>
                    )}

                    <div className="avoid-break" style={{ border: '1px solid #000', padding: '7pt 9pt', margin: '8pt 0', backgroundColor: '#f7f7f7' }}>
                      <strong>PENGERTIAN:</strong>
                      <p style={{ margin: '3pt 0 0 0' }}>{doc.pengertian}</p>
                    </div>

                    <div className="avoid-break" style={{ margin: '6pt 0' }}>
                      <strong>Contoh Nyata (Rumah, Sekolah, Sidoarjo/Porong):</strong>
                      <ol style={{ margin: '3pt 0 6pt 18pt', padding: 0 }}>
                        {doc.contoh.map((c, i) => (
                          <li key={i} style={{ marginBottom: '2pt' }}>{c}</li>
                        ))}
                      </ol>
                    </div>

                    {doc.penjelasan.map((sec, i) => (
                      <div key={i} className="avoid-break">
                        <h2>{sec.judul}</h2>
                        {sec.paragraf.map((p, pi) => (
                          <p key={pi}>{p}</p>
                        ))}
                        {sec.poin && (
                          <ul style={{ margin: '2pt 0 6pt 18pt', padding: 0 }}>
                            {sec.poin.map((pt, pti) => (
                              <li key={pti} style={{ marginBottom: '2pt' }}>{pt}</li>
                            ))}
                          </ul>
                        )}
                        {sec.rumus && (
                          <div style={{ border: '1px solid #000', padding: '5pt 8pt', margin: '4pt 0' }}>
                            {sec.rumus.map((r, ri) => (
                              <div key={ri} style={{ fontWeight: 700 }}>{r}</div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}

                    {doc.tabel?.map((tb, ti) => (
                      <div key={ti} className="avoid-break">
                        <h3>{tb.judul}</h3>
                        <table>
                          <thead>
                            <tr>
                              {tb.kolom.map((k, ki) => (
                                <th key={ki}>{k}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {tb.baris.map((row, ri) => (
                              <tr key={ri}>
                                {row.map((cell, ci) => (
                                  <td key={ci}>{cell}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ))}

                    {doc.kosakata.length > 0 && (
                      <div className="avoid-break">
                        <h3>Kata Kunci / Kosakata Penting</h3>
                        <table>
                          <thead>
                            <tr>
                              <th style={{ width: '24%' }}>Istilah</th>
                              <th style={{ width: '40%' }}>Arti Sederhana</th>
                              <th style={{ width: '36%' }}>Contoh Kalimat</th>
                            </tr>
                          </thead>
                          <tbody>
                            {doc.kosakata.map((k, ki) => (
                              <tr key={ki}>
                                <td><strong>{k.istilah}</strong></td>
                                <td>{k.arti}</td>
                                <td>{k.contoh}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {doc.gambar?.filter((g) => g.file).map((img) => (
                      <div key={img.id} className="avoid-break" style={{ border: '0.8pt solid #888', padding: '6pt', margin: '8pt 0', textAlign: 'center' }}>
                        <img
                          src={img.file!}
                          alt={img.alt}
                          style={{ maxWidth: '85mm', maxHeight: '55mm', objectFit: 'contain', display: 'inline-block', border: '0.5pt solid #aaa' }}
                        />
                        <div style={{ fontSize: '8.5pt', fontStyle: 'italic', marginTop: '3pt' }}>
                          {img.caption} — <em>© {NAMA_LEMBAGA}</em>
                        </div>
                      </div>
                    ))}

                    <div className="avoid-break" style={{ border: '1.5px solid #000', padding: '7pt 10pt', margin: '10pt 0' }}>
                      <strong>KOTAK HAFALKAN (Poin Inti untuk Ditulis Ulang):</strong>
                      <ol style={{ margin: '4pt 0 0 18pt', padding: 0 }}>
                        {doc.hafalkan.map((h, hi) => (
                          <li key={hi} style={{ marginBottom: '2pt' }}>{h}</li>
                        ))}
                      </ol>
                    </div>

                    {doc.aktivitasSiber && (
                      <div className="avoid-break" style={{ border: '1px solid #000', padding: '7pt 9pt', margin: '8pt 0' }}>
                        <strong>AKTIVITAS SISWA (TUGAS MANDIRI &amp; KELOMPOK):</strong>
                        <ol style={{ margin: '3pt 0 4pt 18pt', padding: 0 }}>
                          {doc.aktivitasSiber.tugasMandiri.map((t, ti) => (
                            <li key={ti} style={{ marginBottom: '2pt' }}>{t}</li>
                          ))}
                        </ol>
                        <p style={{ margin: '3pt 0 0 0', fontSize: '10pt' }}>
                          <strong>Tugas Kelompok:</strong> {doc.aktivitasSiber.tugasKelompok}
                        </p>
                      </div>
                    )}

                    <div className="avoid-break">
                      <h3>Rangkuman</h3>
                      <ul style={{ margin: '2pt 0 6pt 18pt', padding: 0 }}>
                        {doc.rangkuman.map((r, ri) => (
                          <li key={ri}>{r}</li>
                        ))}
                      </ul>
                      <p style={{ fontSize: '9.5pt', marginTop: '6pt' }}>
                        <strong>Tahukah Kamu?</strong> {doc.tahukahKamu}
                      </p>
                      <p style={{ fontSize: '9pt', color: '#222', borderTop: '1px solid #888', paddingTop: '4pt' }}>
                        <strong>Sumber:</strong> {doc.sumber.map((s) => `${s.judul} (${s.penerbit}, ${s.tahun}${s.halaman ? `, ${s.halaman}` : ''})`).join('; ')}. · {doc.modulPorong}.
                      </p>
                    </div>
                  </div>
                )}

                {/* LEMBAR TULIS ULANG MATERI (Paket Hafalan) */}
                {printKind === 'paket' && includeRewriteSheet && (
                  <div className="page-break-before">
                    <h1>LEMBAR TULIS ULANG MATERI (HAFALAN)</h1>
                    <p style={{ fontSize: '10pt' }}>
                      <strong>Petunjuk:</strong> Tutup halaman materi! Tuliskan kembali pengertian, contoh, dan poin hafalan <strong>Bab {doc.babNo}: {doc.babJudul}</strong> dengan kata-katamu sendiri.
                    </p>
                    <p style={{ fontSize: '10pt', border: '1px solid #000', padding: '5pt 8pt', marginBottom: '10pt' }}>
                      <strong>Daftar Kata Kunci:</strong> {doc.kosakata.map((k) => k.istilah).join(' · ')}
                    </p>
                    <table style={{ marginBottom: '8pt' }}>
                      <tbody>
                        <tr>
                          <td>Nama: .........................................</td>
                          <td>Kelas: ...........</td>
                          <td>Tanggal: ..........................</td>
                        </tr>
                      </tbody>
                    </table>
                    {Array.from({ length: 22 }).map((_, li) => (
                      <span key={li} className="answer-line" />
                    ))}
                  </div>
                )}

                {/* PILIHAN GANDA */}
                {printKind === 'pilgan' && (
                  <div>
                    <h1>LATIHAN SOAL PILIHAN GANDA — BAB {doc.babNo}: {doc.babJudul}</h1>
                    <p style={{ fontSize: '10pt', fontStyle: 'italic', marginBottom: '8pt' }}>
                      Berilah tanda silang (X) pada huruf A, B, C, atau D di depan jawaban yang paling benar! (20 Soal)
                    </p>
                    {doc.pilgan.map((q, qi) => (
                      <div key={q.id} className="avoid-break" style={{ marginBottom: '7pt' }}>
                        <PrintQuestionStimulus
                          stimulusTeks={q.stimulusTeks}
                          stimulusTabel={q.stimulusTabel}
                          stimulusGambar={q.stimulusGambar}
                        />
                        <div><strong>{qi + 1}.</strong> {q.soal}</div>
                        <div style={{ paddingLeft: '16pt', marginTop: '2pt' }}>
                          <div>A. {q.pilihan.A}</div>
                          <div>B. {q.pilihan.B}</div>
                          <div>C. {q.pilihan.C}</div>
                          <div>D. {q.pilihan.D}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* URAIAN */}
                {(printKind === 'uraian' || printKind === 'paket') && (
                  <div className={printKind === 'paket' ? 'page-break-before' : ''}>
                    <h1>SOAL URAIAN (TULIS ULANG &amp; PENALARAN) — BAB {doc.babNo}: {doc.babJudul}</h1>
                    <p style={{ fontSize: '10pt', fontStyle: 'italic', marginBottom: '8pt' }}>
                      Jawablah pertanyaan berikut dengan kalimat yang jelas dan rapi! (10 Soal · Total Skor: 100)
                    </p>
                    {printKind === 'paket' && (
                      <table style={{ marginBottom: '10pt' }}>
                        <tbody>
                          <tr>
                            <td>Nama: .........................................</td>
                            <td>Kelas: ...........</td>
                            <td>Skor: ........... / 100</td>
                          </tr>
                        </tbody>
                      </table>
                    )}
                    {doc.uraian.map((u, ui) => (
                      <div key={u.id} className="avoid-break" style={{ marginBottom: '10pt' }}>
                        <PrintQuestionStimulus
                          stimulusTeks={u.stimulusTeks}
                          stimulusTabel={u.stimulusTabel}
                          stimulusGambar={u.stimulusGambar}
                        />
                        <div>
                          <strong>{ui + 1}.</strong> {u.soal} <span style={{ fontSize: '9.5pt' }}>(Skor: {u.skor})</span>
                        </div>
                        {Array.from({ length: u.garis }).map((_, gi) => (
                          <span key={gi} className="answer-line" />
                        ))}
                      </div>
                    ))}
                    {doc.aktivitasSiber && (
                      <div className="avoid-break" style={{ border: '1px dashed #000', padding: '6pt 8pt', marginTop: '8pt', fontSize: '10pt' }}>
                        <div><strong>Perbaikan (Remedial):</strong> {doc.aktivitasSiber.perbaikan}</div>
                        <div style={{ marginTop: '3pt' }}><strong>Pengayaan:</strong> {doc.aktivitasSiber.pengayaan}</div>
                      </div>
                    )}
                  </div>
                )}

                {/* Copyright Anti-Plagiasi Footer */}
                <div
                  className="avoid-break"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8pt',
                    marginTop: '12pt',
                    paddingTop: '5pt',
                    borderTop: '1.5px solid #000',
                    fontSize: '8.5pt',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6pt' }}>
                    <img src={LOGO_URL} alt="" style={{ width: '16pt', height: '16pt', objectFit: 'contain' }} />
                    <span>
                      <strong>© {NAMA_LEMBAGA}</strong> — {SLOGAN_LEMBAGA} · Dokumen resmi khusus siswa {schoolName}
                    </span>
                  </div>
                  <span style={{ fontWeight: 700 }}>Dilarang menggandakan tanpa izin</span>
                </div>
              </div>
            ))}

            {/* SEPARATE TEACHER ANSWER KEY PAGES */}
            {includeKeys && printKind === 'pilgan' && (
              <div className="page-break-before">
                <h1>KUNCI JAWABAN &amp; PEMBAHASAN PILIHAN GANDA (KHUSUS GURU)</h1>
                {selectedDocs.map((doc) => (
                  <div key={doc.id} style={{ marginBottom: '14pt' }}>
                    <h2>Bab {doc.babNo}: {doc.babJudul}</h2>
                    <table>
                      <thead>
                        <tr>
                          <th style={{ width: '7%' }}>No</th>
                          <th style={{ width: '9%' }}>Kunci</th>
                          <th style={{ width: '12%' }}>Level</th>
                          <th>Pembahasan Singkat</th>
                        </tr>
                      </thead>
                      <tbody>
                        {doc.pilgan.map((q, qi) => (
                          <tr key={q.id}>
                            <td>{qi + 1}</td>
                            <td><strong>{q.kunci}</strong></td>
                            <td>{q.level}</td>
                            <td>{q.pembahasan}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            )}

            {includeKeys && (printKind === 'uraian' || printKind === 'paket') && (
              <div className="page-break-before">
                <h1>KUNCI JAWABAN &amp; PEDOMAN PENSKORAN URAIAN (KHUSUS GURU)</h1>
                {selectedDocs.map((doc) => (
                  <div key={doc.id} style={{ marginBottom: '14pt' }}>
                    <h2>Bab {doc.babNo}: {doc.babJudul}</h2>
                    <table>
                      <thead>
                        <tr>
                          <th style={{ width: '6%' }}>No</th>
                          <th style={{ width: '50%' }}>Kunci Jawaban</th>
                          <th style={{ width: '34%' }}>Pedoman Penskoran</th>
                          <th style={{ width: '10%' }}>Skor</th>
                        </tr>
                      </thead>
                      <tbody>
                        {doc.uraian.map((u, ui) => (
                          <tr key={u.id}>
                            <td>{ui + 1}</td>
                            <td>{u.kunci}</td>
                            <td>{u.pedoman}</td>
                            <td>{u.skor}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
