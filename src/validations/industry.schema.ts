import { z } from "zod";

export const industryInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(60, "Name must be 60 characters or fewer"),
  description: z.string().trim().min(1, "Description is required").max(200, "Description must be 200 characters or fewer"),
  isActive: z.boolean(),
});
