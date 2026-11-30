
import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(50),

  username: z
    .string()
    .trim()
    .min(3)
    .max(20)
    .regex(/^[a-zA-Z0-9_]+$/),

  email: z.string().trim().email(),

  password: z.string().min(8).max(72),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),

  password: z.string().min(1),
});
