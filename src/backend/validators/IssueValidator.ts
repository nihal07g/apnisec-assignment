import type { IssueType, Prisma } from "../../../generated/prisma";

import { ValidationError } from "../errors/ValidationError";
import { Validator } from "./Validator";

export type IssueCreateInput = {
  type: IssueType;
  title: string;
  description: string;
  priority?: string;
  status?: string;
};
export type IssueUpdateInput = Prisma.IssueUpdateInput;

export class IssueValidator extends Validator {
  public constructor() {
    super();
  }

  public validateCreate(data: unknown): IssueCreateInput {
    const record = this.requireRecord(data, "data");

    const type = this.parseIssueType(record.type);

    const title = this.requireString(record.title, "title");
    const description = this.requireString(record.description, "description");

    const priority = this.optionalTrimmedString(record.priority);
    const status = this.optionalTrimmedString(record.status);

    const result: IssueCreateInput = { type, title, description };
    if (priority) result.priority = priority;
    if (status) result.status = status;

    return result;
  }

  public validateUpdate(data: unknown): IssueUpdateInput {
    const record = this.requireRecord(data, "data");

    const result: Prisma.IssueUpdateInput = {};

    if (record.type !== undefined) {
      result.type = this.parseIssueType(record.type);
    }

    if (record.title !== undefined) {
      result.title = this.requireString(record.title, "title");
    }

    if (record.description !== undefined) {
      result.description = this.requireString(record.description, "description");
    }

    if (record.priority !== undefined) {
      result.priority = this.optionalNullableTrimmedString(record.priority);
    }

    if (record.status !== undefined) {
      result.status = this.optionalNullableTrimmedString(record.status);
    }

    return result;
  }

  private optionalTrimmedString(value: unknown): string | undefined {
    if (value === undefined || value === null) return undefined;
    if (typeof value !== "string") {
      throw new ValidationError("priority/status must be a string");
    }

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }

  private optionalNullableTrimmedString(value: unknown): string | null | undefined {
    if (value === undefined) return undefined;
    if (value === null) return null;

    if (typeof value !== "string") {
      throw new ValidationError("priority/status must be a string");
    }

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  private parseIssueType(value: unknown): IssueType {
    if (typeof value !== "string") {
      throw new ValidationError("type must be a string");
    }

    const normalized = value.trim().toLowerCase();

    // Accept common UI/API representations.
    if (normalized === "cloud security" || normalized === "cloud-security" || normalized === "cloud_security") {
      return "CLOUD_SECURITY" as IssueType;
    }

    if (
      normalized === "red team assessment" ||
      normalized === "red-team-assessment" ||
      normalized === "red_team_assessment"
    ) {
      return "RED_TEAM_ASSESSMENT" as IssueType;
    }

    if (normalized === "vapt") {
      return "VAPT" as IssueType;
    }

    // Also accept direct enum values.
    if (normalized === "cloud_security") return "CLOUD_SECURITY" as IssueType;
    if (normalized === "red_team_assessment") return "RED_TEAM_ASSESSMENT" as IssueType;

    throw new ValidationError("Invalid issue type");
  }
}
