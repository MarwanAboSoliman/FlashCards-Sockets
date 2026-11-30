import type { RequestHandler } from "express";
import bcrypt from "bcrypt";

import { db } from "../db/index.ts";
import { Users } from "../db/schema.ts";
import jwt from "jsonwebtoken";
import { env } from "../lib/env.ts";
import { AppError } from "../lib/AppError.ts";
import { eq } from "drizzle-orm";
import { mapUserToDto } from "../lib/mappers.ts";

export const registerController: RequestHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const existUser = await db.query.Users.findFirst({
      where: eq(Users.email, email),
    });
    if (existUser) {
      throw new AppError("Email Already Exist", 409);
    }
    const passwordHash = await bcrypt.hash(password, 10);

    const [newUser] = await db
      .insert(Users)
      .values({
        email,
        passwordHash,
      })
      .returning({
        id: Users.id,
        email: Users.email,
        createdAt: Users.createdAt,
      });

    if (!newUser) {
      throw new AppError("Failed to create user", 500);
    }
    const token = jwt.sign({ userId: newUser.id }, env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("flashcards_token", token, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      user: mapUserToDto(newUser),
    });
  } catch (error) {
    next(error);
  }
};
