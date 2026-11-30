import { Router } from "express";
import { checkAuth } from "../middleware/checkAuth.ts";
import { validateSchema } from "../middleware/validate.ts";
import {
  createCollectionSchema,
  updateCollectionSchema,
} from "../validation/collection.schema.ts";
import {
  createCollectionController,
  deleteCollectionController,
  getCollectionByIdController,
  getCollectionController,
  updateCollectionController,
} from "../controller/collection.controller.ts";

export const collectionRouter = Router();

collectionRouter.post(
  "/",
  checkAuth,
  validateSchema(createCollectionSchema),
  createCollectionController,
);
collectionRouter.get("/", checkAuth, getCollectionController);
collectionRouter.get("/:collectionId", checkAuth, getCollectionByIdController);
collectionRouter.patch(
  "/:collectionId",
  checkAuth,
  validateSchema(updateCollectionSchema),
  updateCollectionController,
);
collectionRouter.delete(
  "/:collectionId",
  checkAuth,
  deleteCollectionController,
);
