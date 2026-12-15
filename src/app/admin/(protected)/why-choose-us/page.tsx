import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/dal";
import { can } from "@/lib/permissions";
import { getPicture } from "@/lib/picture";
import { getSiteContent, getSiteImage } from "@/services/site-image.service";
import { DEFAULT_WHY_CHOOSE_US_CONTENT, type WhyChooseUsContent } from "@/config/why-choose-us";
import { WhyChooseUsForm } from "./picture-form";

export const metadata: Metadata = { title: "Why Choose Us" };

export default async function WhyChooseUsAdminPage() {
  const user = await getCurrentUser();
  if (!can(user.role, "update", "settings")) redirect("/admin/dashboard");
  const picture = await getPicture(await getSiteImage("why-choose-us"));
  const content = { ...DEFAULT_WHY_CHOOSE_US_CONTENT, ...(await getSiteContent<WhyChooseUsContent>("why-choose-us")) };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-900">Why Choose Us</h1>
        <p className="text-sm text-neutral-500">The text and picture of the &ldquo;Thinking Outside the Box&rdquo; section of the home page. A default picture is shown until you upload one.</p>
      </div>
      <WhyChooseUsForm content={content} picture={picture} />
    </div>
  );
}
