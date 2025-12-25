import { ValidationError } from "../errors/ValidationError";

export abstract class Validator {
  protected constructor() {
    // Base class
  }

  protected requireRecord(value: unknown, fieldName: string): Record<string, unknown> {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      throw new ValidationError(`${fieldName} must be an object`);
    }

    return value as Record<string, unknown>;
  }

  protected requireString(value: unknown, fieldName: string): string {
    if (typeof value !== "string") {
      throw new ValidationError(`${fieldName} must be a string`);
    }

    const trimmed = value.trim();
    if (trimmed.length === 0) {
      throw new ValidationError(`${fieldName} is required`);
    }

    return trimmed;
  }

  protected validateEmail(email: string): void {
    // Pragmatic email validation: rejects obvious invalid formats.
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      throw new ValidationError("Invalid email format");
    }
  }

  protected validatePasswordMinLength(password: string, minLength: number): void {
    if (password.length < minLength) {
      throw new ValidationError(`Password must be at least ${minLength} characters`);
    }
  }
}
