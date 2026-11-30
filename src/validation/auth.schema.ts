import { z } from "zod";

const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[^A-Za-z0-9\s]).{8,}$/;

export const registerSchema = z.object({
  email: z.string().email(),
  password: z
    .string()
    .regex(
      passwordRegex,
      "Password must contain at least 8 characters, one uppercase letter, one lowercase letter, and one special character",
    ),
});

export const loginSChema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});
