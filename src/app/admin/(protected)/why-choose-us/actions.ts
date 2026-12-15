"use server";

import { revalidatePath } from "next/cache";
import { isValidObjectId } from "mongoose";
import { getCurrentUser } from "@/lib/dal";
import { can } from "@/lib/permissions";
import { getMediaById } from "@/services/media.service";
import { setSiteContent, setSiteImage } from "@/services/site-image.service";
import { logAction } from "@/services/audit.service";
import { WHY_CHOOSE_US_CARD_COUNT, WHY_CHOOSE_US_KEY, type WhyChooseUsContent } from "@/config/why-choose-us";

export type SectionState = { ok?: boolean; message?: string } | undefined;

const text = (formData: FormData, name: string, max: number) => String(formData.get(name) ?? "").trim().slice(0, max);

export async function saveWhyChooseUsAction(_prev: SectionState, formData: FormData): Promise<SectionState> {
  const user = await getCurrentUser();
  if (!can(user.role, "update", "settings")) {
    return { message: "You do not have permission to change this section. Ask an administrator for access." };
  }

  const cards = Array.from({ length: WHY_CHOOSE_US_CARD_COUNT }, (_, i) => ({
    title: text(formData, `card${i}Title`, 120),
    body: text(formData, `card${i}Body`, 300),
  }));
  const content: WhyChooseUsContent = {
    eyebrow: text(formData, "eyebrow", 80),
    heading: text(formData, "heading", 120),
    headingAccent: text(formData, "headingAccent", 60),
    intro: text(formData, "intro", 300),
    cards,
  };
  if (!content.heading || cards.some((c) => !c.title)) return { message: "The heading and every card title are required." };

  // The form sends the id of a library picture; empty means "use the default picture".
  const mediaId = String(formData.get("mediaId") ?? "");
  const media = isValidObjectId(mediaId) ? await getMediaById(mediaId) : null;
  if (mediaId && !media) return { message: "That picture is no longer in the library. Please select another." };

  try {
    await setSiteContent(WHY_CHOOSE_US_KEY, content, user.id);
    await setSiteImage(WHY_CHOOSE_US_KEY, media ? { url: media.secureUrl, publicId: media.publicId } : null, user.id);
  } catch (error) {
    console.error("Failed to save Why Choose Us", error);
    return { message: "The changes could not be saved. Please try again." };
  }

  await logAction({ userId: user.id, action: "UPDATE", entity: "SiteImage", entityId: WHY_CHOOSE_US_KEY });
  revalidatePath("/");
  revalidatePath("/admin/why-choose-us");
  return { ok: true };
}
