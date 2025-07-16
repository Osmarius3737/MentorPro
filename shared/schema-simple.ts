import { 
  pgTable, 
  text, 
  serial, 
  integer, 
  boolean, 
  timestamp, 
  json, 
  varchar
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

// Languages table for LingQ-style system
export const languages = pgTable("languages", {
  id: varchar("id", { length: 10 }).primaryKey(), // e.g., "en", "es", "fr", "de"
  name: text("name").notNull(), // e.g., "English", "Spanish", "French"
  nativeName: text("native_name").notNull(), // e.g., "English", "Español", "Français"
  flag: text("flag").notNull(), // Unicode flag or emoji
  direction: varchar("direction", { length: 10 }).notNull().default("ltr"), // ltr or rtl
  family: text("family"), // Language family
  totalSpeakers: integer("total_speakers"), // Total speakers
  difficultyLevel: integer("difficulty_level").notNull().default(1), // 1-5 difficulty
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Language-specific courses table
export const courses = pgTable('courses', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  languageId: varchar('language_id', { length: 10 }).notNull().references(() => languages.id),
  level: varchar('level', { length: 5 }).notNull().default('A1'), // A1, A2, B1, B2, C1, C2
  hashtags: text('hashtags').array().default([]),
  authorId: varchar('author_id', { length: 255 }).notNull(),
  published: boolean('published').notNull().default(false),
  lessonTheme: varchar('lesson_theme', { length: 50 }).default('standard'),
  price: integer('price').notNull().default(0),
  estimatedTime: varchar('estimated_time', { length: 100 }).default('30 minutes'),
  thumbnail: text('thumbnail').default(''),
  enrollmentCount: integer('enrollment_count').notNull().default(0),
  rating: integer('rating').notNull().default(5),
  categoryId: integer('category_id').notNull().default(1),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Lessons table with text content for LingQ-style reading
export const lessons = pgTable("lessons", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull().references(() => courses.id),
  title: text("title").notNull(),
  content: json("content").notNull(), // Mixed content blocks (text, audio, exercises)
  textContent: text("text_content"), // Pure text for word analysis
  audioUrl: text("audio_url"), // Audio file for listening practice
  order: integer("order").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// LingQ-style words table for vocabulary tracking
export const lingqWords = pgTable("lingq_words", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull().references(() => users.id),
  languageId: varchar("language_id", { length: 10 }).notNull().references(() => languages.id),
  word: text("word").notNull(),
  status: integer("status").notNull().default(0), // 0=new, 1=recognized, 2=familiar, 3=learned, 4=known
  translation: text("translation"),
  context: text("context"), // Sentence where word was found
  lessonId: integer("lesson_id").references(() => lessons.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// User language statistics (like LingQ progress tracking)
export const userLanguageStats = pgTable("user_language_stats", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull().references(() => users.id),
  languageId: varchar("language_id", { length: 10 }).notNull().references(() => languages.id),
  knownWords: integer("known_words").notNull().default(0),
  lingqsCreated: integer("lingqs_created").notNull().default(0),
  wordsRead: integer("words_read").notNull().default(0),
  minutesListened: integer("minutes_listened").notNull().default(0),
  streak: integer("streak").notNull().default(0),
  lastStudied: timestamp("last_studied"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// SRS (Spaced Repetition System) for vocabulary reviews
export const lingqReviews = pgTable("lingq_reviews", {
  id: serial("id").primaryKey(),
  lingqWordId: integer("lingq_word_id").notNull().references(() => lingqWords.id),
  userId: varchar("user_id", { length: 255 }).notNull().references(() => users.id),
  reviewDate: timestamp("review_date").notNull().defaultNow(),
  difficulty: integer("difficulty").notNull().default(1), // 1-5 scale
  nextReviewDate: timestamp("next_review_date").notNull(),
  interval: integer("interval").notNull().default(1), // Days until next review
  repetitions: integer("repetitions").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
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
  lessonId: integer("lesson_id").notNull().references(() => lessons.id),
  word: varchar("word", { length: 100 }).notNull(),
  translation: text("translation"),
  definition: text("definition"),
  status: varchar("status", { length: 20 }).default("new"), // new, learning, known
  timesEncountered: integer("times_encountered").default(1),
  timesReviewed: integer("times_reviewed").default(0),
  lastReviewed: timestamp("last_reviewed"),
  nextReview: timestamp("next_review"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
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

// Language-related schemas
export const insertLanguageSchema = createInsertSchema(languages);
export const insertLingqWordSchema = createInsertSchema(lingqWords);
export const insertUserLanguageStatsSchema = createInsertSchema(userLanguageStats);
export const insertLingqReviewSchema = createInsertSchema(lingqReviews);

// Existing schemas  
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

// Create types
export type User = typeof users.$inferSelect;
export type Language = typeof languages.$inferSelect;
export type LingqWord = typeof lingqWords.$inferSelect;
export type UserLanguageStats = typeof userLanguageStats.$inferSelect;
export type LingqReview = typeof lingqReviews.$inferSelect;
export type MentorNote = typeof mentorNotes.$inferSelect;
export type MentorNotePage = typeof mentorNotePages.$inferSelect;
export type MentorNoteAiContent = typeof mentorNoteAiContent.$inferSelect;
export type MentorNotesSocial = typeof mentorNotesSocial.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Course = typeof courses.$inferSelect;
export type Lesson = typeof lessons.$inferSelect;
export type Enrollment = typeof enrollments.$inferSelect;

// Insert types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertLanguage = z.infer<typeof insertLanguageSchema>;
export type InsertLingqWord = z.infer<typeof insertLingqWordSchema>;
export type InsertUserLanguageStats = z.infer<typeof insertUserLanguageStatsSchema>;
export type InsertLingqReview = z.infer<typeof insertLingqReviewSchema>;
export type InsertMentorNote = z.infer<typeof insertMentorNoteSchema>;
export type InsertMentorNotePage = z.infer<typeof insertMentorNotePageSchema>;
export type InsertMentorNoteAiContent = z.infer<typeof insertMentorNoteAiContentSchema>;
export type InsertMentorNotesSocial = z.infer<typeof insertMentorNotesSocialSchema>;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type InsertLesson = z.infer<typeof insertLessonSchema>;
export type InsertEnrollment = z.infer<typeof insertEnrollmentSchema>;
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