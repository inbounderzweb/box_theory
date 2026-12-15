"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/dal";
import { can } from "@/lib/permissions";
import { isValidObjectId } from "mongoose";
import { getMediaById } from "@/services/media.service";
import { industryInputSchema } from "@/validations/industry.schema";
import * as industryService from "@/services/industry.service";
import { logAction } from "@/services/audit.service";

export type IndustryFormState =
  | {
      errors?: { name?: string[]; description?: string[]; link?: string[]; image?: string[] };
      message?: string;
      // Echoed back so a failed save does not wipe what was typed.
      values?: { name: string; description: string; link: string; isActive: boolean };
    }
  | undefined;

const NO_PERMISSION = "You do not have permission to manage industries. Ask an administrator for access.";

async function requireEditor() {
  const user = await getCurrentUser();
  return can(user.role, "update", "settings") ? user : null;
}

function revalidate() {
  revalidatePath("/");
  revalidatePath("/admin/industries");
}

/** Creates an industry when `id` is null, otherwise updates it. */
export async function saveIndustryAction(id: string | null, _prev: IndustryFormState, formData: FormData): Promise<IndustryFormState> {
  const user = await requireEditor();
  if (!user) return { message: NO_PERMISSION };

  const values = {
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
    link: String(formData.get("link") ?? ""),
    isActive: formData.get("isActive") === "on",
  };
  const validated = industryInputSchema.safeParse(values);
  if (!validated.success) return { errors: validated.error.flatten().fieldErrors, values };

  // The form sends the id of a picture in the media library.
  const mediaId = String(formData.get("mediaId") ?? "");
  const media = isValidObjectId(mediaId) ? await getMediaById(mediaId) : null;
  if (mediaId && !media) return { errors: { image: ["That picture is no longer in the library. Please select another."] }, values };
  if (!id && !media) return { errors: { image: ["Please select a picture for this industry."] }, values };
  const image = media ? { url: media.secureUrl, publicId: media.publicId } : undefined;

  let savedId: string;
  try {
    const saved = id
      ? await industryService.updateIndustry(id, validated.data, image)
      : await industryService.createIndustry(validated.data, image!);
    if (!saved) return { message: "This industry no longer exists.", values };
    savedId = saved._id.toString();
  } catch (error) {
    console.error("Failed to save industry", error);
    return { message: "The industry could not be saved. Please try again.", values };
  }

  await logAction({ userId: user.id, action: id ? "UPDATE" : "CREATE", entity: "Industry", entityId: savedId });
  revalidate();
  redirect("/admin/industries");
}

export async function setIndustryActiveAction(id: string, isActive: boolean) {
  const user = await requireEditor();
  if (!user) throw new Error(NO_PERMISSION);
  await industryService.setIndustryActive(id, isActive);
  await logAction({ userId: user.id, action: isActive ? "PUBLISH" : "UNPUBLISH", entity: "Industry", entityId: id });
  revalidate();
}

export async function deleteIndustryAction(id: string) {
  const user = await requireEditor();
  if (!user) throw new Error(NO_PERMISSION);
  await industryService.deleteIndustry(id);
  await logAction({ userId: user.id, action: "DELETE", entity: "Industry", entityId: id });
  revalidate();
}

export async function reorderIndustryAction(id: string, direction: "up" | "down") {
  if (!(await requireEditor())) throw new Error(NO_PERMISSION);
  await industryService.reorderIndustry(id, direction);
  revalidate();
}
