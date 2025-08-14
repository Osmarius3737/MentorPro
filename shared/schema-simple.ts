import { 
  pgTable, 
  text, 
  serial, 
  integer, 
  boolean, 
  timestamp, 
  json, 
  varchar,
  real,
  date,
  unique
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: text("email").unique(),
  password: text("password"),
  firstName: text("first_name"),
  lastName: text("last_name"),
  displayName: text("display_name"),
  avatar: text("avatar"),
  bio: text("bio"),
  isPublic: boolean("is_public").notNull().default(true),
  role: varchar("role", { length: 50 }).notNull().default("user"),
  currency: integer("currency").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Categories table
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description").notNull(),
  courseCount: integer("course_count").notNull().default(0),
});

// Languages table
export const languages = pgTable('languages', {
  id: varchar('id', { length: 10 }).primaryKey(), // e.g., "es", "fr", "de"
  name: varchar('name', { length: 100 }).notNull(), // e.g., "Spanish"
  nativeName: varchar('native_name', { length: 100 }).notNull(), // e.g., "Español"
  flag: varchar('flag', { length: 10 }).notNull(), // e.g., "🇪🇸"
  direction: varchar('direction', { length: 10 }).default('ltr'), // "ltr" or "rtl"
  family: varchar('family', { length: 100 }), // e.g., "Indo-European"
  totalSpeakers: integer('total_speakers'), // number of speakers
  difficultyLevel: integer('difficulty_level').default(1), // 1-5 difficulty rating
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Simple courses table with hashtags instead of categories
export const courses = pgTable('courses', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  hashtags: text('hashtags').array().default([]),
  authorId: varchar('author_id', { length: 255 }).notNull(),
  published: boolean('published').notNull().default(false),
  lessonTheme: varchar('lesson_theme', { length: 50 }).default('standard'),
  type: varchar('type', { length: 50 }).notNull().default('standard'), // "standard" | "language"
  languageId: varchar('language_id', { length: 10 }).references(() => languages.id), // only if type === "language"
  price: integer('price').notNull().default(0),
  estimatedTime: varchar('estimated_time', { length: 100 }).default('30 minutes'),
  thumbnail: text('thumbnail').default(''),
  enrollmentCount: integer('enrollment_count').notNull().default(0),
  rating: integer('rating').notNull().default(5),
  categoryId: integer('category_id').notNull().default(1),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Lessons table
export const lessons = pgTable("lessons", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull().references(() => courses.id),
  title: text("title").notNull(),
  content: json("content").notNull(),
  order: integer("order").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Enrollments table
export const enrollments = pgTable("enrollments", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull().references(() => users.id),
  courseId: integer("course_id").notNull().references(() => courses.id),
  progress: integer("progress").notNull().default(0),
  completed: boolean("completed").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// User vocabulary tracking for comprehensible input
export const userVocabulary = pgTable("user_vocabulary", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull().references(() => users.id),
  languageId: varchar("language_id", { length: 10 }).references(() => languages.id),
  lessonId: integer("lesson_id").references(() => lessons.id),
  word: varchar("word", { length: 100 }).notNull(),
  translation: text("translation"),
  definition: text("definition"),
  status: varchar("status", { length: 20 }).default("new"), // new, learning, known
  confidence: integer("confidence").default(1), // 1-5 confidence level
  timesEncountered: integer("times_encountered").default(1),
  timesReviewed: integer("times_reviewed").default(0),
  lastReviewed: timestamp("last_reviewed"),
  nextReview: timestamp("next_review"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Lesson progress tracking
export const lessonProgress = pgTable("lesson_progress", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull().references(() => users.id),
  lessonId: integer("lesson_id").notNull().references(() => lessons.id),
  wordsLearned: integer("words_learned").default(0),
  comprehensionScore: integer("comprehension_score").default(0), // percentage
  timeSpent: integer("time_spent").default(0), // seconds
  completed: boolean("completed").default(false),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// User language progress tracking
export const userLanguageProgress = pgTable("user_language_progress", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull().references(() => users.id),
  languageId: varchar("language_id", { length: 10 }).notNull().references(() => languages.id),
  knownWords: integer("known_words").notNull().default(0),
  lingqsCreated: integer("lingqs_created").notNull().default(0),
  wordsRead: integer("words_read").notNull().default(0),
  minutesListened: integer("minutes_listened").notNull().default(0),
  lessonsCompleted: integer("lessons_completed").notNull().default(0),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastActivityAt: timestamp("last_activity_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// LingQ words - interactive vocabulary learning
export const lingqWords = pgTable("lingq_words", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull().references(() => users.id),
  languageId: varchar("language_id", { length: 10 }).notNull().references(() => languages.id),
  word: varchar("word", { length: 100 }).notNull(),
  translation: text("translation"),
  definition: text("definition"),
  status: varchar("status", { length: 20 }).default("new"), // new, learning, known
  timesEncountered: integer("times_encountered").default(1),
  timesReviewed: integer("times_reviewed").default(0),
  lastReviewed: timestamp("last_reviewed"),
  nextReview: timestamp("next_review"),
  lessonId: integer("lesson_id").references(() => lessons.id), // where the word was first encountered
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Create insert schemas
export const insertUserSchema = createInsertSchema(users);
export const insertCategorySchema = createInsertSchema(categories);
// Achievements table
export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description").notNull(),
  icon: varchar("icon", { length: 50 }).notNull(),
  category: varchar("category", { length: 50 }).notNull(), // learning, social, progress, special
  type: varchar("type", { length: 50 }).notNull(), // course_completion, lesson_streak, social_interaction, etc.
  requirement: json("requirement").notNull(), // {count: 5, action: "complete_course"}
  points: integer("points").notNull().default(10),
  rarity: varchar("rarity", { length: 20 }).notNull().default("common"), // common, rare, epic, legendary
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// User achievements (unlocked achievements)
export const userAchievements = pgTable("user_achievements", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull(),
  achievementId: integer("achievement_id").notNull(),
  unlockedAt: timestamp("unlocked_at").notNull().defaultNow(),
  progress: json("progress").default({}), // track progress toward achievement
});

// User statistics for achievement tracking
export const userStats = pgTable("user_stats", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull().unique(),
  coursesCompleted: integer("courses_completed").notNull().default(0),
  lessonsCompleted: integer("lessons_completed").notNull().default(0),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  totalStudyTime: integer("total_study_time").notNull().default(0), // in minutes
  achievementPoints: integer("achievement_points").notNull().default(0),
  level: integer("level").notNull().default(1),
  experience: integer("experience").notNull().default(0),
  lastActivityDate: timestamp("last_activity_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Stored images table for permanent image storage
export const storedImages = pgTable("stored_images", {
  id: varchar("id", { length: 255 }).primaryKey(), // UUID
  originalUrl: text("original_url").notNull(),
  filename: varchar("filename", { length: 255 }).notNull(),
  mimeType: varchar("mime_type", { length: 100 }).notNull(),
  size: integer("size").notNull(), // file size in bytes
  modelUsed: varchar("model_used", { length: 50 }), // Track which AI model generated the image
  lessonId: integer("lesson_id"), // optional reference to lesson
  blockId: varchar("block_id", { length: 255 }), // optional reference to content block
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Mentor Notes - main notes table
export const mentorNotes = pgTable("mentor_notes", {
  id: varchar("id", { length: 255 }).primaryKey(), // UUID
  title: varchar("title", { length: 255 }).notNull(),
  ownerId: varchar("owner_id", { length: 255 }).notNull().references(() => users.id),
  tags: text("tags").array().default([]),
  isPublic: boolean("is_public").notNull().default(false),
  originalFileName: varchar("original_file_name", { length: 255 }),
  fileType: varchar("file_type", { length: 50 }),
  fileSize: integer("file_size"),
  filePath: varchar("file_path", { length: 500 }),
  processingStatus: varchar("processing_status", { length: 50 }).default("pending"), // pending, processing, completed, failed
  ocrText: text("ocr_text"), // extracted text from OCR
  aiAnalysis: json("ai_analysis"), // AI analysis results
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Mentor Notes pages (for canvas-based drawing)
export const mentorNotePages = pgTable("mentor_note_pages", {
  id: varchar("id", { length: 255 }).primaryKey(), // UUID
  noteId: varchar("note_id", { length: 255 }).notNull().references(() => mentorNotes.id),
  pageNumber: integer("page_number").notNull(),
  canvasData: json("canvas_data"), // serialized canvas data (fabric.js objects)
  textBlocks: json("text_blocks"), // extracted text blocks
  metadata: json("metadata"), // keywords, topics, etc.
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// AI-generated content from notes
export const mentorNoteAiContent = pgTable("mentor_note_ai_content", {
  id: varchar("id", { length: 255 }).primaryKey(), // UUID
  noteId: varchar("note_id", { length: 255 }).notNull().references(() => mentorNotes.id),
  pageId: varchar("page_id", { length: 255 }).references(() => mentorNotePages.id),
  contentType: varchar("content_type", { length: 50 }).notNull(), // flashcard, quiz, summary
  content: json("content").notNull(), // structured content based on type
  prompt: text("prompt"), // original prompt used for generation
  model: varchar("model", { length: 100 }).default("gpt-4"), // AI model used
  tokensUsed: integer("tokens_used").default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Social features for notes
export const mentorNotesSocial = pgTable("mentor_notes_social", {
  id: varchar("id", { length: 255 }).primaryKey(), // UUID
  noteId: varchar("note_id", { length: 255 }).notNull().references(() => mentorNotes.id),
  likes: integer("likes").default(0),
  views: integer("views").default(0),
  shares: integer("shares").default(0),
  comments: json("comments").default([]),
  followers: text("followers").array().default([]), // user IDs
  forkedFrom: varchar("forked_from", { length: 255 }).references(() => mentorNotes.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertCourseSchema = createInsertSchema(courses);
export const insertLessonSchema = createInsertSchema(lessons);
export const insertEnrollmentSchema = createInsertSchema(enrollments);
export const insertAchievementSchema = createInsertSchema(achievements);
export const insertUserAchievementSchema = createInsertSchema(userAchievements);
export const insertUserStatsSchema = createInsertSchema(userStats);
export const insertStoredImageSchema = createInsertSchema(storedImages);
export const insertMentorNoteSchema = createInsertSchema(mentorNotes);
export const insertMentorNotePageSchema = createInsertSchema(mentorNotePages);
export const insertMentorNoteAiContentSchema = createInsertSchema(mentorNoteAiContent);
export const insertMentorNotesSocialSchema = createInsertSchema(mentorNotesSocial);
export const insertLanguageSchema = createInsertSchema(languages);
export const insertUserLanguageProgressSchema = createInsertSchema(userLanguageProgress);
export const insertLingqWordSchema = createInsertSchema(lingqWords);
export const insertUserVocabularySchema = createInsertSchema(userVocabulary);
export const insertLessonProgressSchema = createInsertSchema(lessonProgress);

// Create types
export type User = typeof users.$inferSelect;
export type MentorNote = typeof mentorNotes.$inferSelect;
export type MentorNotePage = typeof mentorNotePages.$inferSelect;
export type MentorNoteAiContent = typeof mentorNoteAiContent.$inferSelect;
export type MentorNotesSocial = typeof mentorNotesSocial.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertMentorNote = z.infer<typeof insertMentorNoteSchema>;
export type InsertMentorNotePage = z.infer<typeof insertMentorNotePageSchema>;
export type InsertMentorNoteAiContent = z.infer<typeof insertMentorNoteAiContentSchema>;
export type InsertMentorNotesSocial = z.infer<typeof insertMentorNotesSocialSchema>;
export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Course = typeof courses.$inferSelect;
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Lesson = typeof lessons.$inferSelect;
export type InsertLesson = z.infer<typeof insertLessonSchema>;
export type Enrollment = typeof enrollments.$inferSelect;
export type InsertEnrollment = z.infer<typeof insertEnrollmentSchema>;
export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type UserAchievement = typeof userAchievements.$inferSelect;
export type InsertUserAchievement = z.infer<typeof insertUserAchievementSchema>;
export type UserStats = typeof userStats.$inferSelect;
export type InsertUserStats = z.infer<typeof insertUserStatsSchema>;
export type StoredImage = typeof storedImages.$inferSelect;
export type InsertStoredImage = z.infer<typeof insertStoredImageSchema>;
export type Language = typeof languages.$inferSelect;
export type InsertLanguage = z.infer<typeof insertLanguageSchema>;
export type UserLanguageProgress = typeof userLanguageProgress.$inferSelect;
export type InsertUserLanguageProgress = z.infer<typeof insertUserLanguageProgressSchema>;
export type LingqWord = typeof lingqWords.$inferSelect;
export type InsertLingqWord = z.infer<typeof insertLingqWordSchema>;
export type UserVocabulary = typeof userVocabulary.$inferSelect;
export type InsertUserVocabulary = z.infer<typeof insertUserVocabularySchema>;
export type LessonProgress = typeof lessonProgress.$inferSelect;
export type InsertLessonProgress = z.infer<typeof insertLessonProgressSchema>;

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
  uniqueUserLanguageStats: unique('unique_user_language_stats').on(table.userId, table.languageId),
}));

// Zod schemas for word progress
export const insertWordSchema = createInsertSchema(words);
export const insertUserWordProgressSchema = createInsertSchema(userWordProgress);
export const insertUserLanguageStatsSchema = createInsertSchema(userLanguageStats);

// Types for word progress
export type Word = typeof words.$inferSelect;
export type InsertWord = z.infer<typeof insertWordSchema>;
export type UserWordProgressType = typeof userWordProgress.$inferSelect;
export type InsertUserWordProgressType = z.infer<typeof insertUserWordProgressSchema>;
export type UserLanguageStatsType = typeof userLanguageStats.$inferSelect;
export type InsertUserLanguageStatsType = z.infer<typeof insertUserLanguageStatsSchema>;