import { randomUUID } from 'node:crypto';

import type { NextFunction, Request, Response } from 'express';

const TRACE_HEADER = 'x-trace-id';
const SAFE_TRACE_ID = /^[\w-]{1,64}$/;

/** Gives every request a trace id (kept from the caller's x-trace-id header when it is sane) and echoes it back. */
export function traceIdMiddleware(request: Request, response: Response, next: NextFunction): void {
  const incoming = request.header(TRACE_HEADER);
  const traceId = incoming && SAFE_TRACE_ID.test(incoming) ? incoming : randomUUID();

  request.traceId = traceId;
  response.setHeader(TRACE_HEADER, traceId);
  next();
}
