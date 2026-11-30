import type { RequestHandler } from "express";
import { db } from "../db/index.ts";
import { eq } from "drizzle-orm";
import { Users } from "../db/schema.ts";
import { AppError } from "../lib/AppError.ts";
import { mapUserToDto } from "../lib/mappers.ts";

export const meController: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.userId;
    const user = await db.query.Users.findFirst({
      where: eq(Users.id, userId),
      columns: {
        id: true,
        email: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new AppError("Unauthorized", 401);
    }

    res.status(200).json({ user: mapUserToDto(user) });
  } catch (err) {
    next(err);
  }
};
