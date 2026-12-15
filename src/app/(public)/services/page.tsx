import type { Metadata } from "next";
import { ServiceDetailView } from "@/components/sections/ServiceDetailView";
import { getServices } from "@/services/site-content.service";

export const metadata: Metadata = { title: "Services" };

// /services opens on the first service; the sidebar links to the rest.
export default async function Page() {
  const { services, banner } = await getServices();
  return <ServiceDetailView service={services[0]} bannerTitle={banner} crumbs={[{ label: "Home", href: "/" }, { label: "Services" }]} />;
}
