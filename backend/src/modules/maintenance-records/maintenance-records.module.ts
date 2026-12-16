import { Module } from '@nestjs/common';
import { MaintenanceRecordsController } from './maintenance-records.controller.js';
import { MaintenanceRecordsService } from './maintenance-records.service.js';

@Module({
  controllers: [MaintenanceRecordsController],
  providers: [MaintenanceRecordsService],
  exports: [MaintenanceRecordsService],
})
export class MaintenanceRecordsModule {}
