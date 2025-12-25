import { Resend } from "resend";

export type IssueEmailDetails = {
  type: string;
  title: string;
  description: string;
  priority?: string | null;
  status?: string | null;
};

export class EmailService {
  private readonly resend: Resend;
  private readonly fromEmail: string;

  public constructor(params?: { apiKey?: string; fromEmail?: string }) {
    const apiKey = params?.apiKey ?? EmailService.readApiKeyFromEnv();
    this.resend = new Resend(apiKey);
    this.fromEmail = params?.fromEmail ?? process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev";
  }

  private static readApiKeyFromEnv(): string {
    const value = process.env.RESEND_API_KEY;

    if (typeof value !== "string" || value.trim().length === 0) {
      throw new Error("RESEND_API_KEY is not set");
    }

    return value;
  }

  public async sendWelcomeEmail(userEmail: string): Promise<void> {
    const subject = "Welcome to ApniSec";
    const html = this.renderWelcomeTemplate();

    await this.resend.emails.send({
      from: this.fromEmail,
      to: userEmail,
      subject,
      html,
    });
  }

  public async sendIssueCreatedEmail(userEmail: string, issueDetails: IssueEmailDetails): Promise<void> {
    const subject = `Issue Created: ${issueDetails.title}`;
    const html = this.renderIssueCreatedTemplate(issueDetails);

    await this.resend.emails.send({
      from: this.fromEmail,
      to: userEmail,
      subject,
      html,
    });
  }

  private renderWelcomeTemplate(): string {
    return `
      <div style="font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial; line-height: 1.5;">
        <h1 style="margin: 0 0 12px;">Welcome to ApniSec</h1>
        <p style="margin: 0 0 12px;">Your account is ready. You can now log in and start managing your security issues.</p>
        <p style="margin: 0; color: #555;">If you did not create this account, you can ignore this email.</p>
      </div>
    `;
  }

  private renderIssueCreatedTemplate(details: IssueEmailDetails): string {
    const safe = (value: string | null | undefined) => (value && value.trim().length > 0 ? value : "—");

    return `
      <div style="font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial; line-height: 1.5;">
        <h1 style="margin: 0 0 12px;">Issue created</h1>
        <p style="margin: 0 0 12px;">A new issue has been created in your account:</p>

        <table style="border-collapse: collapse; width: 100%; max-width: 720px;">
          <tr>
            <td style="padding: 8px 0; color: #555; width: 140px;">Type</td>
            <td style="padding: 8px 0;">${safe(details.type)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #555;">Title</td>
            <td style="padding: 8px 0;">${safe(details.title)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #555;">Description</td>
            <td style="padding: 8px 0;">${safe(details.description)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #555;">Priority</td>
            <td style="padding: 8px 0;">${safe(details.priority ?? null)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #555;">Status</td>
            <td style="padding: 8px 0;">${safe(details.status ?? null)}</td>
          </tr>
        </table>

        <p style="margin: 16px 0 0; color: #555;">— ApniSec</p>
      </div>
    `;
  }
}
