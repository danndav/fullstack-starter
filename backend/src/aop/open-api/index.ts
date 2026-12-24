import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AUTH_COOKIE_NAME } from '../authentication/auth-cookie.js';
import { env } from '../config/env.js';

/** Interactive API docs at /docs (JSON at /docs/json). Off in production. */
export function setupOpenApi(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('API')
    .setDescription('Backend API. Sign in with POST /auth/login, then call the other routes.')
    .setVersion('1.0')
    .addBearerAuth()
    .addCookieAuth(AUTH_COOKIE_NAME)
    .addServer(`http://localhost:${env.PORT}`)
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document, { jsonDocumentUrl: 'docs/json' });
}
