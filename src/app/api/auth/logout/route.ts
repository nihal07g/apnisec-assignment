import { AuthHandler } from "../../../../backend/handlers/AuthHandler";

export async function POST(req: Request) {
  const handler = new AuthHandler();
  // Stateless JWT logout: client clears token.
  return handler.logout(req);
}
