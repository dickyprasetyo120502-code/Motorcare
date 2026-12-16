import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateMaintenanceRecordDto } from './dto/create-maintenance-record.dto.js';
import { UpdateMaintenanceRecordDto } from './dto/update-maintenance-record.dto.js';

@Injectable()
export class MaintenanceRecordsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateMaintenanceRecordDto) {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id: dto.vehicleId },
    });
    if (!vehicle) {
      throw new NotFoundException('Motor tidak ditemukan');
    }

    return this.prisma.maintenanceRecord.create({
      data: {
        ...dto,
        serviceDate: new Date(dto.serviceDate),
      },
    });
  }

  findByVehicle(vehicleId: string) {
    return this.prisma.maintenanceRecord.findMany({
      where: { vehicleId },
      orderBy: { serviceDate: 'desc' },
    });
  }

  async findOne(id: string) {
    const record = await this.prisma.maintenanceRecord.findUnique({
      where: { id },
    });
    if (!record) {
      throw new NotFoundException('Riwayat servis tidak ditemukan');
    }
    return record;
  }

  async update(id: string, dto: UpdateMaintenanceRecordDto) {
    await this.findOne(id);
    return this.prisma.maintenanceRecord.update({
      where: { id },
      data: {
        ...dto,
        serviceDate: dto.serviceDate ? new Date(dto.serviceDate) : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.maintenanceRecord.delete({ where: { id } });
  }
}
