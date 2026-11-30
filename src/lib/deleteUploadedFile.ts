import { unlink } from "node:fs/promises";
import path from "node:path";

export const deleteUploadedFile = async (filename: string | null) => {
  if (!filename) return;

  const filePath = path.resolve("uploads", filename);

  try {
    await unlink(filePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }
  }
};
