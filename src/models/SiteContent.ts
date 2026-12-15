import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

// Edited text and pictures for one public page (see config/site-content.ts). Only values an admin changed are stored.
const siteContentSchema = new Schema(
  {
    page: { type: String, required: true, unique: true, trim: true },
    values: { type: Schema.Types.Mixed, default: {} },
    images: { type: Schema.Types.Mixed, default: {} },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, minimize: false }
);

export type SiteContentDocument = InferSchemaType<typeof siteContentSchema>;

export const SiteContent: Model<SiteContentDocument> = models.SiteContent ?? model<SiteContentDocument>("SiteContent", siteContentSchema);
