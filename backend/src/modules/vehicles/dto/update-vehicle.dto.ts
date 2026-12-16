import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class UpdateVehicleDto {
  @IsOptional()
  @IsString()
  brand?: string;

  @IsOptional()
  @IsString()
  model?: string;

  @IsOptional()
  @IsInt()
  @Min(1950)
  year?: number;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsDateString()
  purchaseDate?: string;
}
