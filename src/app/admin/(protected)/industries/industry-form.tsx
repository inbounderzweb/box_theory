"use client";

import { useActionState } from "react";
import { SIZES } from "@/config/image-specs";
import { MediaPicker } from "@/components/admin/media-picker";
import type { MediaItem } from "@/types/media";
import type { IndustryFormState } from "./actions";

export function IndustryForm({
  action,
  defaultValues,
  submitLabel,
}: {
  action: (state: IndustryFormState, formData: FormData) => Promise<IndustryFormState>;
  defaultValues?: { name: string; description: string; link: string; isActive: boolean; picture?: MediaItem | null };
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

      <div className="flex flex-col gap-1">
        <label htmlFor="link" className="text-sm font-medium">Arrow link (optional)</label>
        <input id="link" name="link" maxLength={300} placeholder="/products or https://…" defaultValue={values?.link} className="rounded border border-neutral-300 px-3 py-2 text-sm" />
        <p className="text-xs text-neutral-500">Where the arrow beside this industry on the home page goes. Use a page on this site (like /products or /contact) or a full address. Leave empty for no link.</p>
        {state?.errors?.link && <p className="text-sm text-red-600">{state.errors.link[0]}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <MediaPicker name="mediaId" label="Picture" folder="industries" initial={defaultValues?.picture ?? null} removable={false}
          recommended={SIZES.industry} hint="The sides are cropped on mobile, so keep the subject in the middle." />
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
