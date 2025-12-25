import { IssueHandler } from "../../../backend/handlers/IssueHandler";

export async function GET(req: Request) {
  const handler = new IssueHandler();
  return handler.getAll(req);
}

export async function POST(req: Request) {
  const handler = new IssueHandler();
  return handler.create(req);
}
