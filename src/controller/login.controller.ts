import type { RequestHandler } from "express";
import { db } from "../db/index.ts";
import { eq } from "drizzle-orm";
import { Users } from "../db/schema.ts";
import { AppError } from "../lib/AppError.ts";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../lib/env.ts";
import { mapUserToDto } from "../lib/mappers.ts";
export const loginController: RequestHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await db.query.Users.findFirst({
      where: eq(Users.email, email),
    });
    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AppError("Invalid email or password", 401);
    }
    const token = jwt.sign({ userId: user.id }, env.JWT_SECRET, {
      expiresIn: "7d",
    });
    res.cookie("flashcards_token", token, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      user: mapUserToDto(user),
    });
  } catch (err) {
    next(err);
  }
};
