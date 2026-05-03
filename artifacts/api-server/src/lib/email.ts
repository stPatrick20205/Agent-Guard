import type { Logger } from "pino";
import nodemailer, { type Transporter } from "nodemailer";

type EmailAlertParams = {
  to: string;
  workspaceName: string;
  appName: string | null;
  decision: "block" | "review";
  riskLevel: string;
  action: string;
  reason: string;
  promptInjectionDetected: boolean;
  logId: number | null;
  logDeepLink: string | null;
  logger: Logger;
};

/**
 * Build an absolute URL pointing at the log entry inside the AgentGuard
 * dashboard. Falls back to null if no public app URL is known so the email
 * can render without a broken link.
 */
export function buildLogDeepLink(logId: number | null): string | null {
  if (logId == null) return null;
  const explicit = process.env["PUBLIC_APP_URL"];
  const replitDomain = process.env["REPLIT_DEV_DOMAIN"];
  const base = explicit?.replace(/\/+$/, "") ?? (replitDomain ? `https://${replitDomain}` : null);
  if (!base) return null;
  return `${base}/logs?logId=${logId}`;
}

let cachedTransporter: Transporter | null = null;
let cachedTransporterKey: string | null = null;

function getTransporter(user: string, pass: string): Transporter {
  const key = `${user}:${pass.length}`;
  if (cachedTransporter && cachedTransporterKey === key) {
    return cachedTransporter;
  }
  cachedTransporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
  cachedTransporterKey = key;
  return cachedTransporter;
}

export async function sendDecisionAlert(params: EmailAlertParams): Promise<void> {
  const { to, workspaceName, appName, decision, riskLevel, action, reason, promptInjectionDetected, logId, logDeepLink, logger } = params;

  const gmailUser = process.env["GMAIL_USER"];
  const gmailAppPassword = process.env["GMAIL_APP_PASSWORD"];
  const fromAddress = process.env["GMAIL_FROM_NAME"]
    ? `${process.env["GMAIL_FROM_NAME"]} <${gmailUser}>`
    : gmailUser
      ? `AgentGuard Alerts <${gmailUser}>`
      : null;

  const subject = decision === "block"
    ? `[AgentGuard] BLOCKED: ${action} (${riskLevel})`
    : `[AgentGuard] Review needed: ${action} (${riskLevel})`;

  const labelColor = decision === "block" ? "#ef4444" : "#f59e0b";
  const labelText = decision === "block" ? "BLOCKED" : "REVIEW";

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; background: #0a0a0a; color: #e5e5e5; border-radius: 12px;">
      <div style="display: inline-block; padding: 4px 10px; background: ${labelColor}1a; color: ${labelColor}; border: 1px solid ${labelColor}40; border-radius: 6px; font-size: 11px; font-weight: 700; letter-spacing: 0.5px; margin-bottom: 16px;">${labelText}</div>
      <h2 style="margin: 0 0 8px 0; font-size: 18px; color: #fff;">AgentGuard intercepted an action in <strong>${appName ?? workspaceName}</strong></h2>
      <p style="color: #999; font-size: 14px; margin: 0 0 20px 0;">${reason}</p>
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <tr><td style="padding: 8px 0; color: #777; width: 120px;">Action</td><td style="padding: 8px 0; font-family: monospace;">${action}</td></tr>
        <tr><td style="padding: 8px 0; color: #777;">Risk level</td><td style="padding: 8px 0; text-transform: uppercase;">${riskLevel}</td></tr>
        <tr><td style="padding: 8px 0; color: #777;">Decision</td><td style="padding: 8px 0; text-transform: uppercase; color: ${labelColor}; font-weight: 600;">${decision}</td></tr>
        ${promptInjectionDetected ? `<tr><td style="padding: 8px 0; color: #777;">Prompt injection</td><td style="padding: 8px 0; color: #ef4444;">DETECTED</td></tr>` : ""}
        ${logId != null ? `<tr><td style="padding: 8px 0; color: #777;">Log ID</td><td style="padding: 8px 0; font-family: monospace;">#${logId}</td></tr>` : ""}
      </table>
      ${logDeepLink ? `
      <div style="margin-top: 24px;">
        <a href="${logDeepLink}" style="display: inline-block; padding: 10px 18px; background: ${labelColor}; color: #0a0a0a; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 13px;">
          View this log in AgentGuard →
        </a>
      </div>
      ` : ""}
      <p style="color: #555; font-size: 12px; margin-top: 24px;">You can disable these alerts in your AgentGuard Settings.</p>
    </div>
  `;

  const text = `[${labelText}] AgentGuard intercepted an action in ${appName ?? workspaceName}\n\n` +
    `Action: ${action}\nRisk: ${riskLevel}\nDecision: ${decision}\nReason: ${reason}\n` +
    (promptInjectionDetected ? `Prompt injection: DETECTED\n` : "") +
    (logId != null ? `Log ID: #${logId}\n` : "") +
    (logDeepLink ? `\nView this log: ${logDeepLink}\n` : "");

  if (!gmailUser || !gmailAppPassword || !fromAddress) {
    logger.info({ to, subject, decision, riskLevel, action }, "[email] GMAIL_USER / GMAIL_APP_PASSWORD not set; would-send alert logged only");
    return;
  }

  try {
    const transporter = getTransporter(gmailUser, gmailAppPassword);
    const info = await transporter.sendMail({
      from: fromAddress,
      to,
      subject,
      html,
      text,
    });

    logger.info({ to, decision, action, messageId: info.messageId }, "[email] Decision alert sent via Gmail SMTP");
  } catch (err) {
    logger.error({ err, to }, "[email] Failed to send alert via Gmail SMTP");
  }
}

type VerificationParams = {
  to: string;
  link: string;
  logger: Logger;
};

export async function sendVerificationEmail(params: VerificationParams): Promise<void> {
  const { to, link, logger } = params;

  const gmailUser = process.env["GMAIL_USER"];
  const gmailAppPassword = process.env["GMAIL_APP_PASSWORD"];
  const fromAddress = process.env["GMAIL_FROM_NAME"]
    ? `${process.env["GMAIL_FROM_NAME"]} <${gmailUser}>`
    : gmailUser
      ? `AgentGuard <${gmailUser}>`
      : null;

  const subject = "Confirm your AgentGuard email";

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 520px; margin: 0 auto; padding: 28px; background: #0a0a0a; color: #e5e5e5; border-radius: 12px;">
      <h2 style="margin: 0 0 12px 0; font-size: 20px; color: #fff;">Confirm your email</h2>
      <p style="color: #aaa; font-size: 14px; line-height: 1.55; margin: 0 0 20px 0;">
        Click the button below to verify <strong style="color:#fff">${to}</strong> for your AgentGuard account.
        Once verified, we can send you alert emails and issue your verification certificate.
      </p>
      <div style="margin: 24px 0;">
        <a href="${link}" style="display: inline-block; padding: 12px 22px; background: #F5821F; color: #0a0a0a; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 14px;">
          Verify my email →
        </a>
      </div>
      <p style="color: #777; font-size: 12px; margin: 16px 0 0 0;">
        This link expires in 24 hours. If the button doesn't work, copy this URL into your browser:
      </p>
      <p style="color: #888; font-size: 12px; word-break: break-all; font-family: monospace; margin: 6px 0 0 0;">${link}</p>
      <p style="color: #555; font-size: 12px; margin-top: 24px;">If you didn't sign up for AgentGuard, ignore this email.</p>
    </div>
  `;

  const text = `Confirm your AgentGuard email\n\nVerify ${to} by visiting:\n${link}\n\nThis link expires in 24 hours.\n`;

  if (!gmailUser || !gmailAppPassword || !fromAddress) {
    logger.info({ to, link }, "[email] GMAIL_USER / GMAIL_APP_PASSWORD not set; would-send verification email logged only");
    return;
  }

  try {
    const transporter = getTransporter(gmailUser, gmailAppPassword);
    const info = await transporter.sendMail({ from: fromAddress, to, subject, html, text });
    logger.info({ to, messageId: info.messageId }, "[email] Verification email sent via Gmail SMTP");
  } catch (err) {
    logger.error({ err, to }, "[email] Failed to send verification email via Gmail SMTP");
  }
}
