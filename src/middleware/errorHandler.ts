import type { ErrorRequestHandler } from "express";
import { AppError } from "../lib/AppError.ts";
import multer from "multer";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error("Error:", err);

  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      res.status(400).json({
        error: "Image size must not exceed 5MB",
      });
      return;
    }

    res.status(400).json({
      error: err.message,
    });
    return;
  }

  if (err.message === "Only JPEG, PNG, WebP, and GIF images are allowed") {
    res.status(400).json({
      error: err.message,
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
    });
    return;
  }

  res.status(500).json({
    error: "Internal server error",
  });
};
