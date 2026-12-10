"use client";

import { useActionState } from "react";
import { MediaPicker } from "@/components/admin/media-picker";
import type { MediaItem } from "@/types/media";
import type { IndustryFormState } from "./actions";

export function IndustryForm({
  action,
  defaultValues,
  submitLabel,
}: {
  action: (state: IndustryFormState, formData: FormData) => Promise<IndustryFormState>;
  defaultValues?: { name: string; description: string; isActive: boolean; picture?: MediaItem | null };
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const values = state?.values ?? defaultValues;

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-5" noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor="name" className="text-sm font-medium">Industry name</label>
        <input id="name" name="name" maxLength={60} defaultValue={values?.name} className="rounded border border-neutral-300 px-3 py-2" />
        {state?.errors?.name && <p className="text-sm text-red-600">{state.errors.name[0]}</p>}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="description" className="text-sm font-medium">Short description</label>
        <textarea id="description" name="description" rows={3} maxLength={200} defaultValue={values?.description} className="rounded border border-neutral-300 px-3 py-2 text-sm" />
        {state?.errors?.description && <p className="text-sm text-red-600">{state.errors.description[0]}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <MediaPicker name="mediaId" label="Picture" folder="industries" initial={defaultValues?.picture ?? null} removable={false}
          hint="JPG, PNG, WEBP or AVIF — up to 2 MB. Recommended size: 1300 × 1100 px. Keep the subject in the centre, because the sides are cropped on mobile." />
        {state?.errors?.image && <p role="alert" className="text-sm text-red-600">{state.errors.image[0]}</p>}
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input key={String(values?.isActive)} type="checkbox" name="isActive" defaultChecked={values?.isActive ?? true} />
        Show on website
      </label>

      {state?.message && <p role="alert" className="text-sm text-red-600">{state.message}</p>}

      <button type="submit" disabled={pending} className="w-fit rounded bg-neutral-900 px-4 py-2 text-white disabled:opacity-60">
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
