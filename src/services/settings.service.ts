import "server-only";
import { connectToDatabase } from "@/lib/mongodb";
import { SiteSettings } from "@/models/SiteSettings";
import { siteConfig } from "@/config/site";
import type { SettingsInput } from "@/validations/settings.schema";

export async function getSiteSettings() {
  await connectToDatabase();
  const settings = await SiteSettings.findOne().lean();
  if (settings) return settings;

  // No settings document yet — fall back to the build-time config so the
  // form has sensible starting values instead of appearing empty.
  return {
    siteName: siteConfig.name,
    tagline: siteConfig.tagline,
    contactEmail: "",
    enquiryNotificationEmail: "",
    trafficReportEmail: "",
    contactPhone: "",
    address: "",
  };
}

export async function updateSiteSettings(input: SettingsInput, userId: string) {
  await connectToDatabase();
  return SiteSettings.findOneAndUpdate(
    {},
    { ...input, updatedBy: userId },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
}

/** Resolves who gets which email. Each address falls back to the next: traffic → enquiry → contact email. */
export async function getEmailRecipients() {
  await connectToDatabase();
  const s = await SiteSettings.findOne().lean();
  const contact = s?.contactEmail || "";
  const enquiries = s?.enquiryNotificationEmail || contact;
  const traffic = s?.trafficReportEmail || enquiries;
  return { enquiries, traffic };
}
