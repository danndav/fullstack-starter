import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import type { AuthUser, Role } from '../context/context.interface.js';

export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: Role;
}

@Injectable()
export class TokenService {
  constructor(private readonly jwtService: JwtService) {}

  sign(user: AuthUser): Promise<string> {
    const payload: AccessTokenPayload = { sub: user.id, email: user.email, role: user.role };
    return this.jwtService.signAsync(payload);
  }

  /** Throws when the token is missing, expired, tampered with or signed with another secret. */
  verify(token: string): Promise<AccessTokenPayload> {
    return this.jwtService.verifyAsync<AccessTokenPayload>(token, { algorithms: ['HS256'] });
  }
}
