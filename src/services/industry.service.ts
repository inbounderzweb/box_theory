import "server-only";
import { connectToDatabase } from "@/lib/mongodb";
import { uploadToCloudinary, deleteFromCloudinary } from "@/lib/cloudinary";
import { Industry } from "@/models/Industry";

export type IndustryInput = { name: string; description: string; isActive: boolean };

const SORT = { displayOrder: 1, createdAt: 1 } as const;

export async function listIndustriesAdmin() {
  await connectToDatabase();
  return Industry.find().sort(SORT).lean();
}

/** Industries shown on the home page. Never throws, so the page stays up if the database is unreachable. */
export async function listActiveIndustries() {
  try {
    await connectToDatabase();
    return await Industry.find({ isActive: true }).sort(SORT).lean();
  } catch (error) {
    console.error("Failed to load industries", error);
    return [];
  }
}

export async function getIndustryById(id: string) {
  await connectToDatabase();
  return Industry.findById(id).lean();
}

async function uploadImage(buffer: Buffer) {
  const result = await uploadToCloudinary(buffer, { folder: "industries", resourceType: "image" });
  return { url: result.secureUrl, publicId: result.publicId };
}

/** Failures are logged, not thrown: a leftover file must not undo a change that is already saved. */
async function removeImage(publicId: string) {
  await deleteFromCloudinary(publicId).catch((error) => console.error(`Cloudinary delete failed for ${publicId}:`, error));
}

export async function createIndustry(input: IndustryInput, imageBuffer?: Buffer) {
  await connectToDatabase();
  const last = await Industry.findOne().sort({ displayOrder: -1 }).lean();
  const image = imageBuffer ? await uploadImage(imageBuffer) : undefined;
  return Industry.create({ ...input, image, displayOrder: (last?.displayOrder ?? -1) + 1 });
}

export async function updateIndustry(id: string, input: IndustryInput, imageBuffer?: Buffer) {
  await connectToDatabase();
  const existing = await Industry.findById(id);
  if (!existing) return null;

  const oldPublicId = existing.image?.publicId;
  existing.set(input);
  if (imageBuffer) existing.set("image", await uploadImage(imageBuffer));
  await existing.save();
  // Delete the old picture only after the database points at the new one.
  if (imageBuffer && oldPublicId) await removeImage(oldPublicId);
  return existing;
}

export async function setIndustryActive(id: string, isActive: boolean) {
  await connectToDatabase();
  await Industry.findByIdAndUpdate(id, { isActive });
}

export async function deleteIndustry(id: string) {
  await connectToDatabase();
  const deleted = await Industry.findByIdAndDelete(id);
  if (deleted?.image?.publicId) await removeImage(deleted.image.publicId);
}

export async function reorderIndustry(id: string, direction: "up" | "down") {
  await connectToDatabase();
  const items = await Industry.find().sort(SORT);
  const index = items.findIndex((item) => item._id.toString() === id);
  const swapIndex = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || swapIndex < 0 || swapIndex >= items.length) return;

  [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
  await Promise.all(items.map((item, order) => Industry.updateOne({ _id: item._id }, { displayOrder: order })));
}
