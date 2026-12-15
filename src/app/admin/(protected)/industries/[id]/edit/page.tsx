import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { getPicture } from "@/lib/picture";
import { getIndustryById } from "@/services/industry.service";
import { IndustryForm } from "../../industry-form";
import { saveIndustryAction } from "../../actions";

export const metadata: Metadata = { title: "Edit Industry" };

export default async function EditIndustryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const industry = isValidObjectId(id) ? await getIndustryById(id) : null;
  if (!industry) notFound();
  const picture = await getPicture(industry.image);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold text-neutral-900">Edit Industry</h1>
      <IndustryForm
        action={saveIndustryAction.bind(null, id)}
        submitLabel="Save Changes"
        defaultValues={{ name: industry.name, description: industry.description, link: industry.link ?? "", isActive: industry.isActive, picture }}
      />
    </div>
  );
}
