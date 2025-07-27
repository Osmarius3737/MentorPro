import { pgTable, serial, varchar, integer, real, date, timestamp, unique } from 'drizzle-orm/pg-core';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';

// Words table for storing vocabulary
export const words = pgTable('words', {
  id: serial('id').primaryKey(),
  text: varchar('text', { length: 255 }).notNull(),
  languageId: varchar('language_id', { length: 10 }).notNull(),
  category: varchar('category', { length: 100 }).default('general'),
  definition: varchar('definition', { length: 500 }),
  example: varchar('example', { length: 500 }),
  difficulty: integer('difficulty').default(1), // 1-5 scale
  frequency: integer('frequency').default(0), // how common the word is
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// User word progress tracking (SM2 algorithm)
export const userWordProgress = pgTable('user_word_progress', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  languageId: varchar('language_id', { length: 10 }).notNull(),
  wordId: integer('word_id').references(() => words.id).notNull(),
  status: varchar('status', { length: 20 }).notNull().default('learning'), // 'learning' | 'known' | 'due' | 'new'
  lastSeen: date('last_seen'),
  nextReview: date('next_review'),
  easeFactor: real('ease_factor').default(2.5),
  interval: integer('interval').default(1), // days until next review
  repetitions: integer('repetitions').default(0),
  correctAnswers: integer('correct_answers').default(0),
  wrongAnswers: integer('wrong_answers').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  uniqueUserWordLanguage: unique('unique_user_word_language').on(table.userId, table.wordId, table.languageId),
}));

// User language statistics
export const userLanguageStats = pgTable('user_language_stats', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  languageId: varchar('language_id', { length: 10 }).notNull(),
  knownWords: integer('known_words').default(0),
  learningWords: integer('learning_words').default(0),
  dueWords: integer('due_words').default(0),
  totalWords: integer('total_words').default(0),
  xp: integer('xp').default(0),
  level: integer('level').default(1),
  streak: integer('streak').default(0), // consecutive days of practice
  lastPracticeDate: date('last_practice_date'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  uniqueUserLanguage: unique('unique_user_language_stats').on(table.userId, table.languageId),
}));

// Zod schemas for validation
export const insertWordSchema = createInsertSchema(words);
export const insertUserWordProgressSchema = createInsertSchema(userWordProgress);
export const insertUserLanguageStatsSchema = createInsertSchema(userLanguageStats);

// TypeScript types
export type Word = typeof words.$inferSelect;
export type InsertWord = z.infer<typeof insertWordSchema>;
export type UserWordProgress = typeof userWordProgress.$inferSelect;
export type InsertUserWordProgress = z.infer<typeof insertUserWordProgressSchema>;
export type UserLanguageStats = typeof userLanguageStats.$inferSelect;
export type InsertUserLanguageStats = z.infer<typeof insertUserLanguageStatsSchema>;

// API request/response types
export const updateWordProgressSchema = z.object({
  userId: z.string(),
  languageId: z.string(),
  wordId: z.number(),
  result: z.enum(['correct', 'wrong', 'easy', 'hard']),
});

export const dashboardResponseSchema = z.object({
  knownWords: z.number(),
  learningWords: z.number(),
  dueWords: z.number(),
  totalWords: z.number(),
  xp: z.number(),
  level: z.number(),
  streak: z.number(),
  wordsToReview: z.array(z.object({
    wordId: z.number(),
    text: z.string(),
    definition: z.string().optional(),
    category: z.string().optional(),
    status: z.string(),
    nextReview: z.string().optional(),
  })),
});

export type UpdateWordProgressRequest = z.infer<typeof updateWordProgressSchema>;
export type DashboardResponse = z.infer<typeof dashboardResponseSchema>;