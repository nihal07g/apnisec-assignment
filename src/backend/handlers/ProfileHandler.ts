import { NextResponse } from "next/server";

import { AppError } from "../errors/AppError";
import { ProfileService } from "../services/ProfileService";
import { RateLimitExceededError, RateLimiter, type RateLimitState } from "../rate-limit/RateLimiter";
import { AuthMiddleware } from "../middleware/AuthMiddleware";

export class ProfileHandler {
  private readonly profileService: ProfileService;
  private readonly rateLimiter: RateLimiter;
  private readonly authMiddleware: AuthMiddleware;

  public constructor(params?: {
    profileService?: ProfileService;
    rateLimiter?: RateLimiter;
    authMiddleware?: AuthMiddleware;
  }) {
    this.profileService = params?.profileService ?? new ProfileService();
    this.rateLimiter = params?.rateLimiter ?? new RateLimiter();
    this.authMiddleware = params?.authMiddleware ?? new AuthMiddleware();
  }

  public async get(req: Request): Promise<NextResponse> {
    let rateLimitState: RateLimitState | null = null;

    try {
      rateLimitState = this.applyRateLimit(req);
      const userId = this.requireUserId(req);
      const user = await this.profileService.getProfile(userId);
      const res = NextResponse.json(this.sanitizeUser(user), { status: 200 });
      return this.withRateLimitHeaders(res, rateLimitState);
    } catch (error) {
      return this.handleError(error, rateLimitState);
    }
  }

  public async update(req: Request): Promise<NextResponse> {
    let rateLimitState: RateLimitState | null = null;

    try {
      rateLimitState = this.applyRateLimit(req);
      const userId = this.requireUserId(req);
      const body = await this.safeJson(req);
      const user = await this.profileService.updateProfile(userId, body);
      const res = NextResponse.json(this.sanitizeUser(user), { status: 200 });
      return this.withRateLimitHeaders(res, rateLimitState);
    } catch (error) {
      return this.handleError(error, rateLimitState);
    }
  }

  private applyRateLimit(req: Request): RateLimitState {
    const userId = this.authMiddleware.tryGetUserId(req);
    const identifier = this.rateLimiter.getIdentifier(req, userId ?? undefined);
    return this.rateLimiter.checkLimit(identifier);
  }

  private withRateLimitHeaders(response: NextResponse, state: RateLimitState | null): NextResponse {
    if (!state) return response;

    for (const [key, value] of Object.entries(state.toHeaders())) {
      response.headers.set(key, value);
    }

    return response;
  }

  private async safeJson(req: Request): Promise<unknown> {
    try {
      return await req.json();
    } catch {
      throw new AppError("Invalid JSON body", 400);
    }
  }

  private requireUserId(req: Request): string {
    return this.authMiddleware.requireUserId(req);
  }

  private sanitizeUser(user: unknown): unknown {
    if (typeof user !== "object" || user === null || Array.isArray(user)) {
      return user;
    }

    const record = { ...(user as Record<string, unknown>) };
    if ("password" in record) {
      delete record.password;
    }

    return record;
  }

  private handleError(error: unknown, rateLimitState: RateLimitState | null): NextResponse {
    if (error instanceof RateLimitExceededError) {
      const res = NextResponse.json({ error: error.message }, { status: error.statusCode });
      for (const [key, value] of Object.entries(error.headers)) {
        res.headers.set(key, value);
      }
      return res;
    }

    if (error instanceof AppError) {
      const res = NextResponse.json({ error: error.message }, { status: error.statusCode });
      return this.withRateLimitHeaders(res, rateLimitState);
    }

    console.error("Unhandled error in ProfileHandler", error);
    const res = NextResponse.json({ error: "Internal server error" }, { status: 500 });
    return this.withRateLimitHeaders(res, rateLimitState);
  }
}
