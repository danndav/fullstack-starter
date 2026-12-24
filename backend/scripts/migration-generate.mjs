#!/usr/bin/env node
// Usage:
//   npm run migration:generate -- AddPhoneToUsers          compare entities with the database and write the SQL
//   npm run migration:generate -- BackfillPhones --empty   an empty migration to fill in by hand
// Writes src/aop/db/migrations/<timestamp>-<Name>.ts and adds it to src/aop/db/migrations/index.ts.
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const [name, flag] = process.argv.slice(2);
const empty = flag === '--empty';
if (!name || !/^[A-Z][A-Za-z0-9]+$/.test(name)) {
  console.error('Give the migration a PascalCase name: npm run migration:generate -- AddPhoneToUsers');
  process.exit(1);
}

const dir = 'src/aop/db/migrations';
const before = new Set(readdirSync(dir));

try {
  if (empty) {
    execSync(`npx typeorm migration:create ${dir}/${name}`, { stdio: 'inherit' });
  } else {
    execSync('npx nest build', { stdio: 'inherit' });
    execSync(`npx typeorm -d dist/aop/db/data-source.js migration:generate ${dir}/${name} --pretty`, {
      stdio: 'inherit',
    });
  }
} catch {
  // TypeORM has already printed why (most often: nothing changed, or the database is not running).
  process.exit(1);
}

const created = readdirSync(dir).find((file) => !before.has(file) && file.endsWith('.ts'));
if (!created) {
  console.error('No migration was written (are the entities and the database already in step?).');
  process.exit(1);
}

const className = /export class (\w+)/.exec(readFileSync(`${dir}/${created}`, 'utf8'))?.[1];
const indexPath = `${dir}/index.ts`;
let index = readFileSync(indexPath, 'utf8');
const importLine = `import { ${className} } from './${created.replace(/\.ts$/, '.js')}';\n`;
const lastImport = index.lastIndexOf('import ');
const endOfLastImport = index.indexOf('\n', lastImport) + 1;
index = index.slice(0, endOfLastImport) + importLine + index.slice(endOfLastImport);
index = index.replace(/export const migrations = \[([^\]]*)\];/s, (_match, list) => {
  const entries = list
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  return `export const migrations = [${[...entries, className].join(', ')}];`;
});
writeFileSync(indexPath, index);
execSync(`npx prettier --write ${indexPath} ${dir}/${created}`, { stdio: 'inherit' });

console.log(
  `\nCreated ${dir}/${created} and added ${className} to ${indexPath}. Review it, then: npm run migration:run`,
);
