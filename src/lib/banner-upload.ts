import "server-only";
import { randomUUID } from "node:crypto";
import { cloudinary } from "@/lib/cloudinary";
import { BANNER_RULES, BANNER_SLOT_LABELS, bannerFormatError, bannerSizeError } from "@/lib/banner-rules";
import { SLOT_KIND, type BannerAsset } from "@/services/landing-banner.service";
import type { BannerSlot } from "@/models/LandingBanner";

// Banner files go from the browser straight to Cloudinary, because Vercel rejects request bodies over about 4.5 MB.

const publicIdPrefix = (slot: BannerSlot) => `boxtheory/landing-banner/${slot}-`;

export function isBannerUploadId(slot: BannerSlot, publicId: unknown): publicId is string {
  return typeof publicId === "string" && publicId.startsWith(publicIdPrefix(slot));
}

/** Signs one upload for one slot. The API secret never leaves the server. */
export function createBannerUploadTicket(slot: BannerSlot) {
  const kind = SLOT_KIND[slot];
  const { cloud_name, api_key, api_secret } = cloudinary.config();
  // Every field here is covered by the signature, so the browser cannot change it.
  const params = {
    allowed_formats: BANNER_RULES[kind].extensions.join(","),
    overwrite: "false", // a verified file must not be replaceable afterwards
    public_id: `${publicIdPrefix(slot)}${randomUUID()}`,
    timestamp: String(Math.round(Date.now() / 1000)),
  };
  const signature = cloudinary.utils.api_sign_request(params, api_secret!);
  return {
    url: `https://api.cloudinary.com/v1_1/${cloud_name}/${kind}/upload`,
    fields: { ...params, api_key: api_key!, signature },
  };
}

/** Checks what Cloudinary actually stored, since the browser's own size and type checks can be bypassed. */
export async function verifyBannerUpload(
  slot: BannerSlot,
  publicId: string
): Promise<{ ok: true; asset: BannerAsset } | { ok: false; error: string }> {
  const kind = SLOT_KIND[slot];
  const label = BANNER_SLOT_LABELS[slot];

  let stored: { secure_url: string; public_id: string; bytes: number; format: string };
  try {
    stored = await cloudinary.api.resource(publicId, { resource_type: kind });
  } catch (error) {
    console.error(`Cloudinary lookup failed for ${publicId}:`, error);
    return { ok: false, error: `${label}: the uploaded file could not be confirmed. Please try again.` };
  }

  const name = `${label.toLowerCase()} file`;
  if (stored.bytes > BANNER_RULES[kind].maxBytes) {
    return { ok: false, error: bannerSizeError(label, kind, { name, size: stored.bytes }) };
  }
  if (!(BANNER_RULES[kind].extensions as readonly string[]).includes(stored.format)) {
    return { ok: false, error: bannerFormatError(label, kind, name) };
  }
  // QuickTime (.mov) files do not play in every browser: have Cloudinary deliver them as H.264 MP4.
  const url = stored.format === "mov"
    ? stored.secure_url.replace("/video/upload/", "/video/upload/vc_h264,f_mp4/").replace(/\.mov$/i, ".mp4")
    : stored.secure_url;
  return { ok: true, asset: { url, publicId: stored.public_id, resourceType: kind, bytes: stored.bytes } };
}
