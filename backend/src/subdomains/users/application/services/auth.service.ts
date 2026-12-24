import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';

import { TokenService } from '../../../../aop/authentication/token.service.js';
import type { AuthenticatedContext, RequestContext } from '../../../../aop/context/context.interface.js';
import type { LoginDto } from '../../api/rest/dto/input/login.dto.js';
import type { RegisterDto } from '../../api/rest/dto/input/register.dto.js';
import type { AuthResponseDto } from '../../api/rest/dto/output/auth-response.dto.js';
import type { UserResponseDto } from '../../api/rest/dto/output/user-response.dto.js';
import { UserRepository } from '../../infrastructure/repositories/user.repository.js';
import { UserFactory } from '../factories/user.factory.js';
import { PasswordHasher } from '../ports/password-hasher.js';

const UNIQUE_VIOLATION = '23505';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly passwords: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async register(input: RegisterDto, ctx: RequestContext): Promise<AuthResponseDto> {
    if (await this.users.findByEmail(input.email)) {
      throw new ConflictException('An account with this email already exists');
    }

    const user = UserFactory.create({
      email: input.email,
      name: input.name,
      passwordHash: await this.passwords.hash(input.password),
    });

    let saved;
    try {
      saved = await this.users.save(user);
    } catch (error) {
      // Two sign-ups with the same email at the same moment: the unique index catches the second.
      if ((error as { code?: string }).code === UNIQUE_VIOLATION) {
        throw new ConflictException('An account with this email already exists');
      }
      throw error;
    }

    ctx.logger.info('User registered', { userId: saved.id });
    return this.issue(saved);
  }

  async login(input: LoginDto, ctx: RequestContext): Promise<AuthResponseDto> {
    const user = await this.users.findByEmail(input.email);
    const passwordOk = await this.passwords.verify(input.password, user?.passwordHash);

    if (!user || !passwordOk) {
      ctx.logger.warn('Failed sign-in');
      // Same message for "no such email" and "wrong password".
      throw new UnauthorizedException('Invalid email or password');
    }

    ctx.logger.info('User signed in', { userId: user.id });
    return this.issue(user);
  }

  async me(ctx: AuthenticatedContext): Promise<UserResponseDto> {
    const user = await this.users.findById(ctx.currentUser.id);
    if (!user) throw new UnauthorizedException();
    return UserFactory.toResponse(user);
  }

  private async issue(user: Parameters<typeof UserFactory.toResponse>[0]): Promise<AuthResponseDto> {
    const accessToken = await this.tokens.sign({ id: user.id, email: user.email, role: user.role });
    return { user: UserFactory.toResponse(user), accessToken };
  }
}
