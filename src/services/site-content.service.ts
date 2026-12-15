import "server-only";
import { cache } from "react";
import { connectToDatabase } from "@/lib/mongodb";
import { SiteContent } from "@/models/SiteContent";
import { allFields, getContentPage } from "@/config/site-content";
import { SERVICES } from "@/lib/content";
import type { ServiceDetail } from "@/lib/types";

/** Every field of a page, keyed by field key: the saved value, or the default when nothing was saved. */
export type PageContent = Record<string, string>;
export type SavedImage = { url: string; publicId: string };

type Saved = { values: Record<string, string>; images: Record<string, SavedImage> };

async function loadSaved(pageId: string): Promise<Saved> {
  try {
    await connectToDatabase();
    const doc = await SiteContent.findOne({ page: pageId }).lean();
    return { values: (doc?.values as Saved["values"]) ?? {}, images: (doc?.images as Saved["images"]) ?? {} };
  } catch (error) {
    console.error(`Failed to load content for "${pageId}"`, error);
    return { values: {}, images: {} };
  }
}

/** What the public page shows. Never throws, so a page stays up with its defaults if the database is unreachable. */
export const getPageContent = cache(async (pageId: string): Promise<PageContent> => {
  const page = getContentPage(pageId);
  if (!page) return {};
  const saved = await loadSaved(pageId);
  const result: PageContent = {};
  for (const field of allFields(page)) {
    result[field.key] = field.type === "image" ? saved.images[field.key]?.url || field.default : saved.values[field.key]?.trim() || field.default;
  }
  return result;
});

/** What the admin form starts from: the raw saved values, so unedited fields stay empty and keep following the default. */
export async function getSavedContent(pageId: string): Promise<Saved> {
  return loadSaved(pageId);
}

export async function savePageContent(pageId: string, values: Record<string, string>, images: Record<string, SavedImage>, userId: string) {
  await connectToDatabase();
  await SiteContent.findOneAndUpdate({ page: pageId }, { $set: { values, images, updatedBy: userId } }, { upsert: true });
}

/** Phone, email, areas and footer text shared by every page. */
export async function getSiteInfo() {
  const c = await getPageContent("site");
  return {
    phone: c.phone,
    phoneHref: `+${c.phone.replace(/\D/g, "")}`,
    email: c.email,
    serviceAreas: c.areas.split(",").map((item) => item.trim()).filter(Boolean),
    footerBlurb: c["footer.blurb"],
    copyright: c["footer.copyright"],
  };
}
export type SiteInfo = Awaited<ReturnType<typeof getSiteInfo>>;

/** The services list with admin edits applied, and each service's picture. */
export async function getServices(): Promise<{ services: ServiceDetail[]; images: Record<string, string>; banner: string }> {
  const c = await getPageContent("services");
  const images: Record<string, string> = {};
  const services = SERVICES.map((service, i) => {
    const n = i + 1;
    images[service.slug] = c[`s${n}.image`];
    const description = c[`s${n}.desc`];
    return {
      ...service,
      title: c[`s${n}.title`],
      shortDescription: description,
      heroDescription: description,
      whatItIncludes: service.whatItIncludes.map((_, j) => c[`s${n}.inc${j + 1}`]),
    };
  });
  return { services, images, banner: c.banner };
}

