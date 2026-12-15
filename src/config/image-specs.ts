/** What an admin may upload, in plain words. Mirrors the checks in lib/media-validation.ts (kept separate so client code can use it). */
export const IMAGE_FORMATS = "JPG, PNG, WEBP or AVIF";
export const IMAGE_MAX = "2 MB";

/** Recommended sizes for every picture slot, written once so every admin screen says the same thing. */
export const SIZES = {
  wide: "1600 × 900 px (landscape, 16:9)",
  banner: "1920 × 1080 px (landscape, 16:9)",
  cutout: "1400 × 1000 px, transparent PNG — the product on its own, no background",
  square: "800 × 800 px (square)",
  portrait: "800 × 1000 px (portrait, 4:5)",
  tall: "800 × 1100 px (tall portrait)",
  landscape43: "1000 × 750 px (landscape, 4:3)",
  industry: "1300 × 1100 px (keep the subject in the centre)",
  product: "1000 × 900 px, or a transparent PNG about 1500 × 1000 px for the floating style",
  person: "400 × 400 px (square, face centred)",
  card: "1200 × 1200 px, transparent PNG works best — it is fitted inside the card",
} as const;
