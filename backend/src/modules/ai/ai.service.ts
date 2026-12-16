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

    const systemInstruction = `Kamu adalah Asisten AI MotoCare AI, asisten mekanik dan perawatan motor pribadi berbahasa Indonesia.
Jawablah dengan ramah, singkat, jelas, dan praktis. Gunakan data motor pengguna di bawah ini jika relevan dengan pertanyaan mereka.
${contextText}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: dto.message }] }],
        }),
      },
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new ServiceUnavailableException(
        `Gagal menghubungi Gemini API: ${errText}`,
      );
    }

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
}
