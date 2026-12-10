"use client";

import { useActionState, useState } from "react";
import type { FeaturedProductFormState } from "./actions";

const MAX_IMAGE_MB = 2;

export function FeaturedProductForm({
  action,
  defaultValues,
  submitLabel,
}: {
  action: (state: FeaturedProductFormState, formData: FormData) => Promise<FeaturedProductFormState>;
  defaultValues?: { name: string; isCutout: boolean; isActive: boolean; imageUrl?: string };
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const [preview, setPreview] = useState<string | undefined>(defaultValues?.imageUrl);
  const [fileError, setFileError] = useState("");
  const values = state?.values ?? defaultValues;
  const imageError = fileError || state?.errors?.image?.[0];

  // Checked here too, because a very large file is rejected before the server can explain why.
  function pick(input: HTMLInputElement) {
    const file = input.files?.[0];
    setFileError("");
    if (file && file.size > MAX_IMAGE_MB * 1024 * 1024) {
      setFileError(`Maximum accepted size is ${MAX_IMAGE_MB} MB. Please choose a smaller picture.`);
      input.value = "";
      setPreview(defaultValues?.imageUrl);
      return;
    }
    setPreview(file ? URL.createObjectURL(file) : defaultValues?.imageUrl);
  }

  return (
    // The file input is cleared after each submit, so the preview is reset with it.
    <form action={formAction} onReset={() => setPreview(defaultValues?.imageUrl)} className="flex max-w-2xl flex-col gap-5" noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor="name" className="text-sm font-medium">Product name</label>
        <input id="name" name="name" maxLength={60} defaultValue={values?.name} className="rounded border border-neutral-300 px-3 py-2" />
        {state?.errors?.name && <p className="text-sm text-red-600">{state.errors.name[0]}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="image" className="text-sm font-medium">Picture</label>
        <p className="text-xs text-neutral-500">JPG, PNG, WEBP or AVIF — up to {MAX_IMAGE_MB} MB. Recommended size: 1000 × 900 px, or 1500 × 1000 px for the floating product style.</p>
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element -- admin-only preview
          <img src={preview} alt="" className="aspect-video w-full max-w-sm rounded-lg bg-neutral-100 object-contain" />
        )}
        <input id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => pick(event.currentTarget)} className="text-sm" />
        {imageError && <p role="alert" className="text-sm text-red-600">{imageError}</p>}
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
