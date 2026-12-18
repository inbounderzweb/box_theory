import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const pageViewSchema = new Schema(
  {
    path: { type: String, required: true, maxlength: 300 },
    // Daily-rotating hash of IP + browser: counts unique visitors without storing who they are.
    visitorId: { type: String, required: true },
    device: { type: String, enum: ["desktop", "mobile", "tablet"], required: true },
    referrer: { type: String, default: "Direct", maxlength: 120 },
    // Set once a day, so old records clean themselves up.
    createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 400 },
  },
  { versionKey: false }
);

pageViewSchema.index({ createdAt: -1 });
pageViewSchema.index({ path: 1, createdAt: -1 });

export type PageViewDocument = InferSchemaType<typeof pageViewSchema>;

export const PageView: Model<PageViewDocument> = models.PageView ?? model<PageViewDocument>("PageView", pageViewSchema);
