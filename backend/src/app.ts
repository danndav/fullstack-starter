import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';

import { env, isProduction } from './aop/config/env.js';
import { traceIdMiddleware } from './aop/context/trace-id.middleware.js';
import { GlobalExceptionFilter } from './aop/filters/global-exception.filter.js';
import { setupOpenApi } from './aop/open-api/index.js';
import { RootModule } from './root.module.js';

export const API_PREFIX = 'api/v1';

/** Applies the same settings everywhere the app runs: the HTTP server, AWS Lambda and the e2e tests. */
export function configureApp(app: INestApplication): INestApplication {
  app.use(traceIdMiddleware);
  app.use(helmet());
  app.use(cookieParser());
  app.enableCors({ origin: env.CORS_ORIGINS, credentials: true });
  app.setGlobalPrefix(API_PREFIX, { exclude: ['docs', 'docs/json'] });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new GlobalExceptionFilter());
  app.enableShutdownHooks();

  if (!isProduction) {
    setupOpenApi(app);
  }

  return app;
}

export async function createApp(): Promise<INestApplication> {
  const app = await NestFactory.create(RootModule, {
    bufferLogs: false,
    logger: env.NODE_ENV === 'test' ? ['error'] : undefined,
  });
  return configureApp(app);
}
