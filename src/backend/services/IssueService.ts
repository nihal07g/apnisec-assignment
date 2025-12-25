import type { Issue, IssueType, User } from "../../../generated/prisma";

import { NotFoundError } from "../errors/NotFoundError";
import { UnauthorizedError } from "../errors/UnauthorizedError";
import { IssueRepository } from "../repositories/IssueRepository";
import { IssueValidator, type IssueCreateInput, type IssueUpdateInput } from "../validators/IssueValidator";
import { UserRepository } from "../repositories/UserRepository";
import { EmailService } from "../../lib/email";

export class IssueService {
  private readonly issueRepository: IssueRepository;
  private readonly userRepository: UserRepository;
  private readonly issueValidator: IssueValidator;
  private readonly emailService: EmailService;

  public constructor(params?: {
    issueRepository?: IssueRepository;
    userRepository?: UserRepository;
    issueValidator?: IssueValidator;
    emailService?: EmailService;
  }) {
    this.issueRepository = params?.issueRepository ?? new IssueRepository();
    this.userRepository = params?.userRepository ?? new UserRepository();
    this.issueValidator = params?.issueValidator ?? new IssueValidator();
    this.emailService = params?.emailService ?? new EmailService();
  }

  public async createIssue(userId: string, data: unknown): Promise<Issue> {
    const input = this.issueValidator.validateCreate(data);

    const issue = await this.issueRepository.createIssue({
      type: input.type,
      title: input.title,
      description: input.description,
      priority: input.priority,
      status: input.status,
      user: { connect: { id: userId } },
    });

    await this.trySendIssueCreatedEmail(userId, issue);

    return issue;
  }

  public async getIssuesForUser(userId: string, type?: IssueType): Promise<Issue[]> {
    return this.issueRepository.getIssuesByUser(userId, type ? { type } : undefined);
  }

  public async getIssueForUser(userId: string, id: string): Promise<Issue> {
    const issue = await this.issueRepository.getIssueById(id);
    if (!issue) {
      throw new NotFoundError("Issue not found");
    }

    this.ensureOwnership(userId, issue.userId);

    return issue;
  }

  public async updateIssueForUser(userId: string, id: string, data: unknown): Promise<Issue> {
    const existing = await this.getIssueForUser(userId, id);

    const input = this.issueValidator.validateUpdate(data);

    return this.issueRepository.updateIssue(existing.id, input);
  }

  public async deleteIssueForUser(userId: string, id: string): Promise<Issue> {
    const existing = await this.getIssueForUser(userId, id);

    return this.issueRepository.deleteIssue(existing.id);
  }

  private ensureOwnership(requestingUserId: string, ownerUserId: string): void {
    if (requestingUserId !== ownerUserId) {
      throw new UnauthorizedError("You do not have access to this resource");
    }
  }

  private async trySendIssueCreatedEmail(userId: string, issue: Issue): Promise<void> {
    try {
      const user = (await this.userRepository.findById(userId)) as User | null;
      if (!user) {
        return;
      }

      await this.emailService.sendIssueCreatedEmail(user.email, {
        type: String(issue.type),
        title: issue.title,
        description: issue.description,
        priority: issue.priority ?? null,
        status: issue.status ?? null,
      });
    } catch (error) {
      console.error("Failed to send issue created email", error);
    }
  }
}
