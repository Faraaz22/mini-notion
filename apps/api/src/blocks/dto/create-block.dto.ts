import { IsString, IsInt, IsNotEmpty } from 'class-validator';

export class CreateBlockDto {
  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsNotEmpty()
  content: string;

  @IsInt()
  position: number;
}
