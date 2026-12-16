import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateMaintenanceScheduleDto } from './dto/create-maintenance-schedule.dto.js';
import { UpdateMaintenanceScheduleDto } from './dto/update-maintenance-schedule.dto.js';

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

@Injectable()
export class MaintenanceSchedulesService {
  constructor(private readonly prisma: PrismaService) {}

  private validateOilInterval(component: string, intervalDays?: number) {
    if (
      intervalDays !== undefined &&
      component.toLowerCase().includes('oli') &&
      (intervalDays < 30 || intervalDays > 45)
    ) {
      throw new BadRequestException(
        'Interval ganti oli minimal 30 hari dan maksimal 45 hari',
      );
    }
  }

  async create(dto: CreateMaintenanceScheduleDto) {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id: dto.vehicleId },
    });
    if (!vehicle) {
      throw new NotFoundException('Motor tidak ditemukan');
    }

    this.validateOilInterval(dto.component, dto.intervalDays);

    const lastServiceDate = dto.lastServiceDate
      ? new Date(dto.lastServiceDate)
      : undefined;

    const nextServiceDate = dto.nextServiceDate
      ? new Date(dto.nextServiceDate)
      : lastServiceDate && dto.intervalDays
        ? addDays(lastServiceDate, dto.intervalDays)
        : undefined;

    const nextServiceOdometer =
      dto.nextServiceOdometer ??
      (dto.lastServiceOdometer !== undefined && dto.intervalKm !== undefined
        ? dto.lastServiceOdometer + dto.intervalKm
        : undefined);

    return this.prisma.maintenanceSchedule.create({
      data: {
        ...dto,
        lastServiceDate,
        nextServiceDate,
        nextServiceOdometer,
      },
    });
  }

  findByVehicle(vehicleId: string) {
    return this.prisma.maintenanceSchedule.findMany({
      where: { vehicleId },
      orderBy: { nextServiceDate: 'asc' },
    });
  }

  async findOne(id: string) {
    const schedule = await this.prisma.maintenanceSchedule.findUnique({
      where: { id },
    });
    if (!schedule) {
      throw new NotFoundException('Jadwal perawatan tidak ditemukan');
    }
    return schedule;
  }

  async update(id: string, dto: UpdateMaintenanceScheduleDto) {
    const existing = await this.findOne(id);
    this.validateOilInterval(
      dto.component ?? existing.component,
      dto.intervalDays ?? existing.intervalDays ?? undefined,
    );
    return this.prisma.maintenanceSchedule.update({
      where: { id },
      data: {
        ...dto,
        lastServiceDate: dto.lastServiceDate
          ? new Date(dto.lastServiceDate)
          : undefined,
        nextServiceDate: dto.nextServiceDate
          ? new Date(dto.nextServiceDate)
          : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.maintenanceSchedule.delete({ where: { id } });
  }

  async generateDefaults(vehicleId: string, lastServiceDateStr?: string) {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id: vehicleId },
    });
    if (!vehicle) {
      throw new NotFoundException('Motor tidak ditemukan');
    }

    const baseDate = lastServiceDateStr
      ? new Date(lastServiceDateStr)
      : new Date();

    const defaults = [
      { component: 'Oli Mesin', intervalDays: 45, notes: 'Penggantian oli mesin rutin (30-45 hari)' },
      { component: 'Oli Gardan', intervalDays: 90, notes: 'Khusus motor matic, cek/ganti rutin' },
      { component: 'Servis Rutin / Tune Up', intervalDays: 90, notes: 'Pembersihan & penyetelan umum' },
      { component: 'Filter Udara', intervalDays: 180, notes: 'Cek dan ganti jika kotor' },
      { component: 'Busi', intervalDays: 180, notes: 'Cek pengapian dan ganti berkala' },
      { component: 'Kampas Rem', intervalDays: 180, notes: 'Cek ketebalan kampas depan & belakang' },
      { component: 'V-Belt / Rantai', intervalDays: 365, notes: 'Cek kondisi dan ketegangan berkala' },
    ];

    const existing = await this.prisma.maintenanceSchedule.findMany({
      where: { vehicleId },
      select: { component: true },
    });
    const existingSet = new Set(existing.map((e) => e.component.toLowerCase()));

    const toCreate = defaults
      .filter((item) => !existingSet.has(item.component.toLowerCase()))
      .map((item) => ({
        vehicleId,
        component: item.component,
        intervalDays: item.intervalDays,
        lastServiceDate: baseDate,
        nextServiceDate: addDays(baseDate, item.intervalDays),
        notes: item.notes,
      }));

    if (toCreate.length === 0) {
      return { message: 'Semua jadwal rutin standar sudah ada', created: 0 };
    }

    const result = await this.prisma.maintenanceSchedule.createMany({
      data: toCreate,
    });

    return {
      message: 'Jadwal perawatan rutin berhasil dibuat',
      created: result.count,
    };
  }
}
