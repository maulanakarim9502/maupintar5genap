import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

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

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const telemetry = body.telemetry;
  const frameBase64 = typeof body.frameBase64 === 'string' ? body.frameBase64 : undefined;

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
    return res.status(200).json({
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
}
