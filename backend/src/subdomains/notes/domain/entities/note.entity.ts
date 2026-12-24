import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { BaseEntity } from '../../../../aop/db/entities/base.entity.js';
import { User } from '../../../users/domain/entities/user.entity.js';

/** Example subdomain: each note belongs to one user, and only that user can see or change it. */
@Entity('notes')
@Index('ix_notes_owner_created', ['ownerId', 'createdAt'])
export class Note extends BaseEntity {
  @Column({ name: 'owner_id', type: 'uuid' })
  ownerId: string;

  /** Declared so the foreign key (and its cascade delete) is part of the schema. Not loaded by default. */
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'owner_id', foreignKeyConstraintName: 'fk_notes_owner' })
  owner?: User;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text', default: '' })
  body: string;
}
