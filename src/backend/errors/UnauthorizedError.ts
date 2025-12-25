import { AppError } from "./AppError";

export class UnauthorizedError extends AppError {
  public constructor(message: string = "Unauthorized") {
    super(message, 401);
  }
}
