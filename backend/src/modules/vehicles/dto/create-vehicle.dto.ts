import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateVehicleDto {
  @IsUUID()
  userId: string;

  @IsString()
  @IsNotEmpty()
  brand: string;

  @IsString()
  @IsNotEmpty()
  model: string;

  @IsInt()
  @Min(1950)
  year: number;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsOptional()
  @IsDateString()
  purchaseDate?: string;
}
