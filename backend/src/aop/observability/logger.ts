import { ConsoleLogger } from '@nestjs/common';

import { env } from '../config/env.js';

type Attributes = Record<string, unknown>;

const baseLogger = new ConsoleLogger('App', {
  // One JSON object per line in deployed stages (easy to search in CloudWatch, Datadog, etc.).
  json: env.NODE_ENV === 'production' || env.NODE_ENV === 'staging',
  logLevels: env.NODE_ENV === 'test' ? ['error'] : ['log', 'error', 'warn', 'debug', 'fatal'],
});

/**
 * Logger that stamps every line with the request's trace id and who made it.
 * Get one from the request context (`ctx.logger`) instead of creating it yourself.
 */
export class AppLogger {
  constructor(
    private readonly traceId: string = 'no-trace-id',
    private readonly fields: Attributes = {},
  ) {}

  child(fields: Attributes): AppLogger {
    return new AppLogger(this.traceId, { ...this.fields, ...fields });
  }

  debug(message: string, attributes?: Attributes): void {
    baseLogger.debug(this.format(message, attributes));
  }

  info(message: string, attributes?: Attributes): void {
    baseLogger.log(this.format(message, attributes));
  }

  warn(message: string, attributes?: Attributes): void {
    baseLogger.warn(this.format(message, attributes));
  }

  error(message: string, attributes?: Attributes): void {
    baseLogger.error(this.format(message, attributes));
  }

  private format(message: string, attributes?: Attributes): string {
    const extra = { ...this.fields, ...attributes };
    const suffix = Object.keys(extra).length > 0 ? ` ${JSON.stringify(extra)}` : '';
    return `[trace:${this.traceId}] ${message}${suffix}`;
  }
}

/** For code that runs outside a request (startup, scripts). */
export const appLogger = new AppLogger('system');
