import { Injectable } from '@nestjs/common';

import type { Paginated } from '../../../generic/pagination/paginated.js';
import { toPaginated } from '../../../generic/pagination/paginated.js';
import type { PaginationQueryDto } from '../../../generic/pagination/pagination-query.dto.js';
import type { UserResponseDto } from '../../api/rest/dto/output/user-response.dto.js';
import { UserRepository } from '../../infrastructure/repositories/user.repository.js';
import { UserFactory } from '../factories/user.factory.js';

@Injectable()
export class UsersAdminService {
  constructor(private readonly users: UserRepository) {}

  async list(query: PaginationQueryDto): Promise<Paginated<UserResponseDto>> {
    const [users, total] = await this.users.findPage(query.page, query.limit);
    return toPaginated(
      users.map((user) => UserFactory.toResponse(user)),
      total,
      query.page,
      query.limit,
    );
  }
}
