import type { RequestHandler } from "express";
import { Collections, flashCards } from "../db/schema.ts";
import { db } from "../db/index.ts";
import { and, count, eq } from "drizzle-orm";
import { AppError } from "../lib/AppError.ts";
import { deleteUploadedFile } from "../lib/deleteUploadedFile.ts";
import { mapColletionToDto } from "../lib/mappers.ts";

export const createCollectionController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const userId = res.locals.userId;
    const { title } = req.body;
    const [collection] = await db
      .insert(Collections)
      .values({
        userId,
        title,
      })
      .returning({
        id: Collections.id,
        userId: Collections.userId,
        title: Collections.title,
        createdAt: Collections.createdAt,
      });

    if (!collection) {
      throw new AppError("Failed to create collection", 500);
    }

    res.status(201).json({
      collection: mapColletionToDto({
        ...collection,
        cardCount: 0,
      }),
    });
  } catch (err) {
    next(err);
  }
};

export const getCollectionController: RequestHandler = async (
  _req,
  res,
  next,
) => {
  try {
    const userId = res.locals.userId;
    const collections = await db
      .select({
        id: Collections.id,
        userId: Collections.userId,
        title: Collections.title,
        cardCount: count(flashCards.id),
        createdAt: Collections.createdAt,
      })
      .from(Collections)
      .leftJoin(flashCards, eq(Collections.id, flashCards.collectionId))
      .where(eq(Collections.userId, userId))
      .groupBy(Collections.id);
    if (!collections) {
      throw new AppError("Failed to create collection", 500);
    }
    res.status(200).json({
      collections: collections.map((collection) =>
        mapColletionToDto(collection),
      ),
    });
  } catch (error) {
    next(error);
  }
};

export const getCollectionByIdController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const collectionId = Number(req.params.collectionId);
    const userId = res.locals.userId;

    const [collection] = await db
      .select({
        id: Collections.id,
        userId: Collections.userId,
        title: Collections.title,
        cardCount: count(flashCards.id),
        createdAt: Collections.createdAt,
      })
      .from(Collections)
      .leftJoin(flashCards, eq(Collections.id, flashCards.collectionId))
      .where(
        and(eq(Collections.userId, userId), eq(Collections.id, collectionId)),
      )
      .groupBy(Collections.id);

    if (!collection) {
      throw new AppError("Collection not found", 404);
    }
    res.status(200).json({ collection: mapColletionToDto(collection) });
  } catch (error) {
    next(error);
  }
};

export const updateCollectionController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const collectionId = Number(req.params.collectionId);
    const userId = res.locals.userId;
    const { title } = req.body;
    const [collection] = await db
      .update(Collections)
      .set({ title })
      .where(
        and(eq(Collections.userId, userId), eq(Collections.id, collectionId)),
      )
      .returning({
        id: Collections.id,
        userId: Collections.userId,
        title: Collections.title,
        createdAt: Collections.createdAt,
      });

    if (!collection) {
      throw new AppError("Collection not Found", 404);
    }

    const [result] = await db
      .select({ cardCount: count(flashCards.id) })
      .from(flashCards)
      .where(eq(flashCards.collectionId, collectionId));
    const cardCount = result!.cardCount;

    res.status(200).json({
      collection: mapColletionToDto({
        ...collection,
        cardCount,
      }),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCollectionController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const collectionId = Number(req.params.collectionId);
    const userId = res.locals.userId;

    const cards = await db
      .select({
        frontImagePath: flashCards.frontImagePath,
        backImagePath: flashCards.backImagePath,
      })
      .from(flashCards)
      .where(eq(flashCards.collectionId, collectionId));

    const [deletedCollection] = await db
      .delete(Collections)
      .where(
        and(eq(Collections.id, collectionId), eq(Collections.userId, userId)),
      )
      .returning({
        id: Collections.id,
      });

    if (!deletedCollection) {
      throw new AppError("Collection not found", 404);
    }
    await Promise.all(
      cards.flatMap((card) => [
        deleteUploadedFile(card.frontImagePath),
        deleteUploadedFile(card.backImagePath),
      ]),
    );

    res.status(200).json({ ok: true });
  } catch (error) {
    next(error);
  }
};
