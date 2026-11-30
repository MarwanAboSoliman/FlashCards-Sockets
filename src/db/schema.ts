import { relations } from "drizzle-orm";
import { integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const Users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const Collections = pgTable("collections", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => Users.id, {
      onDelete: "cascade",
    }),
  title: text("title").notNull(),
  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});

export const flashCards = pgTable("flashcards", {
  id: serial("id").primaryKey(),
  collectionId: integer("collection_id")
    .notNull()
    .references(() => Collections.id, {
      onDelete: "cascade",
    }),
  frontText: text("front_text").notNull(),
  frontImagePath: text("front_image_path"),
  backText: text("back_text").notNull(),
  backImagePath: text("back_image_path"),
  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});



export const usersRelations = relations(Users, ({ many }) => ({
  collections: many(Collections),
}));

export const collectionsRelations = relations(
  Collections,
  ({ one, many }) => ({
    user: one(Users, {
      fields: [Collections.userId],
      references: [Users.id],
    }),

    flashcards: many(flashCards),
  })
);

export const flashcardsRelations = relations(
  flashCards,
  ({ one }) => ({
    collection: one(Collections, {
      fields: [flashCards.collectionId],
      references: [Collections.id],
    }),
  })
);