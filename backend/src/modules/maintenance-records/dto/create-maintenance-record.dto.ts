import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateMaintenanceRecordDto {
  @IsUUID()
  vehicleId: string;

  @IsString()
  @IsNotEmpty()
  component: string;

  @IsString()
  @IsNotEmpty()
  action: string;

  @IsDateString()
  serviceDate: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  cost?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  odometerKm?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}
