import "server-only";
import { sendMail, escapeHtml } from "@/lib/mailer";
import { getEmailRecipients } from "@/services/settings.service";
import type { VisitorStats } from "@/services/analytics.service";

type EnquiryMail = {
  name: string; company?: string; email?: string; phone?: string; subject?: string;
  packagingRequirement?: string; estimatedQuantity?: string; message: string;
};

/** Emails the configured enquiry address about a new enquiry. Never throws. */
export async function notifyNewEnquiry(e: EnquiryMail) {
  try {
    const { enquiries } = await getEmailRecipients();
    if (!enquiries) return;
    const rows: [string, string | undefined][] = [
      ["Name", e.name], ["Company", e.company], ["Email", e.email], ["Phone", e.phone],
      ["Packaging", e.packagingRequirement], ["Quantity", e.estimatedQuantity], ["Message", e.message],
    ];
    const present = rows.filter((r): r is [string, string] => Boolean(r[1]));
    await sendMail({
      to: enquiries,
      replyTo: e.email || undefined,
      subject: `New enquiry: ${e.subject || e.name}`,
      text: present.map(([k, v]) => `${k}: ${v}`).join("\n"),
      html: `<table cellpadding="6">${present.map(([k, v]) => `<tr><td><b>${k}</b></td><td>${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`).join("")}</table>`,
    });
  } catch (error) {
    console.error("Enquiry notification failed:", error);
  }
}

/** Emails a traffic summary to the configured traffic-report address. Returns the outcome for the UI. */
export async function sendTrafficReport(stats: VisitorStats): Promise<{ ok: boolean; message: string }> {
  const { traffic } = await getEmailRecipients();
  if (!traffic) return { ok: false, message: "No email address set. Add one in Settings." };
  const list = (title: string, rows: { label: string; count: number }[]) =>
    `${title}\n${rows.length ? rows.map((r) => `  ${r.label}: ${r.count}`).join("\n") : "  No data yet."}`;
  const period = (label: string, v: { views: number; visitors: number }) => `${label}: ${v.visitors} visitors, ${v.views} page views`;
  const text = [
    "Website traffic report", "",
    period("Today", stats.today), period("Last 7 days", stats.week), period("Last 30 days", stats.month), "",
    list("Top pages (30 days)", stats.topPages), "", list("Devices", stats.devices), "", list("Referrers", stats.referrers),
  ].join("\n");
  const sent = await sendMail({ to: traffic, subject: "Website traffic report", text, html: `<pre style="font:14px/1.5 sans-serif">${escapeHtml(text)}</pre>` });
  return sent
    ? { ok: true, message: `Report sent to ${traffic}.` }
    : { ok: false, message: "Couldn't send the email. Check the SMTP settings on the server." };
}
