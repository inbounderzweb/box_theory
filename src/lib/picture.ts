import "server-only";
import { getMediaByPublicId } from "@/services/media.service";
import type { MediaItem } from "@/types/media";

/** The library entry for a saved picture, in the shape the media picker shows. */
export async function getPicture(image?: { url: string; publicId: string } | null): Promise<MediaItem | null> {
  if (!image) return null;
  const media = await getMediaByPublicId(image.publicId);
  if (media) return JSON.parse(JSON.stringify(media));
  // Not in the library: still show it. The empty id means "keep the current picture" on save.
  return { _id: "", publicId: image.publicId, secureUrl: image.url, resourceType: "image", bytes: 0, filename: "Current picture", folder: "", createdAt: "" };
}
