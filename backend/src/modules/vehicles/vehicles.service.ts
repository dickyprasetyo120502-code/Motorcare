import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateVehicleDto } from './dto/create-vehicle.dto.js';
import { UpdateVehicleDto } from './dto/update-vehicle.dto.js';

@Injectable()
export class VehiclesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateVehicleDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: dto.userId },
    });
    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }

    const existingVehicle = await this.prisma.vehicle.findUnique({
      where: { userId: dto.userId },
    });
    if (existingVehicle) {
      throw new ConflictException('Satu akun hanya boleh memiliki satu motor');
    }

    return this.prisma.vehicle.create({
      data: {
        userId: dto.userId,
        brand: dto.brand,
        model: dto.model,
        year: dto.year,
        type: dto.type,
        purchaseDate: dto.purchaseDate ? new Date(dto.purchaseDate) : undefined,
      },
    });
  }

  async findByUser(userId: string) {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { userId },
      include: {
        maintenanceRecords: { orderBy: { serviceDate: 'desc' } },
        maintenanceSchedules: { orderBy: { nextServiceDate: 'asc' } },
      },
    });
    if (!vehicle) {
      throw new NotFoundException('Motor untuk user ini tidak ditemukan');
    }
    return vehicle;
  }

  async findOne(id: string) {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id },
      include: {
        maintenanceRecords: { orderBy: { serviceDate: 'desc' } },
        maintenanceSchedules: { orderBy: { nextServiceDate: 'asc' } },
      },
    });
    if (!vehicle) {
      throw new NotFoundException('Motor tidak ditemukan');
    }
    return vehicle;
  }

  async update(id: string, dto: UpdateVehicleDto) {
    await this.findOne(id);
    return this.prisma.vehicle.update({
      where: { id },
      data: {
        ...dto,
        purchaseDate: dto.purchaseDate ? new Date(dto.purchaseDate) : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.vehicle.delete({ where: { id } });
  }
}
