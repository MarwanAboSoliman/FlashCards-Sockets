import type { RequestHandler } from "express";
import { db } from "../db/index.ts";
import { flashCards } from "../db/schema.ts";
import { AppError } from "../lib/AppError.ts";
import { and, eq } from "drizzle-orm";
import { deleteUploadedFile } from "../lib/deleteUploadedFile.ts";
import { mapFlashcardToDto } from "../lib/mappers.ts";

export const createFlashcardController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const collectionId = Number(req.params.collectionId);
    const { frontText, backText } = req.body;
    const files = (req.files ?? {}) as {
      frontImage?: Express.Multer.File[];
      backImage?: Express.Multer.File[];
    };
    const frontImage = files.frontImage?.[0];
    const backImage = files.backImage?.[0];
    const [card] = await db
      .insert(flashCards)
      .values({
        collectionId,
        frontText,
        frontImagePath: frontImage?.filename ?? null,
        backText,
        backImagePath: backImage?.filename ?? null,
      })
      .returning({
        id: flashCards.id,
        collectionId: flashCards.collectionId,
        frontText: flashCards.frontText,
        frontImagePath: flashCards.frontImagePath,
        backText: flashCards.backText,
        backImagePath: flashCards.backImagePath,
        createdAt: flashCards.createdAt,
        updatedAt: flashCards.updatedAt,
      });

    if (!card) {
      throw new AppError("Failed to create flashcard", 500);
    }

    res.status(201).json({ card: mapFlashcardToDto(card) });
  } catch (error) {
    next(error);
  }
};

export const getflashCardsController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const collectionId = Number(req.params.collectionId);
    const cards = await db
      .select({
        id: flashCards.id,
        collectionId: flashCards.collectionId,
        frontText: flashCards.frontText,
        frontImagePath: flashCards.frontImagePath,
        backText: flashCards.backText,
        backImagePath: flashCards.backImagePath,
        createdAt: flashCards.createdAt,
        updatedAt: flashCards.updatedAt,
      })
      .from(flashCards)
      .where(eq(flashCards.collectionId, collectionId));

    res
      .status(200)
      .json({ cards: cards.map((card) => mapFlashcardToDto(card)) });
  } catch (error) {
    next(error);
  }
};

export const updateFlashcardController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const collectionId = Number(req.params.collectionId);
    const cardId = Number(req.params.cardId);

    const { frontText, backText, removeFrontImage, removeBackImage } = req.body;

    const files = (req.files ?? {}) as {
      frontImage?: Express.Multer.File[];
      backImage?: Express.Multer.File[];
    };

    const frontImage = files.frontImage?.[0];
    const backImage = files.backImage?.[0];

    const hasUpdate =
      frontText !== undefined ||
      backText !== undefined ||
      removeFrontImage === true ||
      removeBackImage === true ||
      frontImage !== undefined ||
      backImage !== undefined;

    if (!hasUpdate) {
      throw new AppError("At least one field must be provided", 400);
    }

    const [oldCard] = await db
      .select({
        frontImagePath: flashCards.frontImagePath,
        backImagePath: flashCards.backImagePath,
      })
      .from(flashCards)
      .where(
        and(
          eq(flashCards.id, cardId),
          eq(flashCards.collectionId, collectionId),
        ),
      );

    if (!oldCard) {
      throw new AppError("Flashcard not found", 404);
    }

    const updateData: Partial<typeof flashCards.$inferInsert> = {};

    if (frontText !== undefined) updateData.frontText = frontText;
    if (backText !== undefined) updateData.backText = backText;

    if (frontImage) {
      updateData.frontImagePath = frontImage.filename;
    } else if (removeFrontImage) {
      updateData.frontImagePath = null;
    }

    if (backImage) {
      updateData.backImagePath = backImage.filename;
    } else if (removeBackImage) {
      updateData.backImagePath = null;
    }

    updateData.updatedAt = new Date();

    const [card] = await db
      .update(flashCards)
      .set(updateData)
      .where(
        and(
          eq(flashCards.id, cardId),
          eq(flashCards.collectionId, collectionId),
        ),
      )
      .returning();

    if (!card) {
      throw new AppError("Flashcard not found", 404);
    }

    if (frontImage || removeFrontImage === true) {
      await deleteUploadedFile(oldCard.frontImagePath);
    }

    if (backImage || removeBackImage === true) {
      await deleteUploadedFile(oldCard.backImagePath);
    }

    res.status(200).json({
      card: mapFlashcardToDto(card),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteFlashcardController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const collectionId = Number(req.params.collectionId);
    const cardId = Number(req.params.cardId);

    const [card] = await db
      .delete(flashCards)
      .where(
        and(
          eq(flashCards.id, cardId),
          eq(flashCards.collectionId, collectionId),
        ),
      )
      .returning({
        id: flashCards.id,
        frontImagePath: flashCards.frontImagePath,
        backImagePath: flashCards.backImagePath,
      });

    if (!card) {
      throw new AppError("Flashcard not found", 404);
    }

    await deleteUploadedFile(card.frontImagePath);
    await deleteUploadedFile(card.backImagePath);

    res.status(200).json({ ok: true });
  } catch (error) {
    next(error);
  }
};
