import { z } from "zod";

export const industryInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(60, "Name must be 60 characters or fewer"),
  description: z.string().trim().min(1, "Description is required").max(200, "Description must be 200 characters or fewer"),
  link: z
    .string()
    .trim()
    .max(300, "Link must be 300 characters or fewer")
    .refine((v) => v === "" || /^\/(?!\/)/.test(v) || /^https?:\/\/\S+$/i.test(v), "Enter a page on this site starting with / (for example /products) or a full https:// address"),
  isActive: z.boolean(),
});
