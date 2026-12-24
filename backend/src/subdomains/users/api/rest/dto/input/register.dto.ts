import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, Length, MaxLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'ada@example.com' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({}, { message: 'Enter a valid email address' })
  @MaxLength(320)
  email: string;

  @ApiProperty({ example: 'Ada Lovelace' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(1, 100, { message: 'Name must be 1 to 100 characters' })
  name: string;

  @ApiProperty({ minLength: 8, maxLength: 72, example: 'correct-horse-battery' })
  @IsString()
  // bcrypt only reads the first 72 bytes, so longer passwords would be silently cut.
  @Length(8, 72, { message: 'Password must be 8 to 72 characters' })
  password: string;
}
