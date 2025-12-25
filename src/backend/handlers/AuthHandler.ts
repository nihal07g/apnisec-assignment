import { NextResponse } from "next/server";

import { AppError } from "../errors/AppError";
import { AuthService } from "../services/AuthService";
import { RateLimitExceededError, RateLimiter, type RateLimitState } from "../rate-limit/RateLimiter";
import { AuthMiddleware } from "../middleware/AuthMiddleware";

export class AuthHandler {
  private readonly authService: AuthService;
  private readonly rateLimiter: RateLimiter;
  private readonly authMiddleware: AuthMiddleware;
  private readonly cookieName: string;

  public constructor(params?: { authService?: AuthService; rateLimiter?: RateLimiter; authMiddleware?: AuthMiddleware }) {
    this.authService = params?.authService ?? new AuthService();
    this.rateLimiter = params?.rateLimiter ?? new RateLimiter();
    this.authMiddleware = params?.authMiddleware ?? new AuthMiddleware();
    this.cookieName = "auth_token";
  }

  public async register(req: Request): Promise<NextResponse> {
    let rateLimitState: RateLimitState | null = null;

    try {
      rateLimitState = this.applyRateLimit(req);
      const body = await this.safeJson(req);
      const result = await this.authService.register(body);

      const res = NextResponse.json(result, { status: 201 });
      this.setAuthCookie(res, result.token);

      return this.withRateLimitHeaders(res, rateLimitState);
    } catch (error) {
      return this.handleError(error, rateLimitState);
    }
  }

  public async login(req: Request): Promise<NextResponse> {
    let rateLimitState: RateLimitState | null = null;

    try {
      rateLimitState = this.applyRateLimit(req);
      const body = await this.safeJson(req);
      const result = await this.authService.login(body);

      const res = NextResponse.json(result, { status: 200 });
      this.setAuthCookie(res, result.token);

      return this.withRateLimitHeaders(res, rateLimitState);
    } catch (error) {
      return this.handleError(error, rateLimitState);
    }
  }

  public async me(req: Request): Promise<NextResponse> {
    let rateLimitState: RateLimitState | null = null;

    try {
      rateLimitState = this.applyRateLimit(req);
      const token = this.authMiddleware.requireToken(req);
      const user = await this.authService.getCurrentUser(token);
      return this.withRateLimitHeaders(NextResponse.json(this.sanitizeUser(user), { status: 200 }), rateLimitState);
    } catch (error) {
      return this.handleError(error, rateLimitState);
    }
  }

  public async logout(req: Request): Promise<NextResponse> {
    let rateLimitState: RateLimitState | null = null;

    try {
      rateLimitState = this.applyRateLimit(req);
      const res = NextResponse.json({ ok: true }, { status: 200 });
      this.clearAuthCookie(res);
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

    const headers = state.toHeaders();
    for (const [key, value] of Object.entries(headers)) {
      response.headers.set(key, value);
    }

    return response;
  }

  private async safeJson(req: Request): Promise<unknown> {
    try {
      return await req.json();
    } catch {
      // Treat invalid JSON as validation failure.
      throw new AppError("Invalid JSON body", 400);
    }
  }

  private setAuthCookie(response: NextResponse, token: string): void {
    response.cookies.set(this.cookieName, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60, // 1 hour
    });
  }

  private clearAuthCookie(response: NextResponse): void {
    response.cookies.set(this.cookieName, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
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

    // Avoid leaking internal errors.
    console.error("Unhandled error in AuthHandler", error);
    const res = NextResponse.json({ error: "Internal server error" }, { status: 500 });
    return this.withRateLimitHeaders(res, rateLimitState);
  }
}
