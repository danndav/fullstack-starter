import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, Length, MaxLength } from 'class-validator';

export class CreateNoteDto {
  @ApiProperty({ example: 'Shopping list', maxLength: 200 })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(1, 200, { message: 'Title must be 1 to 200 characters' })
  title: string;

  @ApiPropertyOptional({ example: 'Eggs, milk, bread', maxLength: 10_000 })
  @IsOptional()
  @IsString()
  @MaxLength(10_000)
  body?: string;
}
