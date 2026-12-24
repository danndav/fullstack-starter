import { createParamDecorator, type ExecutionContext, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';

import { AppLogger } from '../observability/logger.js';
import type { AuthenticatedContext, RequestContext } from './context.interface.js';

export function buildRequestContext(request: Request): RequestContext {
  const traceId = request.traceId ?? 'no-trace-id';
  const currentUser = request.user ?? null;
  const logger = new AppLogger(traceId, currentUser ? { userId: currentUser.id } : {});

  return { traceId, logger, currentUser };
}

/** `@Ctx() ctx: RequestContext` — for routes that may be called signed in or not. */
export const Ctx = createParamDecorator((_data: unknown, executionContext: ExecutionContext): RequestContext => {
  return buildRequestContext(executionContext.switchToHttp().getRequest<Request>());
});

/** `@AuthCtx() ctx: AuthenticatedContext` — for routes that need a signed-in user. */
export const AuthCtx = createParamDecorator(
  (_data: unknown, executionContext: ExecutionContext): AuthenticatedContext => {
    const context = buildRequestContext(executionContext.switchToHttp().getRequest<Request>());

    if (!context.currentUser) {
      throw new UnauthorizedException();
    }

    return context as AuthenticatedContext;
  },
);
