import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/dal";
import { can } from "@/lib/permissions";
import { isBannerUploadId, verifyBannerUpload } from "@/lib/banner-upload";
import { deleteFromCloudinary } from "@/lib/cloudinary";
import { logAction } from "@/services/audit.service";
import { getLandingBanner, updateLandingBanner, deleteAllLandingBannerAssets, SLOT_KIND, type BannerAsset } from "@/services/landing-banner.service";
import { BANNER_SLOTS, type BannerSlot } from "@/models/LandingBanner";

export async function GET() {
  const user = await getCurrentUser();
  if (!can(user.role, "read", "settings")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return NextResponse.json(await getLandingBanner());
}

/**
 * Saves the banner. JSON body: `uploads` maps a slot to the publicId of a file already uploaded
 * to Cloudinary (see ./sign), and `removals` lists slots to clear.
 */
export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser();
  if (!can(user.role, "update", "settings")) {
    return NextResponse.json({ error: "You do not have permission to change the landing banner. Ask an administrator for access." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "The save request did not arrive completely. Check your connection and try again." }, { status: 400 });
  }

  const current = await getLandingBanner();
  const uploads: Partial<Record<BannerSlot, BannerAsset>> = {};
  const failures: string[] = [];
  for (const slot of BANNER_SLOTS) {
    const publicId: unknown = body.uploads?.[slot];
    // Accept only fresh uploads made for this slot, never a file that is already live.
    if (!isBannerUploadId(slot, publicId) || publicId === current[slot]?.publicId) continue;
    const result = await verifyBannerUpload(slot, publicId);
    if (result.ok) uploads[slot] = result.asset;
    else failures.push(result.error);
  }

  if (failures.length > 0) {
    // Nothing is saved, so remove this request's files from Cloudinary.
    await Promise.allSettled(
      BANNER_SLOTS.filter((slot) => isBannerUploadId(slot, body.uploads?.[slot]) && body.uploads[slot] !== current[slot]?.publicId).map((slot) =>
        deleteFromCloudinary(body.uploads[slot], SLOT_KIND[slot])
      )
    );
    return NextResponse.json({ error: failures.join(" ") }, { status: 422 });
  }

  const removals: BannerSlot[] = Array.isArray(body.removals)
    ? body.removals.filter((value: unknown): value is BannerSlot => (BANNER_SLOTS as readonly unknown[]).includes(value))
    : [];

  if (Object.keys(uploads).length === 0 && removals.length === 0) {
    return NextResponse.json({ error: "There is nothing to save. Choose a new file or remove an existing one first." }, { status: 400 });
  }

  let banner;
  try {
    banner = await updateLandingBanner({ uploads, removals }, user.id);
  } catch (error) {
    console.error("Failed to update landing banner", error);
    // Cloudinary rejects with a plain object carrying `message`, not always an Error instance.
    const reason = (error as { message?: string } | null)?.message;
    return NextResponse.json(
      { error: `The banner could not be saved, so no changes were made. ${reason ? `Reason: ${reason}` : "Please try again."}` },
      { status: 502 }
    );
  }
  await logAction({
    userId: user.id,
    action: "UPDATE",
    entity: "LandingBanner",
    metadata: { replaced: Object.keys(uploads), removed: removals },
  });

  revalidatePath("/");
  revalidatePath("/admin/landing-banner");

  return NextResponse.json(banner);
}

/** Removes every banner asset from the site and from Cloudinary. */
export async function DELETE() {
  const user = await getCurrentUser();
  if (!can(user.role, "update", "settings")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const deleted = await deleteAllLandingBannerAssets(user.id);
  await logAction({
    userId: user.id,
    action: "DELETE",
    entity: "LandingBanner",
    metadata: { deleted: deleted.map((a) => a.publicId) },
  });

  revalidatePath("/");
  revalidatePath("/admin/landing-banner");

  return NextResponse.json({ success: true, deleted: deleted.length });
}
