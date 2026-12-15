"use client";

import { useActionState } from "react";
import { MediaPicker } from "@/components/admin/media-picker";
import type { MediaItem } from "@/types/media";
import type { WhyChooseUsContent } from "@/config/why-choose-us";
import { saveWhyChooseUsAction } from "./actions";

const input = "w-full rounded border border-neutral-300 px-3 py-2 text-sm text-neutral-900";
const label = "flex flex-col gap-1 text-sm font-medium text-neutral-700";

export function WhyChooseUsForm({ content, picture }: { content: WhyChooseUsContent; picture: MediaItem | null }) {
  const [state, formAction, pending] = useActionState(saveWhyChooseUsAction, undefined);

  return (
    <form action={formAction} className="flex max-w-3xl flex-col gap-6">
      <fieldset className="flex flex-col gap-4">
        <legend className="mb-1 text-base font-semibold text-neutral-900">Heading</legend>
        <label className={label}>Small line above the heading
          <input name="eyebrow" defaultValue={content.eyebrow} maxLength={80} className={input} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>Heading
            <input name="heading" defaultValue={content.heading} maxLength={120} required className={input} />
          </label>
          <label className={label}>Highlighted word (gold)
            <input name="headingAccent" defaultValue={content.headingAccent} maxLength={60} className={input} />
          </label>
        </div>
        <label className={label}>Intro text
          <textarea name="intro" defaultValue={content.intro} maxLength={300} rows={2} className={input} />
        </label>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-1 text-base font-semibold text-neutral-900">Cards</legend>
        {content.cards.map((card, i) => (
          <div key={i} className="flex flex-col gap-2 rounded border border-neutral-200 p-4">
            <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Card {i + 1}</span>
            <input name={`card${i}Title`} defaultValue={card.title} maxLength={120} required aria-label={`Card ${i + 1} title`} className={input} />
            <textarea name={`card${i}Body`} defaultValue={card.body} maxLength={300} rows={2} aria-label={`Card ${i + 1} text`} className={input} />
          </div>
        ))}
      </fieldset>

      <MediaPicker
        name="mediaId"
        label="Picture card (7th card)"
        folder="sections"
        initial={picture}
        hint="JPG, PNG, WEBP or AVIF — up to 2 MB. Recommended size: 1200 × 1500 px (portrait). Remove it to go back to the default picture."
      />

      {state?.message && <p role="alert" className="text-sm text-red-600">{state.message}</p>}
      {state?.ok && <p role="status" className="text-sm text-green-700">Saved. The website now shows these changes.</p>}

      <button type="submit" disabled={pending} className="w-fit rounded bg-neutral-900 px-4 py-2 text-white disabled:opacity-60">
        {pending ? "Saving…" : "Save Changes"}
      </button>
    </form>
  );
}
