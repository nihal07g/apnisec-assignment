import { IssueHandler } from "../../../../backend/handlers/IssueHandler";

type Params = {
  params: { id: string };
};

export async function GET(req: Request, { params }: Params) {
  const handler = new IssueHandler();
  return handler.getOne(req, params.id);
}

export async function PUT(req: Request, { params }: Params) {
  const handler = new IssueHandler();
  return handler.update(req, params.id);
}

export async function DELETE(req: Request, { params }: Params) {
  const handler = new IssueHandler();
  return handler.delete(req, params.id);
}
