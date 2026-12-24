import { type CanActivate, type ExecutionContext, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';

import { AUTH_COOKIE_NAME } from '../auth-cookie.js';
import { AUTH_USER_LOOKUP, type AuthUserLookup } from '../auth-user-lookup.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import { TokenService } from '../token.service.js';

/**
 * Registered globally. Reads the token from `Authorization: Bearer <token>` (API clients, mobile apps)
 * or the httpOnly `access_token` cookie (the web app), and puts the user on `request.user`.
 * `@Public()` routes still get `request.user` when a valid token is sent, but never fail.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokenService: TokenService,
    @Inject(AUTH_USER_LOOKUP) private readonly userLookup: AuthUserLookup,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(request);

    if (!token) {
      if (isPublic) return true;
      throw new UnauthorizedException();
    }

    try {
      const payload = await this.tokenService.verify(token);
      const user = await this.userLookup.findAuthUser(payload.sub);
      if (!user) throw new UnauthorizedException();
      request.user = user;
    } catch (error) {
      if (isPublic) return true;
      throw error instanceof UnauthorizedException ? error : new UnauthorizedException();
    }

    return true;
  }

  private extractToken(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    if (type === 'Bearer' && token) return token;

    const cookieToken: unknown = request.cookies?.[AUTH_COOKIE_NAME];
    return typeof cookieToken === 'string' && cookieToken.length > 0 ? cookieToken : undefined;
  }
}
