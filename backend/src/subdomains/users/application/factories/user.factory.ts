import type { UserResponseDto } from '../../api/rest/dto/output/user-response.dto.js';
import { User } from '../../domain/entities/user.entity.js';

export class UserFactory {
  static create(input: { email: string; name: string; passwordHash: string }): User {
    const user = new User();
    user.email = input.email;
    user.name = input.name;
    user.passwordHash = input.passwordHash;
    user.role = 'USER';
    return user;
  }

  /** The only way a user leaves the API: no password hash, no soft-delete column. */
  static toResponse(user: User): UserResponseDto {
    return { id: user.id, email: user.email, name: user.name, role: user.role, createdAt: user.createdAt };
  }
}
