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

// Simple courses table with hashtags instead of categories
export const courses = pgTable('courses', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  hashtags: text('hashtags').array().default([]),
  authorId: varchar('author_id', { length: 255 }).notNull(),
  published: boolean('published').notNull().default(false),
  courseType: varchar('course_type', { length: 50 }).default('standard'), // 'standard' or 'lesson'
  lessonTheme: varchar('lesson_theme', { length: 50 }).default('standard'),
  targetLanguage: varchar('target_language', { length: 50 }).default('english'),
  difficulty: varchar('difficulty', { length: 20 }).default('beginner'), // beginner, intermediate, advanced
  price: integer('price').notNull().default(0),
  estimatedTime: varchar('estimated_time', { length: 100 }).default('30 minutes'),
  thumbnail: text('thumbnail').default(''),
  enrollmentCount: integer('enrollment_count').notNull().default(0),
  rating: integer('rating').notNull().default(5),
  categoryId: integer('category_id').notNull().default(1),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// Lessons table with comprehensible input support
export const lessons = pgTable("lessons", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull().references(() => courses.id),
  title: text("title").notNull(),
  content: json("content").notNull(),
  // Comprehensible input specific fields
  lessonText: text("lesson_text"), // Main text content for reading
  audioUrl: text("audio_url"), // Text-to-speech or recorded audio
  vocabulary: json("vocabulary").default([]), // [{word, translation, definition, audioUrl}]
  comprehensionQuestions: json("comprehension_questions").default([]), // Quiz questions
  targetWords: text("target_words").array().default([]), // Key vocabulary for this lesson
  difficulty: varchar("difficulty", { length: 20 }).default("beginner"),
  wordCount: integer("word_count").default(0),
  estimatedReadingTime: integer("estimated_reading_time").default(5), // minutes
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

export const insertCourseSchema = createInsertSchema(courses);
export const insertLessonSchema = createInsertSchema(lessons);
export const insertEnrollmentSchema = createInsertSchema(enrollments);
export const insertAchievementSchema = createInsertSchema(achievements);
export const insertUserAchievementSchema = createInsertSchema(userAchievements);
export const insertUserStatsSchema = createInsertSchema(userStats);

// Create types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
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