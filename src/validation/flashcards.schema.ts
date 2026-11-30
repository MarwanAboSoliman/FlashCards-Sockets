import z from "zod";

export const createFlashcardSchema = z.object({
  frontText: z
    .string()
    .trim()
    .min(1, "Front text is required")
    .max(2000, "Front text must not exceed 2000 characters"),

  backText: z
    .string()
    .trim()
    .min(1, "Back text is required")
    .max(2000, "Back text must not exceed 2000 characters"),
});

const booleanFromFormData = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

export const updateFlashcardSchema = z.object({
  frontText: z
    .string()
    .trim()
    .min(1, "Front text is required")
    .max(2000, "Front text must not exceed 2000 characters")
    .optional(),

  backText: z
    .string()
    .trim()
    .min(1, "Back text is required")
    .max(2000, "Back text must not exceed 2000 characters")
    .optional(),

  removeFrontImage: booleanFromFormData.optional(),
  removeBackImage: booleanFromFormData.optional(),
});
