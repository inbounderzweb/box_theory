import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const industrySchema = new Schema(
  {
    // Only set on the original industries; picks their icon and photo framing on the public site.
    slug: { type: String, trim: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    image: {
      type: new Schema({ url: { type: String, required: true }, publicId: { type: String, required: true } }, { _id: false }),
      default: undefined,
    },
    // Where the arrow beside the industry on the home page goes: a site path like "/products" or a full URL. Empty = no link.
    link: { type: String, trim: true, default: "" },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

industrySchema.index({ isActive: 1, displayOrder: 1 });

export type IndustryDocument = InferSchemaType<typeof industrySchema>;

export const Industry: Model<IndustryDocument> = models.Industry ?? model<IndustryDocument>("Industry", industrySchema);
