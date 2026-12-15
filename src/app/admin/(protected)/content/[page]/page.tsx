import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/dal";
import { can } from "@/lib/permissions";
import { getPicture } from "@/lib/picture";
import { getContentPage, allFields } from "@/config/site-content";
import { getSavedContent } from "@/services/site-content.service";
import type { MediaItem } from "@/types/media";
import { ContentForm } from "./content-form";

export const metadata: Metadata = { title: "Page Content" };

export default async function ContentPageEditor({ params }: { params: Promise<{ page: string }> }) {
  const { page: pageId } = await params;
  const page = getContentPage(pageId);
  if (!page) notFound();

  const user = await getCurrentUser();
  if (!can(user.role, "read", "settings")) redirect("/admin/dashboard");

  const saved = await getSavedContent(page.id);
  const pictures: Record<string, MediaItem | null> = {};
  for (const field of allFields(page)) {
    if (field.type === "image") pictures[field.key] = await getPicture(saved.images[field.key]);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/content" className="text-sm text-indigo-600 underline">← All pages</Link>
        <h1 className="mt-2 text-2xl font-semibold text-neutral-900">{page.label} page</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Empty fields show the original wording.{" "}
          {page.id !== "site" && <Link href={page.path} target="_blank" className="text-indigo-600 underline">View the page ↗</Link>}
        </p>
      </div>
      <ContentForm page={page} values={saved.values} pictures={pictures} canEdit={can(user.role, "update", "settings")} />
    </div>
  );
}
