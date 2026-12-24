import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule, type JwtModuleOptions } from '@nestjs/jwt';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { UsersInfrastructureModule } from '../../subdomains/users/infrastructure/infrastructure.module.js';
import { env } from '../config/env.js';
import { AuthGuard } from './guards/auth.guard.js';
import { RolesGuard } from './guards/roles.guard.js';
import { TokenService } from './token.service.js';

@Module({
  imports: [
    JwtModule.register({
      secret: env.JWT_SECRET,
      signOptions: {
        algorithm: 'HS256',
        expiresIn: env.JWT_EXPIRES_IN as NonNullable<JwtModuleOptions['signOptions']>['expiresIn'],
      },
    }),
    // 100 requests a minute per IP across the API; auth routes set a tighter limit with @Throttle.
    ThrottlerModule.forRoot({
      throttlers: [{ name: 'default', ttl: 60_000, limit: 100 }],
      skipIf: () => env.NODE_ENV === 'test',
    }),
    UsersInfrastructureModule,
  ],
  providers: [
    TokenService,
    // Order matters: rate limit first, then who are you, then are you allowed.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
  exports: [TokenService],
})
export class AuthenticationModule {}
