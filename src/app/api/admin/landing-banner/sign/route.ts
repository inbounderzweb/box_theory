import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/dal";
import { can } from "@/lib/permissions";
import { createBannerUploadTicket } from "@/lib/banner-upload";
import { BANNER_SLOTS, type BannerSlot } from "@/models/LandingBanner";

/** Returns a signed ticket the browser uses to upload one banner file directly to Cloudinary. */
export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!can(user.role, "update", "settings")) {
    return NextResponse.json({ error: "You do not have permission to change the landing banner. Ask an administrator for access." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const slot = body?.slot as BannerSlot;
  if (!BANNER_SLOTS.includes(slot)) {
    return NextResponse.json({ error: "Unknown banner slot." }, { status: 400 });
  }

  return NextResponse.json(createBannerUploadTicket(slot));
}
