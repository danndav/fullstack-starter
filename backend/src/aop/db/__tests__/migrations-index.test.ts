import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import { migrations } from '../migrations/index.js';

describe('migrations index', () => {
  it('lists every migration file, oldest first', () => {
    const files = readdirSync(join(import.meta.dirname, '../migrations'))
      .filter((file) => /^\d+-.+\.ts$/.test(file))
      .sort();

    const expected = files.map((file) => {
      const [timestamp, name] = file.replace(/\.ts$/, '').split('-');
      return `${name}${timestamp}`;
    });

    expect(migrations.map((migration) => migration.name)).toEqual(expected);
  });
});
