import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { RateLimitMiddleware } from "./backend/middleware/RateLimitMiddleware";

class RouteProtector {
  private readonly cookieName: string;

  public constructor(params?: { cookieName?: string }) {
    this.cookieName = params?.cookieName ?? "auth_token";
  }

  public getToken(req: NextRequest): string | null {
    const token = req.cookies.get(this.cookieName)?.value;
    return token && token.trim().length > 0 ? token : null;
  }

  public protect(req: NextRequest): NextResponse | null {
    const token = this.getToken(req);

    if (token) {
      return null;
    }

    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", req.nextUrl.pathname);

    return NextResponse.redirect(url);
  }
}

class MiddlewarePipeline {
  private readonly protector: RouteProtector;
  private readonly rateLimit: RateLimitMiddleware;

  public constructor(params?: { protector?: RouteProtector; rateLimit?: RateLimitMiddleware }) {
    this.protector = params?.protector ?? new RouteProtector();
    this.rateLimit = params?.rateLimit ?? new RateLimitMiddleware();
  }

  public run(req: NextRequest): NextResponse {
    try {
      const state = this.rateLimit.check(req, null);

      const protectedRes = this.protector.protect(req);
      const res = protectedRes ?? NextResponse.next();

      for (const [key, value] of Object.entries(state.toHeaders())) {
        res.headers.set(key, value);
      }

      return res;
    } catch (error) {
      const exceeded = this.rateLimit.handleExceeded(error);
      if (exceeded) {
        const res = NextResponse.json({ error: exceeded.message }, { status: exceeded.statusCode });
        for (const [key, value] of Object.entries(exceeded.headers)) {
          res.headers.set(key, value);
        }
        return res;
      }

      // Fail closed for unexpected errors.
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
  }
}

export function middleware(req: NextRequest) {
  const pipeline = new MiddlewarePipeline();
  return pipeline.run(req);
}

export const config = {
  matcher: ["/dashboard/:path*", "/profile/:path*"],
};
