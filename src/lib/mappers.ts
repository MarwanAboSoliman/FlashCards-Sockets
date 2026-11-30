import type { UserDto, CollectionDto, FlashcardDto } from "../shared/types.ts";

type UserRow = {
  id: number;
  email: string;
  createdAt: Date;
};

type CollectionRow = {
  id: number;
  userId: number;
  title: string;
  cardCount: number;
  createdAt: Date;
};

type FlashcardRow = {
  id: number;
  collectionId: number;
  frontText: string;
  frontImagePath: string | null;
  backText: string;
  backImagePath: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export const mapUserToDto = (user: UserRow): UserDto => ({
  id: user.id,
  email: user.email,
  createdAt: user.createdAt.toISOString(),
});

export const mapColletionToDto = (
  collection: CollectionRow,
): CollectionDto => ({
  id: collection.id,
  userId: collection.userId,
  title: collection.title,
  cardCount: collection.cardCount,
  createdAt: collection.createdAt.toISOString(),
});

export const mapFlashcardToDto = (card: FlashcardRow): FlashcardDto => ({
  id: card.id,
  collectionId: card.collectionId,
  frontText: card.frontText,
  frontImageUrl: card.frontImagePath ? `/uploads/${card.frontImagePath}` : null,
  backText: card.backText,
  backImageUrl: card.backImagePath ? `/uploads/${card.backImagePath}` : null,
  createdAt: card.createdAt.toISOString(),
  updatedAt: card.updatedAt.toISOString(),
});
