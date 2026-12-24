import { DataSource } from 'typeorm';

import { databaseOptions } from './database-options.js';

/**
 * Used only by the TypeORM CLI (`npm run migration:*`), which runs it from dist/ after `nest build`.
 * The app itself finds entities through TypeOrmModule.forFeature (autoLoadEntities).
 */
export default new DataSource({
  ...databaseOptions,
  entities: [`${import.meta.dirname}/../../subdomains/**/domain/entities/*.entity.js`],
});
