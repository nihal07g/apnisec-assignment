import { AppError } from "./AppError";

export class NotFoundError extends AppError {
  public constructor(message: string = "Not found") {
    super(message, 404);
  }
}
