// Landing banner upload rules, shared by the admin form and the API so both report the same limits and messages.
export const MAX_BANNER_IMAGE_MB = 2;
export const MAX_BANNER_VIDEO_MB = 40;

export type BannerKind = "image" | "video";

export const BANNER_SLOT_LABELS = {
  desktopImage: "Desktop image",
  mobileImage: "Mobile image",
  desktopVideo: "Desktop video",
  mobileVideo: "Mobile video",
} as const;

export const BANNER_RULES = {
  image: {
    maxBytes: MAX_BANNER_IMAGE_MB * 1024 * 1024,
    maxMb: MAX_BANNER_IMAGE_MB,
    formats: "JPG, PNG, WEBP or AVIF",
    extensions: ["jpg", "png", "webp", "avif"],
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
  },
  video: {
    maxBytes: MAX_BANNER_VIDEO_MB * 1024 * 1024,
    maxMb: MAX_BANNER_VIDEO_MB,
    formats: "MP4, MOV or WEBM",
    extensions: ["mp4", "webm", "mov"],
    mimeTypes: ["video/mp4", "video/webm", "video/quicktime"],
  },
} as const;

export function bannerSizeError(label: string, kind: BannerKind, file: { name: string; size: number }): string {
  // Round up so a file just over the limit never reads as exactly the limit.
  const sizeMb = (Math.ceil((file.size / (1024 * 1024)) * 100) / 100).toFixed(2);
  if (kind === "video") return `${label}: maximum accepted size is ${BANNER_RULES.video.maxMb} MB. Your file is ${sizeMb} MB.`;
  return `${label}: "${file.name}" is ${sizeMb} MB, but the maximum ${kind} size is ${BANNER_RULES[kind].maxMb} MB. Compress the ${kind} or choose a smaller file.`;
}

export function bannerFormatError(label: string, kind: BannerKind, fileName: string): string {
  return `${label}: "${fileName}" is not a supported ${kind} format. Please upload ${BANNER_RULES[kind].formats}.`;
}
