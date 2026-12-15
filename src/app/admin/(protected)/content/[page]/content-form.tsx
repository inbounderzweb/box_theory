"use client";

import { useActionState } from "react";
import { MediaPicker } from "@/components/admin/media-picker";
import type { ContentPage } from "@/config/site-content";
import type { MediaItem } from "@/types/media";
import { saveContentAction } from "./actions";

const input = "w-full rounded border border-neutral-300 px-3 py-2 text-sm text-neutral-900 disabled:bg-neutral-50";

export function ContentForm({ page, values, pictures, canEdit }: { page: ContentPage; values: Record<string, string>; pictures: Record<string, MediaItem | null>; canEdit: boolean }) {
  const [state, formAction, pending] = useActionState(saveContentAction.bind(null, page.id), undefined);

  return (
    <form action={formAction} className="flex max-w-3xl flex-col gap-8">
      {page.groups.map((group) => (
        <fieldset key={group.title} disabled={!canEdit || pending} className="flex flex-col gap-4 rounded-lg border border-neutral-200 p-5">
          <legend className="px-2 text-base font-semibold text-neutral-900">{group.title}</legend>
          {group.note && <p className="-mt-2 text-xs text-neutral-500">{group.note}</p>}
          {group.fields.map((field) => {
            if (field.type === "image") {
              const picture = pictures[field.key];
              return (
                <div key={field.key} className="flex flex-col gap-1">
                  <MediaPicker
                    name={`img:${field.key}`}
                    label={field.label}
                    folder="pages"
                    initial={picture}
                    recommended={field.size}
                    hint={[field.hint, "Remove it to go back to the original picture."].filter(Boolean).join(" ")}
                  />
                  {picture && !picture._id && <input type="hidden" name={`keep:${field.key}`} value="1" />}
                  {!picture && (
                    // eslint-disable-next-line @next/next/no-img-element -- admin-only preview of the picture currently shown
                    <div className="flex items-center gap-3 text-xs text-neutral-500"><img src={field.default} alt="" className="h-10 w-14 rounded border border-neutral-200 object-cover" />Showing the original picture</div>
                  )}
                </div>
              );
            }
            const common = { id: `f-${field.key}`, name: `t:${field.key}`, defaultValue: values[field.key] ?? "", placeholder: field.default, className: input };
            return (
              <div key={field.key} className="flex flex-col gap-1">
                <label htmlFor={common.id} className="text-sm font-medium text-neutral-700">{field.label}</label>
                {field.type === "textarea" ? <textarea {...common} rows={3} maxLength={800} /> : <input {...common} maxLength={200} />}
                {field.hint && <p className="text-xs text-neutral-500">{field.hint}</p>}
              </div>
            );
          })}
        </fieldset>
      ))}

      {state?.message && <p role="alert" className="text-sm text-red-600">{state.message}</p>}
      {state?.ok && <p role="status" className="text-sm text-green-700">Saved. The website now shows these changes.</p>}

      {canEdit && (
        <div className="sticky bottom-0 -mx-1 flex items-center gap-4 bg-white/90 px-1 py-3 backdrop-blur">
          <button type="submit" disabled={pending} className="rounded bg-neutral-900 px-4 py-2 text-white disabled:opacity-60">{pending ? "Saving…" : "Save Changes"}</button>
          <span className="text-xs text-neutral-500">Grey text in a box is the original wording, shown while the box is empty.</span>
        </div>
      )}
    </form>
  );
}
