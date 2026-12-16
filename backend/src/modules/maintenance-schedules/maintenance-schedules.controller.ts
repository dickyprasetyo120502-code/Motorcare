import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateMaintenanceScheduleDto } from './dto/create-maintenance-schedule.dto.js';
import { UpdateMaintenanceScheduleDto } from './dto/update-maintenance-schedule.dto.js';
import { MaintenanceSchedulesService } from './maintenance-schedules.service.js';

@Controller('maintenance-schedules')
export class MaintenanceSchedulesController {
  constructor(
    private readonly maintenanceSchedulesService: MaintenanceSchedulesService,
  ) {}

  @Post()
  create(@Body() dto: CreateMaintenanceScheduleDto) {
    return this.maintenanceSchedulesService.create(dto);
  }

  @Post('defaults/:vehicleId')
  generateDefaults(
    @Param('vehicleId') vehicleId: string,
    @Body('lastServiceDate') lastServiceDate?: string,
  ) {
    return this.maintenanceSchedulesService.generateDefaults(
      vehicleId,
      lastServiceDate,
    );
  }

  @Get('vehicle/:vehicleId')
  findByVehicle(@Param('vehicleId') vehicleId: string) {
    return this.maintenanceSchedulesService.findByVehicle(vehicleId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.maintenanceSchedulesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateMaintenanceScheduleDto,
  ) {
    return this.maintenanceSchedulesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.maintenanceSchedulesService.remove(id);
  }
}
