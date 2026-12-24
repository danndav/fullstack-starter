import { CreateUsersTable1735000000000 } from './1735000000000-CreateUsersTable.js';
import { CreateNotesTable1735000001000 } from './1735000001000-CreateNotesTable.js';

/**
 * Every migration, oldest first. Listed by hand (not a glob) so they also work in tests and in bundled
 * deploys such as AWS Lambda. `npm run migration:generate -- <Name>` adds new ones here for you;
 * a unit test fails if a migration file is missing from this list.
 */
export const migrations = [CreateUsersTable1735000000000, CreateNotesTable1735000001000];
