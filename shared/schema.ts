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
  isPublic: boolean("is_public").notNull().default(true),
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

// Mentor Note System - Notebooks (like OneNote notebooks)
export const notebooks = pgTable("notebooks", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  courseId: integer("course_id").references(() => courses.id), // Optional link to course
  title: text("title").notNull(),
  description: text("description"),
  coverImage: text("cover_image"),
  colorTheme: text("color_theme").notNull().default("blue"),
  tags: text("tags").array().default([]),
  totalPages: integer("total_pages").notNull().default(0),
  completedPages: integer("completed_pages").notNull().default(0),
  timeSpent: integer("time_spent").notNull().default(0), // in minutes
  isArchived: boolean("is_archived").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Notebook sections (like OneNote sections)
export const notebookSections = pgTable("notebook_sections", {
  id: serial("id").primaryKey(),
  notebookId: integer("notebook_id").notNull().references(() => notebooks.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  orderIndex: integer("order_index").notNull().default(0),
  color: text("color").notNull().default("gray"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Note pages (actual content)
export const notePages = pgTable("note_pages", {
  id: serial("id").primaryKey(),
  sectionId: integer("section_id").notNull().references(() => notebookSections.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  content: jsonb("content").notNull().default({}), // Rich text content as JSON blocks
  summary: text("summary"), // AI-generated summary
  wordCount: integer("word_count").notNull().default(0),
  isCompleted: boolean("is_completed").notNull().default(false),
  hasFlashcards: boolean("has_flashcards").notNull().default(false),
  hasQuiz: boolean("has_quiz").notNull().default(false),
  orderIndex: integer("order_index").notNull().default(0),
  lastOpened: timestamp("last_opened"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Learning reflections/journal entries (Goodreads style)
export const learningReflections = pgTable("learning_reflections", {
  id: serial("id").primaryKey(),
  notebookId: integer("notebook_id").notNull().references(() => notebooks.id, { onDelete: "cascade" }),
  pageId: integer("page_id").references(() => notePages.id, { onDelete: "cascade" }), // Optional link to specific page
  reflectionType: text("reflection_type").notNull().default("general"), // general, struggle, success, question
  title: text("title").notNull(),
  content: text("content").notNull(),
  mood: text("mood"), // happy, frustrated, confident, confused, etc.
  timeSpent: integer("time_spent"), // minutes spent on this reflection
  tags: text("tags").array().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Note page embeds (images, videos, files)
export const notePageEmbeds = pgTable("note_page_embeds", {
  id: serial("id").primaryKey(),
  pageId: integer("page_id").notNull().references(() => notePages.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // image, video, pdf, link, audio
  url: text("url").notNull(),
  title: text("title"),
  description: text("description"),
  metadata: jsonb("metadata").default({}), // size, duration, etc.
  orderIndex: integer("order_index").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Concept links (backlinks and connections between notes)
export const noteConcepts = pgTable("note_concepts", {
  id: serial("id").primaryKey(),
  fromPageId: integer("from_page_id").notNull().references(() => notePages.id, { onDelete: "cascade" }),
  toPageId: integer("to_page_id").notNull().references(() => notePages.id, { onDelete: "cascade" }),
  conceptName: text("concept_name").notNull(),
  linkType: text("link_type").notNull().default("related"), // related, prerequisite, follows
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => ({
  pk: primaryKey(t.fromPageId, t.toPageId, t.conceptName),
}));

// Zod schemas for insertions
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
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

// Mentor Note Zod schemas
export const insertNotebookSchema = createInsertSchema(notebooks).omit({
  id: true,
  totalPages: true,
  completedPages: true,
  timeSpent: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNotebookSectionSchema = createInsertSchema(notebookSections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNotePageSchema = createInsertSchema(notePages).omit({
  id: true,
  wordCount: true,
  createdAt: true,
  updatedAt: true,
});

export const insertLearningReflectionSchema = createInsertSchema(learningReflections).omit({
  id: true,
  createdAt: true,
});

export const insertNotePageEmbedSchema = createInsertSchema(notePageEmbeds).omit({
  id: true,
  createdAt: true,
});

// Type exports
export type SelectNotebook = typeof notebooks.$inferSelect;
export type InsertNotebook = z.infer<typeof insertNotebookSchema>;
export type SelectNotebookSection = typeof notebookSections.$inferSelect;
export type InsertNotebookSection = z.infer<typeof insertNotebookSectionSchema>;
export type SelectNotePage = typeof notePages.$inferSelect;
export type InsertNotePage = z.infer<typeof insertNotePageSchema>;
export type SelectLearningReflection = typeof learningReflections.$inferSelect;
export type InsertLearningReflection = z.infer<typeof insertLearningReflectionSchema>;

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

export const insertCourseFlashcardSchema = createInsertSchema(courseFlashcards).omit({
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