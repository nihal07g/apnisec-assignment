import jwt from "jsonwebtoken";

import { UnauthorizedError } from "../backend/errors/UnauthorizedError";

export class JwtService {
  private readonly secret: string;

  public constructor(secret?: string) {
    this.secret = secret ?? JwtService.readSecretFromEnv();
  }

  private static readSecretFromEnv(): string {
    const value = process.env.JWT_SECRET;

    if (typeof value !== "string" || value.trim().length === 0) {
      throw new Error("JWT_SECRET is not set");
    }

    return value;
  }

  public sign(payload: object, expiresIn: string = "1h"): string {
    return jwt.sign(payload, this.secret, { expiresIn });
  }

  public verify(token: string): object {
    try {
      const decoded = jwt.verify(token, this.secret);

      if (typeof decoded === "string") {
        return { sub: decoded };
      }

      return decoded as object;
    } catch {
      throw new UnauthorizedError("Invalid or expired token");
    }
  }
}
