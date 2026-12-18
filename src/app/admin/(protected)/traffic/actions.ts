"use server";

import { getCurrentUser } from "@/lib/dal";
import { can } from "@/lib/permissions";
import { getVisitorStats } from "@/services/analytics.service";
import { sendTrafficReport } from "@/services/notification.service";

export type TrafficReportState = { ok: boolean; message: string } | undefined;

export async function sendTrafficReportAction(): Promise<TrafficReportState> {
  const user = await getCurrentUser();
  if (!can(user.role, "read", "settings")) return { ok: false, message: "You do not have permission to do this." };
  return sendTrafficReport(await getVisitorStats(14));
}
