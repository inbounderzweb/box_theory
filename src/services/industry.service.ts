import "server-only";
import { connectToDatabase } from "@/lib/mongodb";
import { Industry } from "@/models/Industry";

export type IndustryInput = { name: string; description: string; link: string; isActive: boolean };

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

// Pictures belong to the media library, so editing or deleting here never removes the file itself.
export type PictureRef = { url: string; publicId: string };

export async function createIndustry(input: IndustryInput, image: PictureRef) {
  await connectToDatabase();
  const last = await Industry.findOne().sort({ displayOrder: -1 }).lean();
  return Industry.create({ ...input, image, displayOrder: (last?.displayOrder ?? -1) + 1 });
}

export async function updateIndustry(id: string, input: IndustryInput, image?: PictureRef) {
  await connectToDatabase();
  return Industry.findByIdAndUpdate(id, image ? { ...input, image } : input, { new: true });
}

export async function setIndustryActive(id: string, isActive: boolean) {
  await connectToDatabase();
  await Industry.findByIdAndUpdate(id, { isActive });
}

export async function deleteIndustry(id: string) {
  await connectToDatabase();
  await Industry.findByIdAndDelete(id);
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
