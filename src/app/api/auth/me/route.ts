import { AuthHandler } from "../../../../backend/handlers/AuthHandler";

export async function GET(req: Request) {
  const handler = new AuthHandler();
  return handler.me(req);
}
