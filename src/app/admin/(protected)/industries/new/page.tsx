import type { Metadata } from "next";
import { IndustryForm } from "../industry-form";
import { saveIndustryAction } from "../actions";

export const metadata: Metadata = { title: "Add Industry" };

export default function NewIndustryPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold text-neutral-900">Add Industry</h1>
      <IndustryForm action={saveIndustryAction.bind(null, null)} submitLabel="Add Industry" />
    </div>
  );
}
