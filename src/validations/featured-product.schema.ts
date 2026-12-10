import { z } from "zod";

export const featuredProductInputSchema = z.object({
  name: z.string().trim().min(1, "Product name is required").max(60, "Product name must be 60 characters or fewer"),
  isCutout: z.boolean(),
  isActive: z.boolean(),
});
