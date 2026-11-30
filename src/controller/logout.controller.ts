import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../lib/env.ts";
import { getIO } from "../socket/index.ts";

export const logoutController: RequestHandler = (req, res) => {
  const token = req.cookies?.flashcards_token;

  if (token) {
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET);

      if (typeof decoded !== "string" && typeof decoded.userId === "number") {
        const io = getIO();

        io.in(`user:${decoded.userId}`).disconnectSockets(true);
      }
    } catch {
      // Invalid or expired token.
    }
  }

  res.clearCookie("flashcards_token", {
    httpOnly: true,
    sameSite: "lax",
  });

  res.status(200).json({
    message: "Logout Successful",
  });
};
