
import { z } from "zod";

export const createPostSchema = z
  .object({
    content: z
      .string()
      .trim()
      .max(2000)
      .optional()
      .default(""),
  })
  .strict();

// Update post validator
export const updatePostSchema = z
  .object({
    content: z.string().trim().max(2000).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide content to update",
  });
