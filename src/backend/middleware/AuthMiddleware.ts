import { JwtService } from "../../lib/jwt";
import { UnauthorizedError } from "../errors/UnauthorizedError";

export class AuthMiddleware {
  private readonly jwtService: JwtService;
  private readonly cookieName: string;

  public constructor(params?: { jwtService?: JwtService; cookieName?: string }) {
    this.jwtService = params?.jwtService ?? new JwtService();
    this.cookieName = params?.cookieName ?? "auth_token";
  }

  public requireToken(req: Request): string {
    const fromHeader = this.extractBearerTokenFromHeader(req);
    if (fromHeader) return fromHeader;

    const fromCookie = this.extractTokenFromCookie(req);
    if (fromCookie) return fromCookie;

    throw new UnauthorizedError("Missing authentication token");
  }

  public requireUserId(req: Request): string {
    const token = this.requireToken(req);
    const payload = this.jwtService.verify(token);
    return this.extractUserIdFromJwtPayload(payload);
  }

  public tryGetUserId(req: Request): string | null {
    try {
      const token = this.requireToken(req);
      const payload = this.jwtService.verify(token);
      return this.extractUserIdFromJwtPayload(payload);
    } catch {
      return null;
    }
  }

  private extractBearerTokenFromHeader(req: Request): string | null {
    const header = req.headers.get("authorization") ?? req.headers.get("Authorization");
    if (!header) return null;

    const match = /^Bearer\s+(.+)$/i.exec(header);
    if (!match) {
      throw new UnauthorizedError("Invalid Authorization header");
    }

    const token = match[1]?.trim();
    if (!token) {
      throw new UnauthorizedError("Invalid Authorization header");
    }

    return token;
  }

  private extractTokenFromCookie(req: Request): string | null {
    const cookieHeader = req.headers.get("cookie");
    if (!cookieHeader) return null;

    const token = this.readCookie(cookieHeader, this.cookieName);

    if (!token) return null;

    return token.trim();
  }

  private readCookie(cookieHeader: string, name: string): string | null {
    // Minimal cookie parser for Request headers.
    const parts = cookieHeader.split(";");

    for (const part of parts) {
      const [rawKey, ...rawValueParts] = part.split("=");
      if (!rawKey) continue;

      const key = rawKey.trim();
      if (key !== name) continue;

      const value = rawValueParts.join("=");
      return decodeURIComponent(value.trim());
    }

    return null;
  }

  private extractUserIdFromJwtPayload(payload: object): string {
    const record = payload as Record<string, unknown>;

    const possible = record.sub ?? record.userId ?? record.id;

    if (typeof possible !== "string" || possible.trim().length === 0) {
      throw new UnauthorizedError("Invalid token payload");
    }

    return possible;
  }
}
