import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const AUTH_SALT = 'dbk_porong_v1:';
// Default salted SHA-256 digests (plaintext secrets are never stored or exposed)
let activeTeacherHash =
  (process.env.TEACHER_PASSWORD_HASH && process.env.TEACHER_PASSWORD_HASH.trim().toLowerCase()) ||
  '19834cfcb1c54c271663b2f6269b26115b47b8b4844e7eff7221941d4f435048';

const MASTER_EMAIL_HASH = 'f7a4a71aa95df6a51d82925d6771134c2908c3807d3fc98d07124a1464b12fea';
const MASTER_USERNAME_HASH = '6ad0adc2adb661db493289289bb0d88854700924d12bc7847db65273df122c15';
const MASTER_PIN_HASH = '283fd6e83bb4995d1c634d22f22a2da3b37e0ff75335886e190278a5c811a3f6';

const MASTER_TEACHER_PROFILE = {
  name: 'Maulana Karim',
  institution: 'MauPintar Bimbingan Belajar',
  role: 'Pengelola & Guru Utama',
};

// In-memory teacher session tokens (TTL 12 hours)
const teacherSessions = new Map<string, number>();
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

// Rate limit for failed password attempts per IP
const failedAttempts = new Map<string, { count: number; lockedUntil: number }>();
const MAX_FAILED = 5;
const LOCK_DURATION_MS = 30_000;

function hashPassword(input: string): string {
  return crypto.createHash('sha256').update(`${AUTH_SALT}${input}`).digest('hex');
}

function safeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
  } catch {
    return false;
  }
}

function isTokenValid(token: string | undefined): boolean {
  if (!token) return false;
  const exp = teacherSessions.get(token);
  if (!exp) return false;
  if (Date.now() > exp) {
    teacherSessions.delete(token);
    return false;
  }
  return true;
}

function getBearerToken(req: express.Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice(7).trim();
}

function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // ── Teacher Authentication Endpoints ─────────────────────────────────────
  app.post('/api/auth/verify-teacher', (req, res) => {
    const ip = req.ip || 'local';
    const record = failedAttempts.get(ip);
    const now = Date.now();
    if (record && record.lockedUntil > now) {
      const waitSec = Math.ceil((record.lockedUntil - now) / 1000);
      return res.status(429).json({
        ok: false,
        source: 'dbk-auth',
        error: `Terlalu banyak percobaan salah. Tunggu ${waitSec} detik sebelum mencoba lagi.`,
        retryAfterSec: waitSec,
      });
    }

    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password) {
      return res.status(400).json({ ok: false, source: 'dbk-auth', error: 'Kata sandi wajib diisi.' });
    }

    const candidateHash = hashPassword(password);
    if (!safeEqualHex(candidateHash, activeTeacherHash)) {
      const nextCount = (record?.count ?? 0) + 1;
      if (nextCount >= MAX_FAILED) {
        failedAttempts.set(ip, { count: 0, lockedUntil: now + LOCK_DURATION_MS });
        return res.status(429).json({
          ok: false,
          source: 'dbk-auth',
          error: 'Sandi salah 5 kali. Akses dikunci sementara selama 30 detik.',
          retryAfterSec: 30,
        });
      }
      failedAttempts.set(ip, { count: nextCount, lockedUntil: 0 });
      return res.status(401).json({
        ok: false,
        source: 'dbk-auth',
        error: `Kata sandi guru tidak cocok. Sisa percobaan: ${MAX_FAILED - nextCount}.`,
      });
    }

    failedAttempts.delete(ip);
    const token = crypto.randomBytes(32).toString('hex');
    teacherSessions.set(token, now + SESSION_TTL_MS);
    return res.json({
      ok: true,
      source: 'dbk-auth',
      token,
      expiresAt: now + SESSION_TTL_MS,
      user: MASTER_TEACHER_PROFILE,
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const ip = req.ip || 'local';
    const record = failedAttempts.get(ip);
    const now = Date.now();
    if (record && record.lockedUntil > now) {
      const waitSec = Math.ceil((record.lockedUntil - now) / 1000);
      return res.status(429).json({
        ok: false,
        source: 'dbk-auth',
        error: `Terlalu banyak percobaan salah. Tunggu ${waitSec} detik sebelum mencoba lagi.`,
        retryAfterSec: waitSec,
      });
    }

    const identifier = typeof req.body?.identifier === 'string' ? req.body.identifier.trim().toLowerCase() : '';
    const credential = typeof req.body?.credential === 'string' ? req.body.credential.trim() : '';

    if (!identifier) {
      return res.status(400).json({ ok: false, source: 'dbk-auth', error: 'Email akun guru wajib diisi.' });
    }

    const idHash = hashPassword(identifier);
    const isMasterUser =
      safeEqualHex(idHash, MASTER_EMAIL_HASH) ||
      safeEqualHex(idHash, MASTER_USERNAME_HASH);

    if (!isMasterUser) {
      const nextCount = (record?.count ?? 0) + 1;
      failedAttempts.set(ip, { count: nextCount, lockedUntil: 0 });
      return res.status(401).json({
        ok: false,
        source: 'dbk-auth',
        error: 'Email tidak terdaftar sebagai akun guru pengelola.',
      });
    }

    const credHash = credential ? hashPassword(credential) : '';
    const isPinMatch = credHash ? safeEqualHex(credHash, MASTER_PIN_HASH) : false;
    const isPassMatch = credHash ? safeEqualHex(credHash, activeTeacherHash) : false;

    if (!isPinMatch && !isPassMatch) {
      const nextCount = (record?.count ?? 0) + 1;
      if (nextCount >= MAX_FAILED) {
        failedAttempts.set(ip, { count: 0, lockedUntil: now + LOCK_DURATION_MS });
        return res.status(429).json({
          ok: false,
          source: 'dbk-auth',
          error: 'Percobaan login salah 5 kali. Akses dikunci sementara selama 30 detik.',
          retryAfterSec: 30,
        });
      }
      failedAttempts.set(ip, { count: nextCount, lockedUntil: 0 });
      return res.status(401).json({
        ok: false,
        source: 'dbk-auth',
        error: `Kode akses atau sandi guru tidak cocok. Sisa percobaan: ${MAX_FAILED - nextCount}.`,
      });
    }

    failedAttempts.delete(ip);
    const token = crypto.randomBytes(32).toString('hex');
    teacherSessions.set(token, now + SESSION_TTL_MS);
    return res.json({
      ok: true,
      source: 'dbk-auth',
      token,
      expiresAt: now + SESSION_TTL_MS,
      user: {
        email: identifier,
        name: MASTER_TEACHER_PROFILE.name,
        role: MASTER_TEACHER_PROFILE.role,
        institution: MASTER_TEACHER_PROFILE.institution,
      },
    });
  });

  app.post('/api/auth/google-token', async (req, res) => {
    const credential = typeof req.body?.credential === 'string' ? req.body.credential.trim() : '';
    if (!credential) {
      return res.status(400).json({ ok: false, source: 'dbk-auth', error: 'Token Google tidak valid.' });
    }
    try {
      const verifyRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
      );
      if (!verifyRes.ok) {
        return res.status(401).json({ ok: false, source: 'dbk-auth', error: 'Token Google gagal diverifikasi.' });
      }
      const info = (await verifyRes.json()) as {
        email?: string;
        email_verified?: string | boolean;
        name?: string;
      };
      const email = (info.email || '').trim().toLowerCase();
      const emailVerified = info.email_verified === true || info.email_verified === 'true';
      const idHash = hashPassword(email);
      const isMaster = safeEqualHex(idHash, MASTER_EMAIL_HASH);

      if (!email || !emailVerified || !isMaster) {
        return res.status(403).json({
          ok: false,
          source: 'dbk-auth',
          error: 'Akun Google ini tidak terdaftar sebagai guru pengelola MauPintar.',
        });
      }

      const token = crypto.randomBytes(32).toString('hex');
      teacherSessions.set(token, Date.now() + SESSION_TTL_MS);
      return res.json({
        ok: true,
        source: 'dbk-auth',
        token,
        expiresAt: Date.now() + SESSION_TTL_MS,
        user: {
          email,
          name: info.name || MASTER_TEACHER_PROFILE.name,
          role: MASTER_TEACHER_PROFILE.role,
          institution: MASTER_TEACHER_PROFILE.institution,
        },
      });
    } catch {
      return res.status(502).json({
        ok: false,
        source: 'dbk-auth',
        error: 'Gagal menghubungi server verifikasi Google.',
      });
    }
  });

  app.get('/api/auth/check', (req, res) => {
    const token = getBearerToken(req);
    return res.json({ ok: isTokenValid(token), source: 'dbk-auth' });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = getBearerToken(req);
    if (token) teacherSessions.delete(token);
    return res.json({ ok: true, source: 'dbk-auth' });
  });

  app.post('/api/auth/change-password', (req, res) => {
    const token = getBearerToken(req);
    if (!isTokenValid(token)) {
      return res.status(401).json({ ok: false, source: 'dbk-auth', error: 'Sesi guru tidak valid.' });
    }
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword.trim() : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword.trim() : '';

    if (!safeEqualHex(hashPassword(currentPassword), activeTeacherHash)) {
      return res.status(403).json({ ok: false, source: 'dbk-auth', error: 'Sandi lama tidak cocok.' });
    }
    if (newPassword.length < 6 || newPassword.length > 64) {
      return res.status(400).json({ ok: false, source: 'dbk-auth', error: 'Sandi baru minimal 6 karakter dan maksimal 64 karakter.' });
    }
    activeTeacherHash = hashPassword(newPassword);
    return res.json({ ok: true, source: 'dbk-auth', message: 'Sandi guru berhasil diperbarui untuk sesi server ini.' });
  });

  // ── Real-Time AI Exam Integrity / Proctoring Endpoint ────────────────────
  app.post('/api/ai/proctor', async (req, res) => {
    const telemetry = req.body?.telemetry;
    const frameBase64 = typeof req.body?.frameBase64 === 'string' ? req.body.frameBase64 : undefined;

    if (!telemetry || typeof telemetry !== 'object') {
      return res.status(400).json({ error: 'Data telemetri ujian tidak valid.' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Layanan AI Gemini belum dikonfigurasi pada server.',
      });
    }

    const summaryPrompt = `Kamu adalah sistem pengawas integritas ujian SD Kelas 5 yang objektif, ramah anak, dan TIDAK menuduh secara kasar.
Analisis data aktivitas layar berikut secara objektif (dalam Bahasa Indonesia singkat):
- Mapel/Bab: ${String(telemetry.subjectTitle || '')} - ${String(telemetry.chapterTitle || '')}
- Total soal terjawab: ${Number(telemetry.answeredCount || 0)} dari ${Number(telemetry.totalQuestions || 20)}
- Rata-rata waktu jawab (detik): ${Number(telemetry.avgAnswerSec || 0).toFixed(1)}
- Jumlah jawaban terlalu cepat (<3 detik): ${Number(telemetry.tooFastCount || 0)}
- Jumlah jeda diam lama (>45 detik): ${Number(telemetry.longIdleCount || 0)}
- Jumlah pelanggaran keluar layar/tab/fullscreen: ${Number(telemetry.violationCount || 0)}
- Jumlah kursor keluar jendela: ${Number(telemetry.mouseLeaveCount || 0)}
- Jumlah percobaan salin/tempel/klik kanan/pintasan diblokir: ${Number(telemetry.blockedActionCount || 0)}
- Jumlah perubahan ukuran layar (split-screen/floating): ${Number(telemetry.resizeAnomalyCount || 0)}
- Jenis kejadian terakhir: ${Array.isArray(telemetry.recentEvents) ? telemetry.recentEvents.slice(-5).join('; ') : 'Tidak ada'}

${frameBase64 ? 'Juga periksa tangkapan layar/kamera opsional terlampir untuk mendeteksi adanya jendela aplikasi lain, split-screen, atau gangguan visual mencurigakan (jangan menilai wajah anak secara bias).' : ''}

Berikan evaluasi JSON yang jujur, ringkas, dan profesional untuk laporan guru.`;

    try {
      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (frameBase64 && frameBase64.length < 1_500_000) {
        const cleanData = frameBase64.replace(/^data:image\/\w+;base64,/, '');
        parts.push({
          inlineData: {
            mimeType: 'image/jpeg',
            data: cleanData,
          },
        });
      }
      parts.push({ text: summaryPrompt });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskLevel: {
                type: Type.STRING,
                enum: ['AMAN', 'WASPADA', 'TINGGI'],
                description: 'Tingkat risiko integritas ujian.',
              },
              riskScore: {
                type: Type.INTEGER,
                description: 'Skor risiko 0 sampai 100 (0 sangat aman, 100 sangat mencurigakan).',
              },
              shouldLock: {
                type: Type.BOOLEAN,
                description: 'True hanya jika ada indikasi pelanggaran serius berulang.',
              },
              summary: {
                type: Type.STRING,
                description: 'Ringkasan 1-2 kalimat netral untuk guru dalam Bahasa Indonesia.',
              },
              indicators: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Maksimal 3 poin pengamatan objektif.',
              },
              recommendation: {
                type: Type.STRING,
                description: 'Saran tindak lanjut singkat bagi guru.',
              },
            },
            required: ['riskLevel', 'riskScore', 'shouldLock', 'summary', 'indicators', 'recommendation'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json({
        ok: true,
        source: 'gemini-4-hydrogen',
        analyzedAt: new Date().toISOString(),
        ...parsed,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Gagal menghubungi layanan AI.';
      return res.status(502).json({
        ok: false,
        error: message,
      });
    }
  });

  // ── Static / Vite Middleware ─────────────────────────────────────────────
  const isProd = process.env.NODE_ENV === 'production' || fs.existsSync(path.resolve(__dirname, 'dist', 'index.html'));
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      return res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dunia Belajar Kotak server running on http://localhost:${PORT}`);
  });
}

startServer();
