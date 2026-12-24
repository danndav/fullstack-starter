import { Column, Entity, Index } from 'typeorm';

import { ROLES, type Role } from '../../../../aop/context/context.interface.js';
import { BaseEntity } from '../../../../aop/db/entities/base.entity.js';

@Entity('users')
// One account per email among live (not soft-deleted) users.
@Index('uq_users_email', ['email'], { unique: true, where: '"deleted_at" IS NULL' })
export class User extends BaseEntity {
  /** Always stored trimmed and lowercased. */
  @Column({ type: 'varchar', length: 320 })
  email: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  /** bcrypt hash. Never returned by the API (see UserFactory.toResponse). */
  @Column({ name: 'password_hash', type: 'varchar', length: 100 })
  passwordHash: string;

  @Column({ type: 'enum', enum: ROLES, enumName: 'user_role', default: 'USER' })
  role: Role;
}
