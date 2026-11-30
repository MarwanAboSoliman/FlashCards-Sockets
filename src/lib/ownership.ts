import type { RequestHandler } from "express";
import { db } from "../db/index.ts";
import { Collections } from "../db/schema.ts";
import { AppError } from "./AppError.ts";
import { and, eq } from "drizzle-orm";

export const checkCollectionOwnership: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const collectionId = Number(req.params.collectionId);
    const userId = res.locals.userId;

    const [collection] = await db
      .select({ id: Collections.id })
      .from(Collections)
      .where(
        and(eq(Collections.id, collectionId), eq(Collections.userId, userId)),
      );
    if (!collection) {
      throw new AppError("Collection not found", 404);
    }

    next();
  } catch (error) {
    next(error);
  }
};
