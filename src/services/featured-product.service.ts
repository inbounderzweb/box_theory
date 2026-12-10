import "server-only";
import { connectToDatabase } from "@/lib/mongodb";
import { FeaturedProduct } from "@/models/FeaturedProduct";

export type FeaturedProductInput = { name: string; isCutout: boolean; isActive: boolean };

const SORT = { displayOrder: 1, createdAt: 1 } as const;

export async function listFeaturedProductsAdmin() {
  await connectToDatabase();
  return FeaturedProduct.find().sort(SORT).lean();
}

/** Products shown on the home page. Never throws, so the page stays up if the database is unreachable. */
export async function listActiveFeaturedProducts() {
  try {
    await connectToDatabase();
    const items = await FeaturedProduct.find({ isActive: true }).sort(SORT).lean();
    return items.map((item) => ({
      id: item._id.toString(),
      name: item.name,
      image: item.image.url,
      imagePosition: item.imagePosition ?? undefined,
      isCutout: item.isCutout,
    }));
  } catch (error) {
    console.error("Failed to load featured products", error);
    return [];
  }
}

export async function getFeaturedProductById(id: string) {
  await connectToDatabase();
  return FeaturedProduct.findById(id).lean();
}

// Pictures belong to the media library, so editing or deleting here never removes the file itself.
export type PictureRef = { url: string; publicId: string };

export async function createFeaturedProduct(input: FeaturedProductInput, image: PictureRef) {
  await connectToDatabase();
  const last = await FeaturedProduct.findOne().sort({ displayOrder: -1 }).lean();
  return FeaturedProduct.create({ ...input, image, displayOrder: (last?.displayOrder ?? -1) + 1 });
}

export async function updateFeaturedProduct(id: string, input: FeaturedProductInput, image?: PictureRef) {
  await connectToDatabase();
  const existing = await FeaturedProduct.findById(id);
  if (!existing) return null;

  const pictureChanged = image && image.publicId !== existing.image.publicId;
  existing.set(input);
  if (pictureChanged) {
    existing.set("image", image);
    existing.set("imagePosition", undefined); // framing belonged to the old picture
  }
  return existing.save();
}

export async function setFeaturedProductActive(id: string, isActive: boolean) {
  await connectToDatabase();
  await FeaturedProduct.findByIdAndUpdate(id, { isActive });
}

export async function deleteFeaturedProduct(id: string) {
  await connectToDatabase();
  await FeaturedProduct.findByIdAndDelete(id);
}

export async function reorderFeaturedProduct(id: string, direction: "up" | "down") {
  await connectToDatabase();
  const items = await FeaturedProduct.find().sort(SORT);
  const index = items.findIndex((item) => item._id.toString() === id);
  const swapIndex = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || swapIndex < 0 || swapIndex >= items.length) return;

  [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
  await Promise.all(items.map((item, order) => FeaturedProduct.updateOne({ _id: item._id }, { displayOrder: order })));
}
