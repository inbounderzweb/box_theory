"use client";

import { useEffect, useState } from "react";
import { IMAGE_FORMATS, IMAGE_MAX } from "@/config/image-specs";
import { MediaUploadForm } from "@/components/admin/media-upload-form";
import { cloudinaryThumbnail } from "@/lib/cloudinary-url";
import type { MediaItem } from "@/types/media";

export function MediaPicker({
  name,
  label,
  initial = null,
  folder = "general",
  hint,
  recommended,
  removable = true,
}: {
  name: string;
  label: string;
  initial?: MediaItem | null;
  folder?: string;
  hint?: string;
  /** Best size for this spot, for example "1600 × 900 px (landscape)". Shown to whoever is uploading. */
  recommended?: string;
  removable?: boolean;
}) {
  const [selected, setSelected] = useState<MediaItem | null>(initial);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-neutral-700">{label}</span>
      {recommended && <SizeGuide recommended={recommended} />}
      {hint && <p className="text-xs text-neutral-500">{hint}</p>}
      <input type="hidden" name={name} value={selected?._id ?? ""} />

      {selected ? (
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- admin-only picker preview, not a public page */}
          <img
            src={cloudinaryThumbnail(selected.secureUrl, 160)}
            alt={selected.altText ?? ""}
            className="h-20 w-20 rounded-lg border border-neutral-200 object-cover"
          />
          <div className="flex flex-col gap-2">
            <p className="text-sm text-neutral-600">{selected.filename}</p>
            {selected.width && selected.height && (
              <p className="text-xs text-neutral-500">{selected.width} × {selected.height} px{selected.bytes ? ` · ${selected.bytes < 1048576 ? `${Math.max(1, Math.round(selected.bytes / 1024))} KB` : `${(selected.bytes / 1048576).toFixed(1)} MB`}` : ""}</p>
            )}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="text-sm text-indigo-600 underline"
              >
                Change Image
              </button>
              {removable && (
                <button type="button" onClick={() => setSelected(null)} className="text-sm text-red-600 underline">
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="w-fit rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
        >
          Select Image
        </button>
      )}

      {isOpen && (
        <MediaPickerModal
          folder={folder}
          recommended={recommended}
          current={selected}
          onClose={() => setIsOpen(false)}
          onSelect={(media) => {
            setSelected(media);
            setIsOpen(false);
          }}
        />
      )}
    </div>
  );
}

/** The upload rules in plain words: best size, accepted files and the size limit. */
function SizeGuide({ recommended }: { recommended: string }) {
  return (
    <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
      <p><strong>Best size:</strong> {recommended}</p>
      <p><strong>File:</strong> {IMAGE_FORMATS} · up to {IMAGE_MAX}</p>
    </div>
  );
}

/** One window to upload a new picture or pick one that was uploaded before. */
export function MediaPickerModal({
  folder,
  recommended,
  current = null,
  onClose,
  onSelect,
}: {
  folder: string;
  recommended?: string;
  current?: MediaItem | null;
  onClose: () => void;
  onSelect: (media: MediaItem) => void;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [chosen, setChosen] = useState<MediaItem | null>(current);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const timeout = setTimeout(() => {
      setIsLoading(true);
      setError("");
      const params = new URLSearchParams({ limit: "24", page: String(page) });
      if (search) params.set("search", search);

      fetch(`/api/media?${params.toString()}`, { signal: controller.signal })
        .then((res) => {
          if (!res.ok) throw new Error();
          return res.json();
        })
        .then((data: { items: MediaItem[]; pages: number }) => {
          setPages(data.pages);
          // Later pages are appended; skip anything already listed, such as a picture uploaded just now.
          setItems((prev) => (page === 1 ? data.items : [...prev, ...data.items.filter((item) => !prev.some((p) => p._id === item._id))]));
          setIsLoading(false);
        })
        .catch(() => {
          if (controller.signal.aborted) return;
          setError("Could not load your pictures. Refresh the page and sign in again if needed.");
          setIsLoading(false);
        });
    }, 250);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [search, page]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Select picture"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div onClick={(event) => event.stopPropagation()} className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-neutral-900">Select picture</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-neutral-500 hover:text-neutral-800">
            ✕
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-4">
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            // The picker sits inside the page's form, so Enter must not submit it.
            onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
            placeholder="Search your pictures…"
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />

          {recommended && <SizeGuide recommended={recommended} />}

          <MediaUploadForm
            folder={folder}
            onUploaded={(media) => {
              setItems((prev) => [media, ...prev]);
              setChosen(media);
            }}
          />

          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          {!isLoading && !error && items.length === 0 && (
            <p className="text-sm text-neutral-500">{search ? "No pictures match your search." : "No pictures uploaded yet."}</p>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {items.map((item) => {
              const isChosen = chosen?._id === item._id;
              return (
                <button
                  key={item._id}
                  type="button"
                  aria-pressed={isChosen}
                  onClick={() => setChosen(item)}
                  onDoubleClick={() => onSelect(item)}
                  className={`relative flex flex-col overflow-hidden rounded-lg border text-left ${
                    isChosen ? "border-indigo-600 ring-2 ring-indigo-600" : "border-neutral-200 hover:border-indigo-400"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin-only picker grid */}
                  <img src={cloudinaryThumbnail(item.secureUrl, 300)} alt={item.altText ?? ""} className="aspect-square w-full bg-neutral-100 object-contain" />
                  <span className="truncate px-2 pt-1 text-xs text-neutral-700">{item.filename}</span>
                  <span className="px-2 pb-1 text-xs text-neutral-400">{item.width && item.height ? `${item.width} × ${item.height}` : ""}</span>
                  {isChosen && <span aria-hidden="true" className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-sm text-white">✓</span>}
                </button>
              );
            })}
          </div>

          {isLoading && <p className="text-sm text-neutral-500">Loading…</p>}
          {!isLoading && page < pages && (
            <button type="button" onClick={() => setPage(page + 1)} className="mx-auto rounded-lg border border-neutral-300 px-4 py-2 text-sm hover:bg-neutral-50">
              Load more
            </button>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-neutral-200 px-6 py-4">
          <button type="button" onClick={onClose} className="rounded-lg border border-neutral-300 px-4 py-2 text-sm hover:bg-neutral-50">
            Cancel
          </button>
          <button
            type="button"
            disabled={!chosen}
            onClick={() => chosen && onSelect(chosen)}
            className="rounded-lg bg-neutral-900 px-4 py-2 text-sm text-white disabled:opacity-50"
          >
            Select
          </button>
        </div>
      </div>
    </div>
  );
}
