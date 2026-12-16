import 'dotenv/config';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const server = new McpServer({
  name: 'motocare-ai',
  version: '1.0.0',
});

server.tool(
  'get_vehicle_by_email',
  'Ambil data motor milik pengguna berdasarkan email akun MotoCare AI',
  {
    email: z.string().email().describe('Email akun pengguna'),
  },
  async ({ email }) => {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { vehicle: true },
    });

    if (!user) {
      return {
        content: [{ type: 'text', text: `User dengan email ${email} tidak ditemukan.` }],
      };
    }

    if (!user.vehicle) {
      return {
        content: [{ type: 'text', text: `User ${user.name} belum mendaftarkan motor.` }],
      };
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              owner: user.name,
              vehicle: user.vehicle,
            },
            null,
            2,
          ),
        },
      ],
    };
  },
);

server.tool(
  'get_maintenance_schedules',
  'Lihat semua jadwal perawatan motor dan sisa hari sebelum jatuh tempo',
  {
    vehicleId: z.string().uuid().describe('ID motor (UUID)'),
  },
  async ({ vehicleId }) => {
    const schedules = await prisma.maintenanceSchedule.findMany({
      where: { vehicleId },
      orderBy: { nextServiceDate: 'asc' },
    });

    const now = new Date();
    const formatted = schedules.map((s) => {
      const daysLeft = s.nextServiceDate
        ? Math.ceil(
            (s.nextServiceDate.getTime() - now.getTime()) /
              (1000 * 60 * 60 * 24),
          )
        : null;
      return {
        id: s.id,
        component: s.component,
        intervalDays: s.intervalDays,
        nextServiceDate: s.nextServiceDate?.toISOString().slice(0, 10) ?? null,
        daysLeft,
        status: s.status,
      };
    });

    return {
      content: [{ type: 'text', text: JSON.stringify(formatted, null, 2) }],
    };
  },
);

server.tool(
  'mark_schedule_done',
  'Tandai komponen sudah diganti/dicek: reset jadwal berikutnya dan simpan ke riwayat servis',
  {
    scheduleId: z.string().uuid().describe('ID jadwal perawatan'),
    cost: z.number().int().min(0).optional().describe('Biaya servis (opsional)'),
    notes: z.string().optional().describe('Catatan tambahan (opsional)'),
  },
  async ({ scheduleId, cost, notes }) => {
    const schedule = await prisma.maintenanceSchedule.findUnique({
      where: { id: scheduleId },
    });
    if (!schedule) {
      return {
        content: [{ type: 'text', text: 'Jadwal perawatan tidak ditemukan.' }],
      };
    }

    const today = new Date();
    const interval = schedule.intervalDays ?? 60;
    const nextDate = new Date(today);
    nextDate.setDate(nextDate.getDate() + interval);

    await prisma.maintenanceSchedule.update({
      where: { id: scheduleId },
      data: {
        lastServiceDate: today,
        nextServiceDate: nextDate,
        status: 'PENDING',
      },
    });

    const record = await prisma.maintenanceRecord.create({
      data: {
        vehicleId: schedule.vehicleId,
        component: schedule.component,
        action: schedule.component.toLowerCase().includes('cek')
          ? 'Pengecekan'
          : 'Penggantian',
        serviceDate: today,
        cost,
        notes: notes ?? 'Dicatat melalui MCP MotoCare AI',
      },
    });

    return {
      content: [
        {
          type: 'text',
          text: `Berhasil! ${schedule.component} ditandai selesai. Jatuh tempo berikutnya: ${nextDate.toISOString().slice(0, 10)}. ID Riwayat: ${record.id}`,
        },
      ],
    };
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('MCP Server error:', err);
  process.exit(1);
});
