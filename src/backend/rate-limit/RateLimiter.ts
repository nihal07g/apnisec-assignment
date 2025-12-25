import { AppError } from "../errors/AppError";

type RateLimitEntry = {
  count: number;
  resetAtMs: number;
};

type GlobalWithRateLimitStore = typeof globalThis & {
  __rateLimitStore?: Map<string, RateLimitEntry>;
};

export class RateLimitState {
  private readonly limit: number;
  private readonly remaining: number;
  private readonly resetAtMs: number;

  public constructor(params: { limit: number; remaining: number; resetAtMs: number }) {
    this.limit = params.limit;
    this.remaining = params.remaining;
    this.resetAtMs = params.resetAtMs;
  }

  public toHeaders(): Record<string, string> {
    return {
      "X-RateLimit-Limit": String(this.limit),
      "X-RateLimit-Remaining": String(this.remaining),
      "X-RateLimit-Reset": String(Math.floor(this.resetAtMs / 1000)),
    };
  }
}

export class RateLimitExceededError extends AppError {
  public readonly headers: Record<string, string>;

  public constructor(state: RateLimitState) {
    super("Rate limit exceeded", 429);
    this.headers = state.toHeaders();
  }
}

export class RateLimiter {
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly store: Map<string, RateLimitEntry>;

  public constructor(params?: { limit?: number; windowMs?: number; store?: Map<string, RateLimitEntry> }) {
    this.limit = params?.limit ?? 100;
    this.windowMs = params?.windowMs ?? 15 * 60 * 1000;
    this.store = params?.store ?? RateLimiter.getDefaultStore();
  }

  private static getDefaultStore(): Map<string, RateLimitEntry> {
    // Persist across requests in dev and (best-effort) in serverless warm instances.
    const globalForStore = globalThis as GlobalWithRateLimitStore;
    if (!globalForStore.__rateLimitStore) {
      globalForStore.__rateLimitStore = new Map<string, RateLimitEntry>();
    }

    return globalForStore.__rateLimitStore;
  }

  public checkLimit(identifier: string): RateLimitState {
    const now = Date.now();

    const key = identifier.trim().length > 0 ? identifier.trim() : "unknown";

    const existing = this.store.get(key);

    if (!existing || now >= existing.resetAtMs) {
      const resetAtMs = now + this.windowMs;
      const entry: RateLimitEntry = { count: 1, resetAtMs };
      this.store.set(key, entry);

      return this.buildState(entry);
    }

    existing.count += 1;

    const state = this.buildState(existing);

    if (existing.count > this.limit) {
      throw new RateLimitExceededError(state);
    }

    return state;
  }

  public getIdentifier(req: Request, userId?: string): string {
    const ip = this.getIdentifierFromRequest(req);

    if (typeof userId === "string" && userId.trim().length > 0) {
      return `${ip}:user:${userId.trim()}`;
    }

    return `${ip}:anon`;
  }

  public getIdentifierFromRequest(req: Request): string {
    const forwardedFor = req.headers.get("x-forwarded-for");
    if (forwardedFor) {
      const first = forwardedFor.split(",")[0]?.trim();
      if (first) return first;
    }

    const realIp = req.headers.get("x-real-ip");
    if (realIp) return realIp.trim();

    const cfIp = req.headers.get("cf-connecting-ip");
    if (cfIp) return cfIp.trim();

    return "unknown";
  }

  private buildState(entry: RateLimitEntry): RateLimitState {
    const remaining = Math.max(0, this.limit - entry.count);

    return new RateLimitState({
      limit: this.limit,
      remaining,
      resetAtMs: entry.resetAtMs,
    });
  }
}
