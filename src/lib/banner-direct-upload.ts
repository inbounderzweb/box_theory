import { BANNER_RULES, BANNER_SLOT_LABELS, bannerFormatError, type BannerKind } from "@/lib/banner-rules";
import type { BannerSlot } from "@/models/LandingBanner";

const SESSION_EXPIRED = "Upload was not saved. Your session may have expired — sign in again and retry.";

/** Calls a banner API route with JSON and turns every failure into a readable Error. */
export async function bannerRequest<T>(url: string, method: "POST" | "PATCH", payload: unknown): Promise<T> {
  const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }).catch(() => {
    throw new Error("Upload failed. Check your connection.");
  });
  const body = await response.json().catch(() => null);
  if (response.ok && body) return body as T;
  // A successful non-JSON response means we were redirected to the login page.
  throw new Error(body?.error ?? (response.ok ? SESSION_EXPIRED : `Upload failed (error ${response.status}). Please try again.`));
}

/** Uploads one file straight to Cloudinary and resolves with its publicId. XHR is used for upload progress. */
export async function uploadBannerFile(slot: BannerSlot, kind: BannerKind, file: File, onProgress: (loadedBytes: number) => void): Promise<string> {
  const ticket = await bannerRequest<{ url: string; fields: Record<string, string> }>("/api/admin/landing-banner/sign", "POST", { slot });
  const formData = new FormData();
  for (const [key, value] of Object.entries(ticket.fields)) formData.append(key, value);
  formData.append("file", file);
  const label = BANNER_SLOT_LABELS[slot];

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", ticket.url);
    xhr.responseType = "json";
    xhr.upload.onprogress = (event) => onProgress(Math.min(event.loaded, file.size));
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300 && xhr.response?.public_id) return resolve(xhr.response.public_id);
      const reason: string = xhr.response?.error?.message ?? `error ${xhr.status}`;
      // Cloudinary reads the file content, so a renamed zip or similar ends up here.
      const wrongFormat = /invalid (image|video) file|format .*not allowed|unsupported/i.test(reason);
      reject(new Error(wrongFormat ? bannerFormatError(label, kind, file.name) : `${label}: upload failed (limit ${BANNER_RULES[kind].maxMb} MB). Reason: ${reason}`));
    };
    xhr.onerror = () => reject(new Error(`${label}: upload failed. Check your connection.`));
    xhr.send(formData);
  });
}
