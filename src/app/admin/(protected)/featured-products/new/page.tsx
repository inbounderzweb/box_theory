import type { Metadata } from "next";
import { FeaturedProductForm } from "../featured-product-form";
import { saveFeaturedProductAction } from "../actions";

export const metadata: Metadata = { title: "Add Product" };

export default function NewFeaturedProductPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold text-neutral-900">Add Product</h1>
      <FeaturedProductForm action={saveFeaturedProductAction.bind(null, null)} submitLabel="Add Product" />
    </div>
  );
}
