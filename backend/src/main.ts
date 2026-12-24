import { env, isProduction } from './aop/config/env.js';
import { appLogger } from './aop/observability/logger.js';
import { API_PREFIX, createApp } from './app.js';

const app = await createApp();
await app.listen(env.PORT);

appLogger.info(`API listening on http://localhost:${env.PORT}/${API_PREFIX}`);
if (!isProduction) {
  appLogger.info(`API docs on http://localhost:${env.PORT}/docs`);
}
