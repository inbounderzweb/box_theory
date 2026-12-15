"use server";

import { revalidatePath } from "next/cache";
import { isValidObjectId } from "mongoose";
import { getCurrentUser } from "@/lib/dal";
import { can } from "@/lib/permissions";
import { allFields, getContentPage } from "@/config/site-content";
import { getMediaById } from "@/services/media.service";
import { getSavedContent, savePageContent, type SavedImage } from "@/services/site-content.service";
import { logAction } from "@/services/audit.service";

export type ContentState = { ok?: boolean; message?: string } | undefined;

export async function saveContentAction(pageId: string, _prev: ContentState, formData: FormData): Promise<ContentState> {
  const user = await getCurrentUser();
  if (!can(user.role, "update", "settings")) return { message: "You do not have permission to change page content. Ask an administrator for access." };
  const page = getContentPage(pageId);
  if (!page) return { message: "This page no longer exists." };

  const saved = await getSavedContent(pageId);
  const values: Record<string, string> = {};
  const images: Record<string, SavedImage> = {};

  // Only fields defined for the page are read, and only changed ones are stored, so untouched text keeps following the default.
  for (const field of allFields(page)) {
    if (field.type === "image") {
      const mediaId = String(formData.get(`img:${field.key}`) ?? "");
      if (mediaId) {
        const media = isValidObjectId(mediaId) ? await getMediaById(mediaId) : null;
        if (!media) return { message: `The picture chosen for “${field.label}” is no longer in the library. Please select another.` };
        images[field.key] = { url: media.secureUrl, publicId: media.publicId };
      } else if (saved.images[field.key] && formData.get(`keep:${field.key}`) === "1") {
        // A picture that is saved but no longer in the library cannot be re-picked: keep it.
        images[field.key] = saved.images[field.key];
      }
      continue;
    }
    const value = String(formData.get(`t:${field.key}`) ?? "").trim().slice(0, field.type === "textarea" ? 800 : 200);
    if (value && value !== field.default) values[field.key] = value;
  }

  try {
    await savePageContent(pageId, values, images, user.id);
  } catch (error) {
    console.error("Failed to save page content", error);
    return { message: "The changes could not be saved. Please try again." };
  }

  await logAction({ userId: user.id, action: "UPDATE", entity: "SiteContent", entityId: pageId });
  revalidatePath("/", "layout");
  return { ok: true };
}
