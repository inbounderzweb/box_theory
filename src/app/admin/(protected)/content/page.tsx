import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/dal";
import { can } from "@/lib/permissions";
import { CONTENT_PAGES, allFields } from "@/config/site-content";

export const metadata: Metadata = { title: "Page Content" };

// Parts of the public pages that have their own editors.
const OTHER_EDITORS = [
  { label: "Home — hero picture and videos", href: "/admin/landing-banner" },
  { label: "Home — “Thinking Outside the Box” section", href: "/admin/why-choose-us" },
  { label: "Home — industries (names, pictures, links)", href: "/admin/industries" },
  { label: "Home — featured products", href: "/admin/featured-products" },
  { label: "Testimonials", href: "/admin/testimonials" },
  { label: "Blog posts", href: "/admin/blog" },
];

export default async function ContentIndexPage() {
  const user = await getCurrentUser();
  if (!can(user.role, "read", "settings")) redirect("/admin/dashboard");

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-900">Page Content</h1>
        <p className="mt-1 text-sm text-neutral-500">Choose a page to change its text and pictures. Anything you leave empty keeps its original wording.</p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2">
        {CONTENT_PAGES.map((page) => {
          const fields = allFields(page);
          const pictures = fields.filter((f) => f.type === "image").length;
          return (
            <li key={page.id}>
              <Link href={`/admin/content/${page.id}`} className="flex h-full flex-col gap-2 rounded-lg border border-neutral-200 p-5 transition hover:border-neutral-400 hover:shadow-sm">
                <span className="text-lg font-semibold text-neutral-900">{page.label}</span>
                <span className="text-sm text-neutral-600">{page.description}</span>
                <span className="mt-auto pt-2 text-xs text-neutral-500">{fields.length - pictures} text fields · {pictures} pictures</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div>
        <h2 className="text-base font-semibold text-neutral-900">Other editors</h2>
        <ul className="mt-3 flex flex-col gap-2 text-sm">
          {OTHER_EDITORS.map((item) => (
            <li key={item.href}><Link href={item.href} className="text-indigo-600 underline">{item.label}</Link></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
