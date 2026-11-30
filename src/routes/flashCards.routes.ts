import { Router } from "express";
import { checkAuth } from "../middleware/checkAuth.ts";
import { checkCollectionOwnership } from "../lib/ownership.ts";
import { validateSchema } from "../middleware/validate.ts";
import {
  createFlashcardSchema,
  updateFlashcardSchema,
} from "../validation/flashcards.schema.ts";
import {
  createFlashcardController,
  deleteFlashcardController,
  getflashCardsController,
  updateFlashcardController,
} from "../controller/flashcards.controller.ts";
import { upload } from "../lib/upload.ts";

export const flashcardRouter = Router();

flashcardRouter.post(
  "/:collectionId/cards",
  checkAuth,
  checkCollectionOwnership,
  upload.fields([
    {
      name: "frontImage",
      maxCount: 1,
    },
    { name: "backImage", maxCount: 1 },
  ]),
  validateSchema(createFlashcardSchema),
  createFlashcardController,
);

flashcardRouter.get(
  "/:collectionId/cards",
  checkAuth,
  checkCollectionOwnership,
  getflashCardsController,
);

flashcardRouter.patch(
  "/:collectionId/cards/:cardId",
  checkAuth,
  checkCollectionOwnership,
  upload.fields([
    {
      name: "frontImage",
      maxCount: 1,
    },
    { name: "backImage", maxCount: 1 },
  ]),
  validateSchema(updateFlashcardSchema),
  updateFlashcardController,
);

flashcardRouter.delete(
  "/:collectionId/cards/:cardId",
  checkAuth,
  checkCollectionOwnership,
  deleteFlashcardController,
);
