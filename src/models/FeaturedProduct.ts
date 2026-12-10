import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const featuredProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    image: {
      type: new Schema({ url: { type: String, required: true }, publicId: { type: String, required: true } }, { _id: false }),
      required: true,
    },
    // CSS object-position, only set on imported photos that need specific framing.
    imagePosition: { type: String, trim: true },
    // A cut-out (transparent background) picture floats on the card instead of filling it.
    isCutout: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

featuredProductSchema.index({ isActive: 1, displayOrder: 1 });

export type FeaturedProductDocument = InferSchemaType<typeof featuredProductSchema>;

export const FeaturedProduct: Model<FeaturedProductDocument> =
  models.FeaturedProduct ?? model<FeaturedProductDocument>("FeaturedProduct", featuredProductSchema);
