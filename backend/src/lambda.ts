/**
 * Optional: run the same app on AWS Lambda behind API Gateway (see serverless.yml).
 * The Nest app is created once per warm Lambda container and reused across requests.
 */
import { configure as serverlessExpress } from '@codegenie/serverless-express';
import type { Callback, Context, Handler } from 'aws-lambda';

import { createApp } from './app.js';

let cachedHandler: Handler | undefined;

async function bootstrap(): Promise<Handler> {
  const app = await createApp();
  await app.init();
  return serverlessExpress({ app: app.getHttpAdapter().getInstance() });
}

export const handler = async (event: unknown, context: Context, callback: Callback): Promise<unknown> => {
  cachedHandler ??= await bootstrap();
  return cachedHandler(event, context, callback);
};
