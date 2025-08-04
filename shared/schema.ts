import { 
  pgTable, 
  text, 
  serial, 
  integer, 
  boolean, 
  timestamp, 
  json, 
  varchar, 
  jsonb, 
  index,
  primaryKey
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table - updated with password field for local auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: text("email").unique(),
  password: text("password"), // Added for username/password auth
  firstName: text("first_name"),
  lastName: text("last_name"),
  profileImageUrl: text("profile_image_url"),
  displayName: text("display_name"),
  bio: text("bio"),
  avatar: text("avatar"),
  currency: integer("currency").notNull().default(0),
  credits: integer("credits").notNull().default(0),
  isPublic: boolean("is_public").notNull().default(true),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Categories table
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
  courseCount: integer("course_count").notNull().default(0),
});

// Courses table
export const courses = pgTable('courses', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  categoryId: integer('category_id').notNull().references(() => categories.id),
  authorId: varchar('author_id', { length: 255 }).notNull(),
  price: integer('price').notNull().default(0),
  estimatedTime: varchar('estimated_time', { length: 100 }),
  thumbnail: text('thumbnail'),
  published: boolean('published').notNull().default(false),

  rating: integer('rating').notNull().default(0),
  enrollmentCount: integer('enrollment_count').notNull().default(0),
  hashtags: text('hashtags').array().default([]),
  lessonTheme: varchar('lesson_theme', { length: 50 }).default('standard'),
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

// Course versions table for tracking changes
export const courseVersions = pgTable("course_versions", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull().references(() => courses.id),
  version: integer("version").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  thumbnail: text("thumbnail"),
  categoryId: integer("category_id").notNull(),
  price: integer("price").notNull().default(0),
  published: boolean("published").notNull().default(false),
  estimatedTime: text("estimated_time"),
  hashtags: text("hashtags").array().default([]),
  lessonTheme: text("lesson_theme").default('standard'),
  changes: jsonb("changes"), // JSON describing what changed
  changeNote: text("change_note"), // User-provided description of changes
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Lesson versions table for tracking changes
export const lessonVersions = pgTable("lesson_versions", {
  id: serial("id").primaryKey(),
  lessonId: integer("lesson_id").notNull().references(() => lessons.id),
  version: integer("version").notNull(),
  title: text("title").notNull(),
  content: json("content").notNull(),
  order: integer("order").notNull(),
  hashtags: text("hashtags").array().default([]),
  changes: jsonb("changes"), // JSON describing what changed
  changeNote: text("change_note"), // User-provided description of changes
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Media files table
export const mediaFiles = pgTable("media_files", {
  id: serial("id").primaryKey(),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull(), // in bytes
  url: text("url").notNull(),
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id),
  courseId: integer("course_id").references(() => courses.id), // Optional: associate with specific course
  lessonId: integer("lesson_id").references(() => lessons.id), // Optional: associate with specific lesson
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Enrollments table
export const enrollments = pgTable("enrollments", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  courseId: integer("course_id").notNull().references(() => courses.id),
  progress: integer("progress").notNull().default(0),
  completed: boolean("completed").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Lesson Progress table
export const lessonProgress = pgTable("lesson_progress", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  lessonId: integer("lesson_id").notNull().references(() => lessons.id),
  completed: boolean("completed").notNull().default(false),
  rating: integer("rating"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Community posts table for social learning
export const communityPosts = pgTable("community_posts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  content: text("content").notNull(),
  courseId: integer("course_id").references(() => courses.id),
  categoryId: integer("category_id").references(() => categories.id),
  type: text("type").notNull().default("question"), // question, resource, discussion
  upvotes: integer("upvotes").notNull().default(0),
  views: integer("views").notNull().default(0),
  isPinned: boolean("is_pinned").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Community comments table
export const communityComments = pgTable("community_comments", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull().references(() => communityPosts.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  upvotes: integer("upvotes").notNull().default(0),
  isAcceptedAnswer: boolean("is_accepted_answer").notNull().default(false),
  // This needs to be added after table creation to avoid circular dependency
  parentId: integer("parent_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Post tags for better categorization
export const communityTags = pgTable("community_tags", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description"),
  color: text("color").notNull().default("gray"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Junction table for post-tag relationships
export const communityPostTags = pgTable("community_post_tags", {
  postId: integer("post_id").notNull().references(() => communityPosts.id),
  tagId: integer("tag_id").notNull().references(() => communityTags.id),
}, (t) => ({
  pk: primaryKey(t.postId, t.tagId),
}));

// User interactions with posts (upvotes, saves, etc.)
export const communityPostInteractions = pgTable("community_post_interactions", {
  userId: varchar("user_id").notNull().references(() => users.id),
  postId: integer("post_id").notNull().references(() => communityPosts.id),
  type: text("type").notNull(), // upvote, save, report
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => ({
  pk: primaryKey(t.userId, t.postId, t.type),
}));

// User interactions with comments
export const communityCommentInteractions = pgTable("community_comment_interactions", {
  userId: varchar("user_id").notNull().references(() => users.id),
  commentId: integer("comment_id").notNull().references(() => communityComments.id),
  type: text("type").notNull(), // upvote, report
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => ({
  pk: primaryKey(t.userId, t.commentId, t.type),
}));

// Personal course notes table
export const courseNotes = pgTable("course_notes", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  courseId: integer("course_id").notNull().references(() => courses.id),
  title: text("title").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Personal course flashcards table
export const courseFlashcards = pgTable("course_flashcards", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  courseId: integer("course_id").notNull().references(() => courses.id),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  difficulty: integer("difficulty").notNull().default(1), // 1-5
  reviewCount: integer("review_count").notNull().default(0),
  lastReviewed: timestamp("last_reviewed"),
  nextReview: timestamp("next_review"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Purchases table for tracking payments
export const purchases = pgTable("purchases", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  courseId: integer("course_id").notNull().references(() => courses.id),
  stripePaymentIntentId: text("stripe_payment_intent_id").notNull(),
  amount: integer("amount").notNull(), // Amount in cents
  currency: text("currency").notNull().default("usd"),
  status: text("status").notNull(), // succeeded, pending, failed
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Credit transactions table for tracking AI operations
export const creditTransactions = pgTable("credit_transactions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  operationType: text("operation_type").notNull(), // flashcard, quiz, text, lesson
  aiModel: text("ai_model").notNull(), // gpt-3.5-turbo, gpt-4-turbo, gpt-4
  tokensUsed: integer("tokens_used").notNull(),
  creditsCost: integer("credits_cost").notNull(),
  contentGenerated: json("content_generated"), // Store the generated content
  description: text("description"), // Human readable description
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Credit purchases table for tracking credit package purchases
export const creditPurchases = pgTable("credit_purchases", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  packageId: text("package_id").notNull(), // 500-credits, 1200-credits, etc.
  creditsAmount: integer("credits_amount").notNull(),
  priceUsd: integer("price_usd").notNull(), // Price in cents
  stripePaymentIntentId: text("stripe_payment_intent_id").notNull(),
  status: text("status").notNull(), // succeeded, pending, failed
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Mentor Notes - główna tabela do przechowywania notatek użytkowników
export const mentorNotes = pgTable("mentor_notes", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  originalFileName: text("original_file_name"), // Nazwa oryginalnego pliku
  fileType: text("file_type").notNull(), // pdf, doc, docx, txt, image, etc.
  fileSize: integer("file_size"), // Rozmiar pliku w bajtach
  filePath: text("file_path"), // Ścieżka do zapisanego pliku
  
  // Przetworzone treści
  extractedText: text("extracted_text"), // Tekst wyciągnięty z pliku (OCR/parser)
  processedContent: jsonb("processed_content"), // Struktura treści po przetworzeniu AI
  
  // Metadane
  processingStatus: text("processing_status").notNull().default("pending"), // pending, processing, completed, failed
  processingError: text("processing_error"), // Ewentualne błędy przetwarzania
  
  // Opcje udostępniania
  isPublic: boolean("is_public").notNull().default(false),
  isSharedWithCommunity: boolean("is_shared_with_community").notNull().default(false),
  
  // Tagi i kategoryzacja
  tags: text("tags").array().default([]),
  subject: text("subject"), // Przedmiot/dziedzina
  difficulty: text("difficulty").default("intermediate"), // beginner, intermediate, advanced
  language: text("language").default("pl"), // Język notatek
  
  // Statystyki
  viewCount: integer("view_count").notNull().default(0),
  downloadCount: integer("download_count").notNull().default(0),
  convertedToCoursesCount: integer("converted_to_courses_count").notNull().default(0),
  
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Tabela konwersji notatek na kursy
export const noteToCourseMappings = pgTable("note_to_course_mappings", {
  id: serial("id").primaryKey(),
  noteId: integer("note_id").notNull().references(() => mentorNotes.id),
  courseId: integer("course_id").notNull().references(() => courses.id),
  conversionType: text("conversion_type").notNull(), // auto, manual, hybrid
  conversionSettings: jsonb("conversion_settings"), // Ustawienia konwersji (liczba sekcji, rodzaj treści, etc.)
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Tabela ocen i komentarzy do notatek
export const noteReviews = pgTable("note_reviews", {
  id: serial("id").primaryKey(),
  noteId: integer("note_id").notNull().references(() => mentorNotes.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  rating: integer("rating").notNull(), // 1-5
  comment: text("comment"),
  isHelpful: boolean("is_helpful").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Tabela ulubionych notatek
export const userFavoriteNotes = pgTable("user_favorite_notes", {
  userId: varchar("user_id").notNull().references(() => users.id),
  noteId: integer("note_id").notNull().references(() => mentorNotes.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => ({
  pk: primaryKey(t.userId, t.noteId),
}));

// Course ratings and reviews for enrolled users
export const courseReviews = pgTable("course_reviews", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  courseId: integer("course_id").notNull().references(() => courses.id),
  rating: integer("rating").notNull(), // 1-5 stars
  review: text("review"),
  isRecommended: boolean("is_recommended").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// User achievements and badges
export const userAchievements = pgTable("user_achievements", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  courseId: integer("course_id").references(() => courses.id),
  achievementType: text("achievement_type").notNull(), // streak, completion, perfect_score, etc.
  achievementValue: integer("achievement_value"), // days for streak, score for perfect, etc.
  title: text("title").notNull(),
  description: text("description").notNull(),
  badgeIcon: text("badge_icon").notNull(),
  badgeColor: text("badge_color").notNull(),
  earnedAt: timestamp("earned_at").notNull().defaultNow(),
});

// User study streaks and statistics
export const userStudyStats = pgTable("user_study_stats", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  courseId: integer("course_id").notNull().references(() => courses.id),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  totalStudyDays: integer("total_study_days").notNull().default(0),
  totalLessonsCompleted: integer("total_lessons_completed").notNull().default(0),
  totalQuizzesCompleted: integer("total_quizzes_completed").notNull().default(0),
  averageScore: integer("average_score").notNull().default(0),
  lastStudyDate: timestamp("last_study_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Course feedback to author from enrolled users
export const courseFeedback = pgTable("course_feedback", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  courseId: integer("course_id").notNull().references(() => courses.id),
  feedbackType: text("feedback_type").notNull(), // suggestion, bug_report, content_request
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  priority: text("priority").notNull().default("medium"), // low, medium, high
  status: text("status").notNull().default("open"), // open, in_progress, resolved
  authorResponse: text("author_response"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Spaced repetition schedule for vocabulary/concepts
export const spacedRepetitionItems = pgTable("spaced_repetition_items", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  courseId: integer("course_id").notNull().references(() => courses.id),
  lessonId: integer("lesson_id").references(() => lessons.id),
  itemType: text("item_type").notNull(), // word, concept, quiz_question
  itemData: jsonb("item_data").notNull(), // stores the actual content
  easeFactor: integer("ease_factor").notNull().default(250), // SM-2 algorithm
  interval: integer("interval").notNull().default(1), // days
  repetitions: integer("repetitions").notNull().default(0),
  nextReview: timestamp("next_review").notNull(),
  lastReviewed: timestamp("last_reviewed"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Zod schemas for insertions
export const insertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

// Schema for user updates with password optional
export const upsertUserSchema = z.object({
  id: z.string(),
  email: z.string().email().nullable(),
  password: z.string().optional(),
  firstName: z.string().nullable(),
  lastName: z.string().nullable(),
  profileImageUrl: z.string().nullable(),
  displayName: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  avatar: z.string().nullable().optional(),
  currency: z.number().optional(),
  isPublic: z.boolean().optional(),
  createdAt: z.string().or(z.date()).optional(),
  updatedAt: z.string().or(z.date()).optional(),
});

// Schema for login
export const loginSchema = z.object({
  email: z.string().email({
    message: "Please enter a valid email address",
  }),
  password: z.string().min(6, {
    message: "Password must be at least 6 characters",
  }),
});

// Schema for registration
export const registerSchema = z.object({
  email: z.string().email({
    message: "Please enter a valid email address",
  }),
  password: z.string().min(6, {
    message: "Password must be at least 6 characters",
  }),
  firstName: z.string().min(1, {
    message: "First name is required",
  }),
  lastName: z.string().min(1, {
    message: "Last name is required",
  }),
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
  courseCount: true,
});

export const insertCourseSchema = createInsertSchema(courses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  enrollmentCount: true,
  rating: true,
});

export const insertLessonSchema = createInsertSchema(lessons).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCourseVersionSchema = createInsertSchema(courseVersions).omit({
  id: true,
  createdAt: true,
});

export const insertLessonVersionSchema = createInsertSchema(lessonVersions).omit({
  id: true,
  createdAt: true,
});

export const insertMediaFileSchema = createInsertSchema(mediaFiles).omit({
  id: true,
  createdAt: true,
});

export const insertEnrollmentSchema = createInsertSchema(enrollments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  progress: true,
  completed: true,
});

export const insertLessonProgressSchema = createInsertSchema(lessonProgress).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Community schemas
export const insertCommunityPostSchema = createInsertSchema(communityPosts).omit({
  id: true,
  upvotes: true,
  views: true,
  isPinned: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCommunityCommentSchema = createInsertSchema(communityComments).omit({
  id: true,
  upvotes: true,
  isAcceptedAnswer: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCommunityTagSchema = createInsertSchema(communityTags).omit({
  id: true,
  createdAt: true,
});

export const insertCommunityPostTagSchema = createInsertSchema(communityPostTags);

export const insertCommunityPostInteractionSchema = createInsertSchema(communityPostInteractions).omit({
  createdAt: true,
});

export const insertCommunityCommentInteractionSchema = createInsertSchema(communityCommentInteractions).omit({
  createdAt: true,
});

export const insertCourseNoteSchema = createInsertSchema(courseNotes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Mentor Notes schemas
export const insertMentorNoteSchema = createInsertSchema(mentorNotes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  processingStatus: true,
  viewCount: true,
  downloadCount: true,
  convertedToCoursesCount: true,
});

export const insertNoteToCourseMappingSchema = createInsertSchema(noteToCourseMappings).omit({
  id: true,
  createdAt: true,
});

export const insertNoteReviewSchema = createInsertSchema(noteReviews).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserFavoriteNoteSchema = createInsertSchema(userFavoriteNotes).omit({
  createdAt: true,
});

// New schemas for enrolled course features
export const insertCourseReviewSchema = createInsertSchema(courseReviews).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserAchievementSchema = createInsertSchema(userAchievements).omit({
  id: true,
  earnedAt: true,
});

export const insertUserStudyStatsSchema = createInsertSchema(userStudyStats).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCourseFeedbackSchema = createInsertSchema(courseFeedback).omit({
  id: true,
  status: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSpacedRepetitionItemSchema = createInsertSchema(spacedRepetitionItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Typy TypeScript
export type MentorNote = typeof mentorNotes.$inferSelect;
export type InsertMentorNote = z.infer<typeof insertMentorNoteSchema>;
export type NoteToCourseMappingType = typeof noteToCourseMappings.$inferSelect;
export type InsertNoteToCourseMappingType = z.infer<typeof insertNoteToCourseMappingSchema>;
export type NoteReview = typeof noteReviews.$inferSelect;
export type InsertNoteReview = z.infer<typeof insertNoteReviewSchema>;

export const insertCourseFlashcardSchema = createInsertSchema(courseFlashcards).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPurchaseSchema = createInsertSchema(purchases).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types for exports
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type LoginData = z.infer<typeof loginSchema>;
export type RegisterData = z.infer<typeof registerSchema>;

export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;

export type Course = typeof courses.$inferSelect;
export type InsertCourse = z.infer<typeof insertCourseSchema>;

export type Lesson = typeof lessons.$inferSelect;
export type InsertLesson = z.infer<typeof insertLessonSchema>;

export type CourseVersion = typeof courseVersions.$inferSelect;
export type InsertCourseVersion = z.infer<typeof insertCourseVersionSchema>;

export type LessonVersion = typeof lessonVersions.$inferSelect;
export type InsertLessonVersion = z.infer<typeof insertLessonVersionSchema>;

export type MediaFile = typeof mediaFiles.$inferSelect;
export type InsertMediaFile = z.infer<typeof insertMediaFileSchema>;

export type Enrollment = typeof enrollments.$inferSelect;
export type InsertEnrollment = z.infer<typeof insertEnrollmentSchema>;

export type LessonProgress = typeof lessonProgress.$inferSelect;
export type InsertLessonProgress = z.infer<typeof insertLessonProgressSchema>;

export type CommunityPost = typeof communityPosts.$inferSelect;
export type InsertCommunityPost = z.infer<typeof insertCommunityPostSchema>;

export type CommunityComment = typeof communityComments.$inferSelect;
export type InsertCommunityComment = z.infer<typeof insertCommunityCommentSchema>;

export type CommunityTag = typeof communityTags.$inferSelect;
export type InsertCommunityTag = z.infer<typeof insertCommunityTagSchema>;

export type CommunityPostTag = typeof communityPostTags.$inferSelect;
export type InsertCommunityPostTag = z.infer<typeof insertCommunityPostTagSchema>;

export type CommunityPostInteraction = typeof communityPostInteractions.$inferSelect;
export type InsertCommunityPostInteraction = z.infer<typeof insertCommunityPostInteractionSchema>;

export type CommunityCommentInteraction = typeof communityCommentInteractions.$inferSelect;
export type InsertCommunityCommentInteraction = z.infer<typeof insertCommunityCommentInteractionSchema>;

export type CourseNote = typeof courseNotes.$inferSelect;
export type InsertCourseNote = z.infer<typeof insertCourseNoteSchema>;

export type CourseFlashcard = typeof courseFlashcards.$inferSelect;
export type InsertCourseFlashcard = z.infer<typeof insertCourseFlashcardSchema>;

export type Purchase = typeof purchases.$inferSelect;
export type InsertPurchase = z.infer<typeof insertPurchaseSchema>;