import type { Issue, IssueType, Prisma } from "../../../generated/prisma";

import { PrismaSingleton } from "../../lib/prisma";

export type IssueFilter = {
  type?: IssueType;
};

export class IssueRepository {
  private readonly prisma = PrismaSingleton.client;

  public constructor() {
    // Repository
  }

  public async createIssue(data: Prisma.IssueCreateInput): Promise<Issue> {
    return this.prisma.issue.create({ data });
  }

  public async getIssuesByUser(userId: string, filter?: IssueFilter): Promise<Issue[]> {
    return this.prisma.issue.findMany({
      where: {
        userId,
        ...(filter?.type ? { type: filter.type } : {}),
      },
      orderBy: { createdAt: "desc" },
    });
  }

  public async getIssueById(id: string): Promise<Issue | null> {
    return this.prisma.issue.findUnique({ where: { id } });
  }

  public async updateIssue(id: string, data: Prisma.IssueUpdateInput): Promise<Issue> {
    return this.prisma.issue.update({ where: { id }, data });
  }

  public async deleteIssue(id: string): Promise<Issue> {
    return this.prisma.issue.delete({ where: { id } });
  }
}
