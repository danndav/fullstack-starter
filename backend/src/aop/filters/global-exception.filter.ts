import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';

import { buildRequestContext } from '../context/context.decorator.js';

export interface ErrorBody {
  statusCode: number;
  code: string;
  message: string;
  details?: string[];
  path: string;
  traceId: string;
  timestamp: string;
}

const CODES: Record<number, string> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  413: 'PAYLOAD_TOO_LARGE',
  422: 'UNPROCESSABLE_ENTITY',
  429: 'TOO_MANY_REQUESTS',
};

/**
 * One error shape for the whole API. 4xx messages go to the caller as written;
 * anything unexpected becomes a generic 500 so internals (SQL, stack traces) never leak.
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const { logger, traceId } = buildRequestContext(request);

    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const isServerError = status >= 500;

    let message = 'Something went wrong. Please try again later.';
    let details: string[] | undefined;

    if (exception instanceof HttpException && !isServerError) {
      const body = exception.getResponse();
      const raw = typeof body === 'string' ? body : (body as { message?: unknown }).message;
      if (Array.isArray(raw)) {
        details = raw.map(String);
        message = details[0] ?? exception.message;
      } else if (typeof raw === 'string') {
        message = raw;
      } else {
        message = exception.message;
      }
    }

    if (isServerError) {
      logger.error(`${request.method} ${request.originalUrl} failed`, {
        error: exception instanceof Error ? exception.message : String(exception),
        stack: exception instanceof Error ? exception.stack : undefined,
      });
    } else {
      logger.warn(`${request.method} ${request.originalUrl} -> ${status}`, { message });
    }

    const errorBody: ErrorBody = {
      statusCode: status,
      code: CODES[status] ?? (isServerError ? 'INTERNAL_SERVER_ERROR' : 'ERROR'),
      message,
      ...(details && details.length > 1 ? { details } : {}),
      path: request.originalUrl,
      traceId,
      timestamp: new Date().toISOString(),
    };

    response.status(status).json(errorBody);
  }
}
