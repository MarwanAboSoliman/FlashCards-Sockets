import path from "node:path";
import express, { type Express } from "express";
import { errorHandler } from "./middleware/errorHandler.ts";
import { authRouter } from "./routes/auth.routes.ts";
import cookieParser from "cookie-parser";
import { collectionRouter } from "./routes/collection.routes.ts";
import { flashcardRouter } from "./routes/flashCards.routes.ts";
export function createApp(): Express {
  const app = express();

  app.use(express.json());
  app.use(cookieParser());
  // app.use((req, _res, next) => {
  //   console.log(new Date().toLocaleString(), req.method, req.url);
  //   next();
  // });
  app.use((req, _res, next) => {
    console.log("REQUEST:", req.method, req.originalUrl);
    next();
  });

  app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));
  app.use(express.static(path.resolve(process.cwd(), "public")));

  // const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  //   console.error("Unhandled error:", err);
  //   res.status(500).json({ error: "Internal server error" });
  // };

  app.use("/api/auth", authRouter);
  app.use("/api/collections", collectionRouter);
  app.use("/api/collections", flashcardRouter);
  app.use(errorHandler);

  return app;
}
