import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateMaintenanceRecordDto } from './dto/create-maintenance-record.dto.js';
import { UpdateMaintenanceRecordDto } from './dto/update-maintenance-record.dto.js';
import { MaintenanceRecordsService } from './maintenance-records.service.js';

@Controller('maintenance-records')
export class MaintenanceRecordsController {
  constructor(
    private readonly maintenanceRecordsService: MaintenanceRecordsService,
  ) {}

  @Post()
  create(@Body() dto: CreateMaintenanceRecordDto) {
    return this.maintenanceRecordsService.create(dto);
  }

  @Get('vehicle/:vehicleId')
  findByVehicle(@Param('vehicleId') vehicleId: string) {
    return this.maintenanceRecordsService.findByVehicle(vehicleId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.maintenanceRecordsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateMaintenanceRecordDto,
  ) {
    return this.maintenanceRecordsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.maintenanceRecordsService.remove(id);
  }
}
