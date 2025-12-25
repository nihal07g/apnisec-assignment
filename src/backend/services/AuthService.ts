import bcrypt from "bcrypt";

import type { Prisma, User } from "../../../generated/prisma";

import { JwtService } from "../../lib/jwt";
import { EmailService } from "../../lib/email";
import { UnauthorizedError } from "../errors/UnauthorizedError";
import { ValidationError } from "../errors/ValidationError";
import { NotFoundError } from "../errors/NotFoundError";
import { AuthValidator, type AuthLoginInput, type AuthRegisterInput } from "../validators/AuthValidator";
import { UserRepository } from "../repositories/UserRepository";

export class AuthService {
  private readonly authValidator: AuthValidator;
  private readonly userRepository: UserRepository;
  private readonly jwtService: JwtService;
  private readonly emailService: EmailService;
  private readonly saltRounds: number;

  public constructor(params?: {
    authValidator?: AuthValidator;
    userRepository?: UserRepository;
    jwtService?: JwtService;
    emailService?: EmailService;
    saltRounds?: number;
  }) {
    this.authValidator = params?.authValidator ?? new AuthValidator();
    this.userRepository = params?.userRepository ?? new UserRepository();
    this.jwtService = params?.jwtService ?? new JwtService();
    this.emailService = params?.emailService ?? new EmailService();
    this.saltRounds = params?.saltRounds ?? 10;
  }

  public async register(data: unknown): Promise<{ token: string }> {
    const input = this.authValidator.validateRegister(data);

    const existing = await this.userRepository.findByEmail(input.email);
    if (existing) {
      throw new ValidationError("Email already in use");
    }

    const passwordHash = await bcrypt.hash(input.password, this.saltRounds);

    const createData: Prisma.UserCreateInput = {
      email: input.email,
      password: passwordHash,
    };

    const user = await this.userRepository.createUser(createData);

    const userId = this.extractUserId(user);
    const token = this.jwtService.sign({ sub: userId });

    await this.trySendWelcomeEmail(user);

    return { token };
  }

  private async trySendWelcomeEmail(user: User): Promise<void> {
    try {
      await this.emailService.sendWelcomeEmail(user.email);
    } catch (error) {
      // Email is non-critical; don't block registration.
      console.error("Failed to send welcome email", error);
    }
  }

  public async login(data: unknown): Promise<{ token: string }> {
    const input = this.authValidator.validateLogin(data);

    const user = await this.userRepository.findByEmail(input.email);
    if (!user) {
      throw new UnauthorizedError("Invalid credentials");
    }

    const hashedPassword = this.extractUserPasswordHash(user);
    const ok = await bcrypt.compare(input.password, hashedPassword);

    if (!ok) {
      throw new UnauthorizedError("Invalid credentials");
    }

    const userId = this.extractUserId(user);
    const token = this.jwtService.sign({ sub: userId });

    return { token };
  }

  public async getCurrentUser(token: string): Promise<unknown> {
    if (typeof token !== "string" || token.trim().length === 0) {
      throw new UnauthorizedError("Missing token");
    }

    const payload = this.jwtService.verify(token);
    const userId = this.extractUserIdFromJwtPayload(payload);

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    return user;
  }

  private extractUserIdFromJwtPayload(payload: object): string {
    const record = payload as Record<string, unknown>;

    const possible = record.sub ?? record.userId ?? record.id;

    if (typeof possible !== "string" || possible.trim().length === 0) {
      throw new UnauthorizedError("Invalid token payload");
    }

    return possible;
  }

  private extractUserId(user: unknown): string {
    const record = user as Record<string, unknown>;

    const id = record.id;
    if (typeof id !== "string" || id.trim().length === 0) {
      throw new UnauthorizedError("User record missing id");
    }

    return id;
  }

  private extractUserPasswordHash(user: unknown): string {
    const record = user as Record<string, unknown>;

    // Convention: store password hash in `password`.
    const value = record.password;

    if (typeof value !== "string" || value.length === 0) {
      throw new UnauthorizedError("User record missing password hash");
    }

    return value;
  }
}
