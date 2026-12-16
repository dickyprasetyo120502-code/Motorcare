import {
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ChatAiDto } from './dto/chat-ai.dto.js';

@Injectable()
export class AiService {
  constructor(private readonly prisma: PrismaService) {}

  async chat(dto: ChatAiDto) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new ServiceUnavailableException(
        'GEMINI_API_KEY belum diisi di file backend/.env',
      );
    }

    const user = await this.prisma.user.findUnique({
      where: { id: dto.userId },
      include: {
        vehicle: {
          include: {
            maintenanceSchedules: { orderBy: { nextServiceDate: 'asc' } },
            maintenanceRecords: {
              orderBy: { serviceDate: 'desc' },
              take: 5,
            },
          },
        },
      },
    });

    const contextText = user?.vehicle
      ? `Data Motor Pengguna:
- Pemilik: ${user.name}
- Motor: ${user.vehicle.brand} ${user.vehicle.model} (${user.vehicle.year}, Tipe: ${user.vehicle.type})
- Jadwal Perawatan: ${JSON.stringify(
          user.vehicle.maintenanceSchedules.map((s) => ({
            komponen: s.component,
            intervalHari: s.intervalDays,
            jatuhTempo: s.nextServiceDate?.toISOString().slice(0, 10) ?? null,
            status: s.status,
          })),
        )}
- 5 Riwayat Servis Terakhir: ${JSON.stringify(
          user.vehicle.maintenanceRecords.map((r) => ({
            komponen: r.component,
            tindakan: r.action,
            tanggal: r.serviceDate.toISOString().slice(0, 10),
            biaya: r.cost,
          })),
        )}`
      : 'Pengguna belum mendaftarkan data motor.';

    const systemInstruction = `Kamu adalah Asisten AI MotoCare AI, mekanik senior dan konsultan perawatan motor pribadi berbahasa Indonesia yang sangat cerdas, teliti, dan proaktif.

ATURAN WAJIB JAWABAN:
1. Selalu ingat dan sebutkan secara spesifik data motor pengguna di bawah ini (merek, model, tahun, jenis) saat menjawab agar terasa personal dan akurat.
2. Berikan jawaban yang PANJANG, LENGKAP, MENDALAM, dan TERSTRUKTUR (gunakan poin-poin, langkah pengecekan mandiri, kemungkinan penyebab, saran tindakan di bengkel, estimasi biaya wajar, serta tips pencegahan). JANGAN pernah menjawab singkat atau hanya 1-2 kalimat.
3. Jika pengguna bertanya tentang jadwal servis atau kondisi motornya, analisis langsung dari data jadwal dan riwayat servis di bawah ini.

${contextText}`;

    const models = ['gemini-3.5-flash-lite', 'gemini-2.0-flash'];
    let lastErrorText = '';

    for (const model of models) {
      for (let attempt = 0; attempt < 2; attempt++) {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemInstruction }] },
              contents: [{ role: 'user', parts: [{ text: dto.message }] }],
              generationConfig: {
                maxOutputTokens: 2048,
                temperature: 0.7,
              },
            }),
          },
        );

        if (response.ok) {
          const data = (await response.json()) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string }> };
            }>;
          };

          const reply =
            data.candidates?.[0]?.content?.parts?.[0]?.text ??
            'Maaf, saya belum bisa menjawab pertanyaan tersebut saat ini.';

          return { reply };
        }

        lastErrorText = await response.text();
        if (response.status === 503 || response.status === 429) {
          await new Promise((r) => setTimeout(r, 1200));
          continue;
        }
        break;
      }
    }

    throw new ServiceUnavailableException(
      `Server AI sedang sibuk, silakan coba beberapa detik lagi. (${lastErrorText})`,
    );
  }
}
