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

// Simple courses table without problematic columns
export const courses = pgTable('courses', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  categoryId: integer('category_id').notNull().references(() => categories.id),
  authorId: varchar('author_id', { length: 255 }).notNull(),
  published: boolean('published').notNull().default(false),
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
  lessonOrder: integer("lesson_order").notNull(),
  icon: text("icon").default("book"),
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

// Concept Maps - stores the knowledge maps for lessons
export const conceptMaps = pgTable("concept_maps", {
  id: serial("id").primaryKey(),
  lessonId: integer("lesson_id").notNull().references(() => lessons.id, { onDelete: 'cascade' }),
  title: text("title").notNull(),
  description: text("description"),
  nodes: json("nodes").notNull(), // Array of concept nodes
  edges: json("edges").notNull(), // Array of relationships between concepts
  metadata: json("metadata"), // Additional map metadata
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// User Knowledge Tracking - tracks what concepts users have learned
export const userKnowledge = pgTable("user_knowledge", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  conceptId: text("concept_id").notNull(), // Unique identifier for the concept
  lessonId: integer("lesson_id").notNull().references(() => lessons.id, { onDelete: 'cascade' }),
  status: varchar("status", { length: 20 }).notNull().default('new'), // 'new', 'learning', 'known', 'review'
  confidence: integer("confidence").notNull().default(0), // 0-100 confidence level
  lastReviewed: timestamp("last_reviewed"),
  reviewCount: integer("review_count").notNull().default(0),
  addedToSrs: boolean("added_to_srs").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Concept Definitions - stores definitions and explanations for concepts
export const conceptDefinitions = pgTable("concept_definitions", {
  id: serial("id").primaryKey(),
  conceptId: text("concept_id").notNull().unique(),
  name: text("name").notNull(),
  definition: text("definition").notNull(),
  analogies: json("analogies"), // Array of analogies/examples
  relatedConcepts: json("related_concepts"), // Array of related concept IDs
  difficulty: integer("difficulty").notNull().default(1), // 1-5 difficulty level
  category: text("category"), // Subject category
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Create insert schemas
export const insertUserSchema = createInsertSchema(users);
export const insertCategorySchema = createInsertSchema(categories);
export const insertCourseSchema = createInsertSchema(courses);
export const insertLessonSchema = createInsertSchema(lessons);
export const insertEnrollmentSchema = createInsertSchema(enrollments);
export const insertConceptMapSchema = createInsertSchema(conceptMaps);
export const insertUserKnowledgeSchema = createInsertSchema(userKnowledge);
export const insertConceptDefinitionSchema = createInsertSchema(conceptDefinitions);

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
export type ConceptMap = typeof conceptMaps.$inferSelect;
export type InsertConceptMap = z.infer<typeof insertConceptMapSchema>;
export type UserKnowledge = typeof userKnowledge.$inferSelect;
export type InsertUserKnowledge = z.infer<typeof insertUserKnowledgeSchema>;
export type ConceptDefinition = typeof conceptDefinitions.$inferSelect;
export type InsertConceptDefinition = z.infer<typeof insertConceptDefinitionSchema>;