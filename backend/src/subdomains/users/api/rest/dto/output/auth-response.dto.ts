import { ApiProperty } from '@nestjs/swagger';

import { UserResponseDto } from './user-response.dto.js';

export class AuthResponseDto {
  @ApiProperty({ type: UserResponseDto })
  user: UserResponseDto;

  @ApiProperty({
    description:
      'For API and mobile clients (send as `Authorization: Bearer <token>`). Browsers can ignore it: the same token is set as an httpOnly cookie.',
  })
  accessToken: string;
}
