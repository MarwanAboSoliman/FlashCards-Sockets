import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../lib/env.ts";
import { AppError } from "../lib/AppError.ts";

export const checkAuth: RequestHandler = (req, res, next) => {
  try {
    const token = req.cookies.flashcards_token;
    if (!token) {
      throw new AppError("Unauthorized", 401);
    }
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (typeof decoded === "string" || typeof decoded.userId !== "number") {
      throw new AppError("Unauthorized", 401);
    }
    res.locals.userId = decoded.userId;
    next();
  } catch (err) {
    if (err instanceof AppError) {
      next(err);
      return;
    }
    next(new AppError("Unauthorized", 401));
  }
};

// export const checkAuth: RequestHandler = (req, _res, next) => {
//   const token = req.cookies.flashcards_token;
//   try {
//     req.user = jwt.verify(token, env.JWT_SECRET) as UserDto;
//     next();
//   } catch (error) {
//     if (error instanceof AppError) {
//       next(error);
//       return;
//     }
//     next(new AppError("Unauthorized", 401));
//   }
// };
