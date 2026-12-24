import { ApiProperty } from '@nestjs/swagger';

export class NoteResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  body: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class PaginatedNotesResponseDto {
  @ApiProperty({ type: [NoteResponseDto] })
  data: NoteResponseDto[];

  @ApiProperty({ example: { page: 1, limit: 20, total: 1, totalPages: 1 } })
  meta: { page: number; limit: number; total: number; totalPages: number };
}
