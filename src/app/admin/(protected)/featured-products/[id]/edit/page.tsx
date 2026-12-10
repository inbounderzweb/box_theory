import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { getPicture } from "@/lib/picture";
import { getFeaturedProductById } from "@/services/featured-product.service";
import { FeaturedProductForm } from "../../featured-product-form";
import { saveFeaturedProductAction } from "../../actions";

export const metadata: Metadata = { title: "Edit Product" };

export default async function EditFeaturedProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = isValidObjectId(id) ? await getFeaturedProductById(id) : null;
  if (!product) notFound();
  const picture = await getPicture(product.image);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold text-neutral-900">Edit Product</h1>
      <FeaturedProductForm
        action={saveFeaturedProductAction.bind(null, id)}
        submitLabel="Save Changes"
        defaultValues={{ name: product.name, isCutout: product.isCutout, isActive: product.isActive, picture }}
      />
    </div>
  );
}
