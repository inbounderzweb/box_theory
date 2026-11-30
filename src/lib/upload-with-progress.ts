export type UploadResult<T> = { ok: true; data: T } | { ok: false; error: string };

// fetch() has no reliable cross-browser upload progress event, so the
// upload UI (progress bar, per spec) needs XHR under the hood.
export function uploadFileWithProgress<T>(
  url: string,
  formData: FormData,
  onProgress: (percent: number) => void,
  method: "POST" | "PATCH" = "POST"
): Promise<UploadResult<T>> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      let body: unknown;
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        body = null;
      }

      const succeeded = xhr.status >= 200 && xhr.status < 300;
      if (succeeded && body !== null) {
        resolve({ ok: true, data: body as T });
      } else if (body && typeof body === "object" && "error" in body && typeof body.error === "string") {
        resolve({ ok: false, error: body.error });
      } else if (succeeded) {
        // An HTML page instead of JSON means the request was redirected, typically to the login screen.
        resolve({ ok: false, error: "Upload was not saved. Your session may have expired — sign in again and retry." });
      } else if (xhr.status === 413) {
        resolve({ ok: false, error: "The server rejected the upload because it is too large. Upload one smaller file at a time." });
      } else {
        resolve({ ok: false, error: `Upload failed (error ${xhr.status}). Please try again.` });
      }
    };

    xhr.onerror = () => resolve({ ok: false, error: "Upload failed. Check your connection." });

    xhr.send(formData);
  });
}
