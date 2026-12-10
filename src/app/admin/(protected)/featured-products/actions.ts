"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/dal";
import { can } from "@/lib/permissions";
import { isValidObjectId } from "mongoose";
import { getMediaById } from "@/services/media.service";
import { featuredProductInputSchema } from "@/validations/featured-product.schema";
import * as productService from "@/services/featured-product.service";
import { logAction } from "@/services/audit.service";

export type FeaturedProductFormState =
  | {
      errors?: { name?: string[]; image?: string[] };
      message?: string;
      // Echoed back so a failed save does not wipe what was typed.
      values?: { name: string; isCutout: boolean; isActive: boolean };
    }
  | undefined;

const NO_PERMISSION = "You do not have permission to manage featured products. Ask an administrator for access.";

async function requireEditor() {
  const user = await getCurrentUser();
  return can(user.role, "update", "settings") ? user : null;
}

function revalidate() {
  revalidatePath("/");
  revalidatePath("/admin/featured-products");
}

/** Creates a product when `id` is null, otherwise updates it. */
export async function saveFeaturedProductAction(id: string | null, _prev: FeaturedProductFormState, formData: FormData): Promise<FeaturedProductFormState> {
  const user = await requireEditor();
  if (!user) return { message: NO_PERMISSION };

  const values = {
    name: String(formData.get("name") ?? ""),
    isCutout: formData.get("isCutout") === "on",
    isActive: formData.get("isActive") === "on",
  };
  const validated = featuredProductInputSchema.safeParse(values);
  if (!validated.success) return { errors: validated.error.flatten().fieldErrors, values };

  // The form sends the id of a picture in the media library.
  const mediaId = String(formData.get("mediaId") ?? "");
  const media = isValidObjectId(mediaId) ? await getMediaById(mediaId) : null;
  if (mediaId && !media) return { errors: { image: ["That picture is no longer in the library. Please select another."] }, values };
  if (!id && !media) return { errors: { image: ["Please select a picture for this product."] }, values };
  const image = media ? { url: media.secureUrl, publicId: media.publicId } : undefined;

  let savedId: string;
  try {
    const saved = id
      ? await productService.updateFeaturedProduct(id, validated.data, image)
      : await productService.createFeaturedProduct(validated.data, image!);
    if (!saved) return { message: "This product no longer exists.", values };
    savedId = saved._id.toString();
  } catch (error) {
    console.error("Failed to save featured product", error);
    return { message: "The product could not be saved. Please try again.", values };
  }

  await logAction({ userId: user.id, action: id ? "UPDATE" : "CREATE", entity: "FeaturedProduct", entityId: savedId });
  revalidate();
  redirect("/admin/featured-products");
}

export async function setFeaturedProductActiveAction(id: string, isActive: boolean) {
  const user = await requireEditor();
  if (!user) throw new Error(NO_PERMISSION);
  await productService.setFeaturedProductActive(id, isActive);
  await logAction({ userId: user.id, action: isActive ? "PUBLISH" : "UNPUBLISH", entity: "FeaturedProduct", entityId: id });
  revalidate();
}

export async function deleteFeaturedProductAction(id: string) {
  const user = await requireEditor();
  if (!user) throw new Error(NO_PERMISSION);
  await productService.deleteFeaturedProduct(id);
  await logAction({ userId: user.id, action: "DELETE", entity: "FeaturedProduct", entityId: id });
  revalidate();
}

export async function reorderFeaturedProductAction(id: string, direction: "up" | "down") {
  if (!(await requireEditor())) throw new Error(NO_PERMISSION);
  await productService.reorderFeaturedProduct(id, direction);
  revalidate();
}
