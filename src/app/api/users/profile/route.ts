import { ProfileHandler } from "../../../../backend/handlers/ProfileHandler";

export async function GET(req: Request) {
  const handler = new ProfileHandler();
  return handler.get(req);
}

export async function PUT(req: Request) {
  const handler = new ProfileHandler();
  return handler.update(req);
}
