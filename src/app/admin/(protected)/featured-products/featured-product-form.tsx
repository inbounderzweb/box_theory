"use client";

import { useActionState } from "react";
import { MediaPicker } from "@/components/admin/media-picker";
import type { MediaItem } from "@/types/media";
import type { FeaturedProductFormState } from "./actions";

export function FeaturedProductForm({
  action,
  defaultValues,
  submitLabel,
}: {
  action: (state: FeaturedProductFormState, formData: FormData) => Promise<FeaturedProductFormState>;
  defaultValues?: { name: string; isCutout: boolean; isActive: boolean; picture?: MediaItem | null };
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const values = state?.values ?? defaultValues;

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-5" noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor="name" className="text-sm font-medium">Product name</label>
        <input id="name" name="name" maxLength={60} defaultValue={values?.name} className="rounded border border-neutral-300 px-3 py-2" />
        {state?.errors?.name && <p className="text-sm text-red-600">{state.errors.name[0]}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <MediaPicker name="mediaId" label="Picture" folder="featured-products" initial={defaultValues?.picture ?? null} removable={false}
          hint="JPG, PNG, WEBP or AVIF — up to 2 MB. Recommended size: 1000 × 900 px, or 1500 × 1000 px for the floating product style." />
        {state?.errors?.image && <p role="alert" className="text-sm text-red-600">{state.errors.image[0]}</p>}
      </div>

      <label className="flex items-start gap-2 text-sm">
        <input key={String(values?.isCutout)} type="checkbox" name="isCutout" defaultChecked={values?.isCutout ?? false} className="mt-1" />
        <span>Floating product style<span className="block text-xs text-neutral-500">Only for a PNG or WEBP with a transparent background.</span></span>
      </label>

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
