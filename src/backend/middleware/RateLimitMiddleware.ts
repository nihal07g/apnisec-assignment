import type { NextRequest } from "next/server";

import { RateLimitExceededError, RateLimiter, type RateLimitState } from "../rate-limit/RateLimiter";

export class RateLimitMiddleware {
  private readonly rateLimiter: RateLimiter;

  public constructor(params?: { rateLimiter?: RateLimiter }) {
    this.rateLimiter = params?.rateLimiter ?? new RateLimiter();
  }

  public check(req: NextRequest, userId?: string | null): RateLimitState {
    const identifier = this.rateLimiter.getIdentifier(req, userId ?? undefined);
    return this.rateLimiter.checkLimit(identifier);
  }

  public handleExceeded(error: unknown): RateLimitExceededError | null {
    if (error instanceof RateLimitExceededError) {
      return error;
    }

    return null;
  }
}
