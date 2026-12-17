import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { KURIKULUM } from '../src/data/kurikulum.ts';
import { loadAllSubjectsData, loadSubjectData } from '../src/data/loader.ts';

const EXPECTED_SECRET_HASH = '19834cfcb1c54c271663b2f6269b26115b47b8b4844e7eff7221941d4f435048';
const SECRET_SALT = 'dbk_porong_v1:';

const errors = [];
const warnings = [];

function checkSecretLeak(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const tokens = content.match(/[a-z0-9]{8,14}/gi) || [];
  const seen = new Set();
  for (const token of tokens) {
    const lower = token.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    const digest = crypto.createHash('sha256').update(SECRET_SALT + token).digest('hex');
    if (digest === EXPECTED_SECRET_HASH) {
      errors.push(`[SECURITY] Plaintext teacher password detected in ${filePath}`);
      return;
    }
  }
}

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else if (/\.(ts|tsx|js|mjs|html|md|json|css)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const PLACEHOLDER_REGEX = /\b(lorem ipsum|TODO|TBD|placeholder|soal contoh \d+)\b/i;

async function main() {
  // 1. Verify curriculum metadata links to every sub-bab in loader
  let expectedSubBabCount = 0;
  for (const mapel of KURIKULUM) {
    const dict = await loadSubjectData(mapel.id);
    for (const bab of mapel.bab) {
      for (const sb of bab.subBabs) {
        expectedSubBabCount++;
        if (!dict[sb.id]) {
          errors.push(`[MISSING] Sub-bab ${sb.id} (${mapel.id}) listed in kurikulum.ts but missing from loader`);
        }
      }
    }
  }

  const allSubBabs = await loadAllSubjectsData();
  let totalPG = 0;
  let totalUraian = 0;

  for (const sb of allSubBabs) {
    const label = `${sb.mapelId}/${sb.id}`;

    // Required material fields
    if (!sb.pengertian || sb.pengertian.trim().length < 20) {
      errors.push(`[MATERI] ${label}: pengertian kosong atau terlalu singkat`);
    }
    if (!Array.isArray(sb.contoh) || sb.contoh.length < 3) {
      errors.push(`[MATERI] ${label}: contoh harus minimal 3 (ditemukan ${sb.contoh?.length ?? 0})`);
    }
    if (!Array.isArray(sb.hafalkan) || sb.hafalkan.length < 5) {
      warnings.push(`[MATERI] ${label}: hafalkan < 5 item (${sb.hafalkan?.length ?? 0})`);
    }
    if (!Array.isArray(sb.rangkuman) || sb.rangkuman.length < 1) {
      errors.push(`[MATERI] ${label}: rangkuman kosong`);
    }
    if (!Array.isArray(sb.sumber) || sb.sumber.length < 1) {
      errors.push(`[MATERI] ${label}: sumber kosong`);
    }
    if (!Array.isArray(sb.cp) || sb.cp.length < 1) {
      errors.push(`[MATERI] ${label}: cp kosong`);
    }
    if (!Array.isArray(sb.atp) || sb.atp.length < 1) {
      errors.push(`[MATERI] ${label}: atp kosong`);
    }
    if (!sb.modulPorong || !sb.modulPorong.trim()) {
      errors.push(`[MATERI] ${label}: modulPorong kosong`);
    }
    if (!sb.suaraPengantar || sb.suaraPengantar.trim().length < 15) {
      errors.push(`[MATERI] ${label}: suaraPengantar kosong atau terlalu singkat`);
    }
    if (!Array.isArray(sb.penjelasan) || sb.penjelasan.length < 2) {
      errors.push(`[MATERI] ${label}: penjelasan wajib minimal 2 bagian terstruktur (ditemukan ${sb.penjelasan?.length ?? 0})`);
    }
    if (!Array.isArray(sb.gambar) || sb.gambar.length < 1) {
      errors.push(`[MATERI] ${label}: wajib memiliki minimal 1 gambar/diagram`);
    } else {
      let hasValidFile = false;
      for (const g of sb.gambar) {
        if (g.file) {
          const cleanPath = g.file.replace(/^\/+/, '');
          const publicCandidate = path.join('public', cleanPath);
          if (!fs.existsSync(cleanPath) && !fs.existsSync(publicCandidate)) {
            errors.push(`[GAMBAR] ${label}: file gambar tidak ditemukan di disk (${g.file})`);
          } else {
            hasValidFile = true;
          }
        }
      }
      if (!hasValidFile) {
        errors.push(`[GAMBAR] ${label}: semua gambar masih bernilai null (belum terhubung file ilustrasi/diagram)`);
      }
    }
    if (!Array.isArray(sb.tabel) || sb.tabel.length < 1) {
      errors.push(`[MATERI] ${label}: wajib memiliki minimal 1 tabel terstruktur agar mudah dipelajari`);
    }
    if (!sb.artikelPemahaman || !Array.isArray(sb.artikelPemahaman.paragraf) || sb.artikelPemahaman.paragraf.length < 1) {
      errors.push(`[MATERI] ${label}: wajib memiliki artikelPemahaman bacaan`);
    }

    // PG validation
    const pgList = sb.pilgan || [];
    totalPG += pgList.length;
    if (pgList.length !== 20) {
      errors.push(`[PG] ${label}: harus tepat 20 soal PG (ditemukan ${pgList.length})`);
    }

    const keyCounts = { A: 0, B: 0, C: 0, D: 0 };
    const seenPG = new Set();
    let pgHasTeks = false;
    let pgHasTabel = false;
    let pgHasGambar = false;
    for (const q of pgList) {
      const norm = (q.soal || '').trim().toLowerCase();
      if (!norm) errors.push(`[PG] ${label}/${q.id}: teks soal kosong`);
      if (seenPG.has(norm)) errors.push(`[PG] ${label}/${q.id}: soal duplikat ("${q.soal.slice(0, 40)}...")`);
      seenPG.add(norm);
      if (PLACEHOLDER_REGEX.test(q.soal)) errors.push(`[PG] ${label}/${q.id}: terdeteksi teks placeholder`);

      const optValues = new Set();
      for (const opt of ['A', 'B', 'C', 'D']) {
        const val = q.pilihan?.[opt]?.trim();
        if (!val) {
          errors.push(`[PG] ${label}/${q.id}: pilihan ${opt} kosong`);
        } else {
          if (optValues.has(val)) {
            errors.push(`[PG] ${label}/${q.id}: pilihan duplikat "${val}"`);
          }
          optValues.add(val);
        }
      }
      if (!['A', 'B', 'C', 'D'].includes(q.kunci)) {
        errors.push(`[PG] ${label}/${q.id}: kunci tidak valid (${q.kunci})`);
      } else {
        keyCounts[q.kunci]++;
      }
      if (!q.pembahasan || !q.pembahasan.trim()) {
        errors.push(`[PG] ${label}/${q.id}: pembahasan kosong`);
      }

      if (q.stimulusTeks !== undefined) {
        if (typeof q.stimulusTeks !== 'string' || !q.stimulusTeks.trim()) {
          errors.push(`[STIMULUS] ${label}/${q.id}: stimulusTeks harus berupa string non-kosong`);
        } else {
          pgHasTeks = true;
        }
      }
      if (q.stimulusTabel !== undefined) {
        if (!Array.isArray(q.stimulusTabel.kolom) || !Array.isArray(q.stimulusTabel.baris)) {
          errors.push(`[STIMULUS] ${label}/${q.id}: stimulusTabel tidak valid`);
        } else {
          pgHasTabel = true;
        }
      }
      if (q.stimulusGambar) {
        pgHasGambar = true;
        if (q.stimulusGambar.file) {
          const cleanPath = q.stimulusGambar.file.replace(/^\/+/, '');
          const publicCandidate = path.join('public', cleanPath);
          if (!fs.existsSync(cleanPath) && !fs.existsSync(publicCandidate)) {
            errors.push(`[STIMULUS] ${label}/${q.id}: file stimulusGambar tidak ditemukan (${q.stimulusGambar.file})`);
          }
        }
      }
    }
    if (!pgHasTeks || !pgHasTabel || !pgHasGambar) {
      errors.push(`[STIMULUS] ${label}: PG wajib punya Teks(${pgHasTeks}), Tabel(${pgHasTabel}), & Gambar(${pgHasGambar})`);
    }

    for (const opt of ['A', 'B', 'C', 'D']) {
      if (keyCounts[opt] < 3 || keyCounts[opt] > 7) {
        errors.push(`[PG] ${label}: distribusi kunci ${opt}=${keyCounts[opt]} di luar rentang 3-7`);
      }
    }

    // Uraian validation
    const urList = sb.uraian || [];
    totalUraian += urList.length;
    if (urList.length !== 10) {
      errors.push(`[URAIAN] ${label}: harus tepat 10 soal uraian (ditemukan ${urList.length})`);
    }

    let skorTotal = 0;
    let tulisUlangCount = 0;
    const seenUr = new Set();
    let urHasTeks = false;
    let urHasTabel = false;
    let urHasGambar = false;
    for (const u of urList) {
      const norm = (u.soal || '').trim().toLowerCase();
      if (!norm) errors.push(`[URAIAN] ${label}/${u.id}: teks soal kosong`);
      if (seenUr.has(norm)) errors.push(`[URAIAN] ${label}/${u.id}: soal duplikat`);
      seenUr.add(norm);
      if (PLACEHOLDER_REGEX.test(u.soal)) errors.push(`[URAIAN] ${label}/${u.id}: terdeteksi placeholder`);
      skorTotal += Number(u.skor || 0);
      if (u.tipeTulisUlang) tulisUlangCount++;
      if (!u.kunci || !u.kunci.trim()) errors.push(`[URAIAN] ${label}/${u.id}: kunci jawaban kosong`);
      if (u.stimulusTeks !== undefined) {
        if (typeof u.stimulusTeks !== 'string' || !u.stimulusTeks.trim()) {
          errors.push(`[STIMULUS] ${label}/${u.id}: stimulusTeks harus berupa string non-kosong`);
        } else {
          urHasTeks = true;
        }
      }
      if (u.stimulusTabel !== undefined) {
        if (!Array.isArray(u.stimulusTabel.kolom) || !Array.isArray(u.stimulusTabel.baris)) {
          errors.push(`[STIMULUS] ${label}/${u.id}: stimulusTabel tidak valid`);
        } else {
          urHasTabel = true;
        }
      }
      if (u.stimulusGambar) {
        urHasGambar = true;
        if (u.stimulusGambar.file) {
          const cleanPath = u.stimulusGambar.file.replace(/^\/+/, '');
          const publicCandidate = path.join('public', cleanPath);
          if (!fs.existsSync(cleanPath) && !fs.existsSync(publicCandidate)) {
            errors.push(`[STIMULUS] ${label}/${u.id}: file stimulusGambar tidak ditemukan (${u.stimulusGambar.file})`);
          }
        }
      }
    }

    if (!urHasTeks || !urHasTabel || !urHasGambar) {
      errors.push(`[STIMULUS] ${label}: Uraian wajib punya Teks(${urHasTeks}), Tabel(${urHasTabel}), & Gambar(${urHasGambar})`);
    }

    if (skorTotal !== 100) {
      errors.push(`[URAIAN] ${label}: total skor harus 100 (ditemukan ${skorTotal})`);
    }
    if (tulisUlangCount < 6) {
      warnings.push(`[URAIAN] ${label}: tipeTulisUlang=${tulisUlangCount} (< 6)`);
    }
  }

  // 2. Scan repository for plaintext teacher password leaks
  const filesToScan = [
    ...walkFiles('src'),
    ...walkFiles('api'),
    ...walkFiles('scripts'),
    'vercel.json',
    'server.ts',
    'index.html',
    'README.md',
    'CATATAN_VERIFIKASI.md',
    'metadata.json',
    '.env.example',
  ].filter((f) => fs.existsSync(f));

  for (const f of filesToScan) {
    checkSecretLeak(f);
  }

  console.log(`Ringkasan Validasi Dunia Belajar Kotak — MauPintar Kelas 5`);
  console.log(`- Mata Pelajaran : ${KURIKULUM.length}`);
  console.log(`- Sub-Bab Terdaftar : ${expectedSubBabCount} (dimuat: ${allSubBabs.length})`);
  console.log(`- Total Soal PG : ${totalPG}`);
  console.log(`- Total Soal Uraian : ${totalUraian}`);
  console.log(`- Total Semua Soal : ${totalPG + totalUraian}`);
  console.log(`- File Dipindai Keamanan : ${filesToScan.length}`);
  console.log(`- Peringatan : ${warnings.length}`);
  console.log(`- Error : ${errors.length}`);

  if (warnings.length > 0) {
    console.log('\nPeringatan:');
    for (const w of warnings) console.log('  WARN:', w);
  }
  if (errors.length > 0) {
    console.error('\nError:');
    for (const e of errors) console.error('  ERR :', e);
    process.exit(1);
  }
  console.log('\nSTATUS: LOLOS SEMUA VALIDASI.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
