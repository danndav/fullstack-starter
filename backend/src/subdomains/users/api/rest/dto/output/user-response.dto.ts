import { ApiProperty } from '@nestjs/swagger';

import { ROLES, type Role } from '../../../../../../aop/context/context.interface.js';

export class UserResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'ada@example.com' })
  email: string;

  @ApiProperty({ example: 'Ada Lovelace' })
  name: string;

  @ApiProperty({ enum: ROLES })
  role: Role;

  @ApiProperty()
  createdAt: Date;
}

export class PaginatedUsersResponseDto {
  @ApiProperty({ type: [UserResponseDto] })
  data: UserResponseDto[];

  @ApiProperty({ example: { page: 1, limit: 20, total: 1, totalPages: 1 } })
  meta: { page: number; limit: number; total: number; totalPages: number };
}
