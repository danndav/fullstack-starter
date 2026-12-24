import { Body, Controller, Get, HttpCode, HttpStatus, Post, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiCookieAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';

import {
  AUTH_COOKIE_NAME,
  authCookieOptions,
  clearAuthCookieOptions,
} from '../../../../../aop/authentication/auth-cookie.js';
import { Public } from '../../../../../aop/authentication/decorators/public.decorator.js';
import { AuthCtx, Ctx } from '../../../../../aop/context/context.decorator.js';
import type { AuthenticatedContext, RequestContext } from '../../../../../aop/context/context.interface.js';
import { AuthService } from '../../../application/services/auth.service.js';
import { LoginDto } from '../dto/input/login.dto.js';
import { RegisterDto } from '../dto/input/register.dto.js';
import { AuthResponseDto } from '../dto/output/auth-response.dto.js';
import { UserResponseDto } from '../dto/output/user-response.dto.js';

// Brute-force guard for the routes that take a password.
const PASSWORD_ROUTE_LIMIT = { default: { limit: 10, ttl: 60_000 } };

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @Public()
  @Throttle(PASSWORD_ROUTE_LIMIT)
  @ApiOperation({ summary: 'Create an account and sign in' })
  @ApiOkResponse({ type: AuthResponseDto })
  async register(
    @Body() body: RegisterDto,
    @Ctx() ctx: RequestContext,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthResponseDto> {
    const result = await this.authService.register(body, ctx);
    response.cookie(AUTH_COOKIE_NAME, result.accessToken, authCookieOptions());
    return result;
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @Throttle(PASSWORD_ROUTE_LIMIT)
  @ApiOperation({ summary: 'Sign in with email and password' })
  @ApiOkResponse({ type: AuthResponseDto })
  async login(
    @Body() body: LoginDto,
    @Ctx() ctx: RequestContext,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthResponseDto> {
    const result = await this.authService.login(body, ctx);
    response.cookie(AUTH_COOKIE_NAME, result.accessToken, authCookieOptions());
    return result;
  }

  @Post('logout')
  @Public()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Sign out (clears the auth cookie)' })
  logout(@Res({ passthrough: true }) response: Response): void {
    response.clearCookie(AUTH_COOKIE_NAME, clearAuthCookieOptions());
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'The signed-in user' })
  @ApiOkResponse({ type: UserResponseDto })
  me(@AuthCtx() ctx: AuthenticatedContext): Promise<UserResponseDto> {
    return this.authService.me(ctx);
  }
}
