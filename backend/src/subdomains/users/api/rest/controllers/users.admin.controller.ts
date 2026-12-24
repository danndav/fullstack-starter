import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiCookieAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { Roles } from '../../../../../aop/authentication/decorators/roles.decorator.js';
import { PaginationQueryDto } from '../../../../generic/pagination/pagination-query.dto.js';
import { UsersAdminService } from '../../../application/services/users.admin.service.js';
import { PaginatedUsersResponseDto } from '../dto/output/user-response.dto.js';

@ApiTags('Users (admin)')
@ApiBearerAuth()
@ApiCookieAuth()
@Controller('admin/users')
@Roles('ADMIN')
export class UsersAdminController {
  constructor(private readonly usersAdminService: UsersAdminService) {}

  @Get()
  @ApiOperation({ summary: 'List all users (admins only)' })
  @ApiOkResponse({ type: PaginatedUsersResponseDto })
  list(@Query() query: PaginationQueryDto): Promise<PaginatedUsersResponseDto> {
    return this.usersAdminService.list(query);
  }
}
