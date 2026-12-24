import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';

import type { AuthUser } from '../../../../aop/context/context.interface.js';
import { pageToSkipTake } from '../../../generic/pagination/paginated.js';
import { User } from '../../domain/entities/user.entity.js';

@Injectable()
export class UserRepository {
  constructor(@InjectRepository(User) private readonly repository: Repository<User>) {}

  findByEmail(email: string): Promise<User | null> {
    return this.repository.findOne({ where: { email } });
  }

  findById(id: string): Promise<User | null> {
    return this.repository.findOne({ where: { id } });
  }

  /** Used by the auth guard on every request: only the columns it needs. */
  async findAuthUser(id: string): Promise<AuthUser | null> {
    const user = await this.repository.findOne({ where: { id }, select: { id: true, email: true, role: true } });
    return user ? { id: user.id, email: user.email, role: user.role } : null;
  }

  save(user: User): Promise<User> {
    return this.repository.save(user);
  }

  findPage(page: number, limit: number): Promise<[User[], number]> {
    return this.repository.findAndCount({ order: { createdAt: 'DESC' }, ...pageToSkipTake(page, limit) });
  }
}
