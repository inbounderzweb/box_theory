import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

// One picture per named spot on the website, for example "why-choose-us".
const siteImageSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    image: {
      type: new Schema({ url: { type: String, required: true }, publicId: { type: String, required: true } }, { _id: false }),
      default: undefined,
    },
    // Free-form text for the spot (headings, card copy), shaped by the page that uses it.
    content: { type: Schema.Types.Mixed },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export type SiteImageDocument = InferSchemaType<typeof siteImageSchema>;

export const SiteImage: Model<SiteImageDocument> = models.SiteImage ?? model<SiteImageDocument>("SiteImage", siteImageSchema);
