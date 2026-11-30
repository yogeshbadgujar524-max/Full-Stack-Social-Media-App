import { z } from "zod";

export const createCommentSchema = z.object({
  content: z.string().trim().min(1).max(1000),
});

export const updateCommentSchema = z
  .object({
    content: z.string().trim().min(1).max(1000),
  })
  .strict();