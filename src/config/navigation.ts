import type { Resource } from "@/lib/permissions";

// Public-site navigation lives in the design itself (components/layout/Header.tsx,
// NAV_ITEMS in @/lib/content) — the site is a single scrolling page with anchor
// links, not a set of separate routes, so there is no public nav config here.

export type AdminNavItem = { label: string; href: string; resource: Resource; icon?: string };

// `resource` maps to lib/permissions.ts so the admin layout can filter this
// list down to what the signed-in user's role is actually allowed to see.
export const adminNavigation: AdminNavItem[] = [
  { label: "Blog", href: "/admin/blog", resource: "blog" },
  { label: "Testimonials", href: "/admin/testimonials", resource: "testimonials" },
  { label: "Enquiries", href: "/admin/enquiries", resource: "enquiries" },
  { label: "Traffic", href: "/admin/traffic", resource: "settings", icon: "traffic" },
  { label: "Media", href: "/admin/media", resource: "media" },
  { label: "Industries", href: "/admin/industries", resource: "settings", icon: "industries" },
  { label: "Featured Products", href: "/admin/featured-products", resource: "settings", icon: "products" },
  { label: "Page Content", href: "/admin/content", resource: "settings", icon: "section" },
  { label: "Why Choose Us", href: "/admin/why-choose-us", resource: "settings", icon: "section" },
  { label: "Landing Banner", href: "/admin/landing-banner", resource: "settings", icon: "banner" },
  { label: "Settings", href: "/admin/settings", resource: "settings" }
];
// export const adminNavigation: AdminNavItem[] = [
//   { label: "Pages", href: "/admin/pages", resource: "pages" },
//   { label: "Services", href: "/admin/services", resource: "services" },
//   { label: "Projects", href: "/admin/projects", resource: "projects" },
//   { label: "Blog", href: "/admin/blog", resource: "blog" },
//   { label: "Categories", href: "/admin/categories", resource: "categories" },
//   { label: "Tags", href: "/admin/tags", resource: "tags" },
//   { label: "FAQs", href: "/admin/faqs", resource: "faqs" },
//   { label: "Testimonials", href: "/admin/testimonials", resource: "testimonials" },
//   { label: "Team", href: "/admin/team", resource: "team" },
//   { label: "Media", href: "/admin/media", resource: "media" },
//   { label: "Enquiries", href: "/admin/enquiries", resource: "enquiries" },
//   { label: "Users", href: "/admin/users", resource: "users" },
//   { label: "Redirects", href: "/admin/redirects", resource: "redirects" },
//   { label: "Settings", href: "/admin/settings", resource: "settings" },
//   { label: "Audit Logs", href: "/admin/audit-logs", resource: "auditLogs" },
// ];
