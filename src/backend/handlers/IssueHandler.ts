import { NextResponse } from "next/server";

import type { IssueType } from "../../../generated/prisma";

import { AppError } from "../errors/AppError";
import { ValidationError } from "../errors/ValidationError";
import { IssueService } from "../services/IssueService";
import { RateLimiter, RateLimitExceededError, type RateLimitState } from "../rate-limit/RateLimiter";
import { AuthMiddleware } from "../middleware/AuthMiddleware";

export class IssueHandler {
  private readonly issueService: IssueService;
  private readonly rateLimiter: RateLimiter;
  private readonly authMiddleware: AuthMiddleware;

  public constructor(params?: { issueService?: IssueService; rateLimiter?: RateLimiter; authMiddleware?: AuthMiddleware }) {
    this.issueService = params?.issueService ?? new IssueService();
    this.rateLimiter = params?.rateLimiter ?? new RateLimiter();
    this.authMiddleware = params?.authMiddleware ?? new AuthMiddleware();
  }

  public async getAll(req: Request): Promise<NextResponse> {
    let rateLimitState: RateLimitState | null = null;

    try {
      rateLimitState = this.applyRateLimit(req);

      const userId = this.requireUserId(req);
      const type = this.readTypeFilter(req);

      const issues = await this.issueService.getIssuesForUser(userId, type ?? undefined);

      return this.withRateLimitHeaders(NextResponse.json(issues, { status: 200 }), rateLimitState);
    } catch (error) {
      return this.handleError(error, rateLimitState);
    }
  }

  public async getOne(req: Request, id: string): Promise<NextResponse> {
    let rateLimitState: RateLimitState | null = null;

    try {
      rateLimitState = this.applyRateLimit(req);

      const userId = this.requireUserId(req);
      const issue = await this.issueService.getIssueForUser(userId, id);

      return this.withRateLimitHeaders(NextResponse.json(issue, { status: 200 }), rateLimitState);
    } catch (error) {
      return this.handleError(error, rateLimitState);
    }
  }

  public async create(req: Request): Promise<NextResponse> {
    let rateLimitState: RateLimitState | null = null;

    try {
      rateLimitState = this.applyRateLimit(req);

      const userId = this.requireUserId(req);
      const body = await this.safeJson(req);

      const issue = await this.issueService.createIssue(userId, body);

      return this.withRateLimitHeaders(NextResponse.json(issue, { status: 201 }), rateLimitState);
    } catch (error) {
      return this.handleError(error, rateLimitState);
    }
  }

  public async update(req: Request, id: string): Promise<NextResponse> {
    let rateLimitState: RateLimitState | null = null;

    try {
      rateLimitState = this.applyRateLimit(req);

      const userId = this.requireUserId(req);
      const body = await this.safeJson(req);

      const issue = await this.issueService.updateIssueForUser(userId, id, body);

      return this.withRateLimitHeaders(NextResponse.json(issue, { status: 200 }), rateLimitState);
    } catch (error) {
      return this.handleError(error, rateLimitState);
    }
  }

  public async delete(req: Request, id: string): Promise<NextResponse> {
    let rateLimitState: RateLimitState | null = null;

    try {
      rateLimitState = this.applyRateLimit(req);

      const userId = this.requireUserId(req);
      const issue = await this.issueService.deleteIssueForUser(userId, id);

      return this.withRateLimitHeaders(NextResponse.json(issue, { status: 200 }), rateLimitState);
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
      throw new AppError("Invalid JSON body", 400);
    }
  }

  private requireUserId(req: Request): string {
    return this.authMiddleware.requireUserId(req);
  }

  private readTypeFilter(req: Request): IssueType | null {
    const url = new URL(req.url);
    const raw = url.searchParams.get("type");
    if (!raw) return null;

    const normalized = raw.trim().toLowerCase();

    if (normalized === "cloud-security" || normalized === "cloud_security" || normalized === "cloud security") {
      return "CLOUD_SECURITY" as IssueType;
    }

    if (
      normalized === "red-team-assessment" ||
      normalized === "red_team_assessment" ||
      normalized === "red team assessment"
    ) {
      return "RED_TEAM_ASSESSMENT" as IssueType;
    }

    if (normalized === "vapt") {
      return "VAPT" as IssueType;
    }

    throw new ValidationError("Invalid type filter");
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

    console.error("Unhandled error in IssueHandler", error);
    const res = NextResponse.json({ error: "Internal server error" }, { status: 500 });
    return this.withRateLimitHeaders(res, rateLimitState);
  }
}
