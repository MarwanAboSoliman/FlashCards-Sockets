import { z, type ZodType } from "zod";
import type { RequestHandler } from "express";
import { AppError } from "../lib/AppError.ts";

export const validateSchema = (schema: ZodType): RequestHandler => {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const details = z.treeifyError(result.error);

      next(new AppError("Invalid request body", 422, details));
      return;
    }

    req.body = result.data;
    next();
  };
};
