import "server-only";
import nodemailer from "nodemailer";

export type MailInput = { to: string; subject: string; text: string; html?: string; replyTo?: string };

export function isMailConfigured() {
  return Boolean(process.env.SMTP_HOST);
}

/** Sends one email over SMTP. Returns false (never throws) when mail isn't configured or fails. */
export async function sendMail(input: MailInput): Promise<boolean> {
  if (!isMailConfigured()) return false;
  const port = Number(process.env.SMTP_PORT) || 587;
  try {
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
    await transport.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, ...input });
    return true;
  } catch (error) {
    console.error("Sending email failed:", error);
    return false;
  }
}

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
