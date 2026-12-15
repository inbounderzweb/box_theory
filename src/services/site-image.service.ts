import "server-only";
import { connectToDatabase } from "@/lib/mongodb";
import { SiteImage } from "@/models/SiteImage";

/** The saved picture for a spot on the website. Never throws, so the page stays up if the database is unreachable. */
export async function getSiteImage(key: string): Promise<{ url: string; publicId: string } | null> {
  try {
    await connectToDatabase();
    const doc = await SiteImage.findOne({ key }).lean();
    return doc?.image ? { url: doc.image.url, publicId: doc.image.publicId } : null;
  } catch (error) {
    console.error(`Failed to load site image "${key}"`, error);
    return null;
  }
}

/** Pictures belong to the media library, so replacing or removing one never deletes the file itself. */
export async function setSiteImage(key: string, image: { url: string; publicId: string } | null, userId: string) {
  await connectToDatabase();
  await SiteImage.findOneAndUpdate(
    { key },
    image ? { $set: { image, updatedBy: userId } } : { $unset: { image: 1 }, $set: { updatedBy: userId } },
    { upsert: true }
  );
}

/** The saved text for a spot on the website, or null if none was saved. Never throws. */
export async function getSiteContent<T>(key: string): Promise<T | null> {
  try {
    await connectToDatabase();
    const doc = await SiteImage.findOne({ key }).lean();
    return (doc?.content as T | undefined) ?? null;
  } catch (error) {
    console.error(`Failed to load site content "${key}"`, error);
    return null;
  }
}

export async function setSiteContent(key: string, content: unknown, userId: string) {
  await connectToDatabase();
  await SiteImage.findOneAndUpdate({ key }, { $set: { content, updatedBy: userId } }, { upsert: true });
}
