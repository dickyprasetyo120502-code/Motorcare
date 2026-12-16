import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class ChatAiDto {
  @IsUUID()
  userId: string;

  @IsString()
  @IsNotEmpty()
  message: string;
}
