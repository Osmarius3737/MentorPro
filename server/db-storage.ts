import { eq, and } from "drizzle-orm";
import { db } from "./db";
import { 
  users, categories, courses, lessons, enrollments, lessonProgress,
  User, Category, Course, Lesson, Enrollment, LessonProgress,
  InsertUser, InsertCategory, InsertCourse, InsertLesson, InsertEnrollment, InsertLessonProgress
} from "@shared/schema";
import { IStorage } from "./storage";
import { PostgresJsDatabase } from "drizzle-orm/postgres-js";

export class DbStorage implements IStorage {
  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email));
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  async updateUser(id: number, user: Partial<User>): Promise<User | undefined> {
    const result = await db.update(users)
      .set(user)
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async updateUserCurrency(id: number, amount: number): Promise<User | undefined> {
    const user = await this.getUser(id);
    if (!user) return undefined;
    
    const newCurrency = user.currency + amount;
    return this.updateUser(id, { currency: newCurrency });
  }

  // Category operations
  async getAllCategories(): Promise<Category[]> {
    return db.select().from(categories);
  }

  async getCategoryById(id: number): Promise<Category | undefined> {
    const result = await db.select().from(categories).where(eq(categories.id, id));
    return result[0];
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const result = await db.insert(categories).values(category).returning();
    return result[0];
  }

  async updateCategoryCount(id: number): Promise<Category | undefined> {
    const category = await this.getCategoryById(id);
    if (!category) return undefined;
    
    const result = await db.update(categories)
      .set({ courseCount: category.courseCount + 1 })
      .where(eq(categories.id, id))
      .returning();
    return result[0];
  }

  // Course operations
  async getAllCourses(published?: boolean): Promise<Course[]> {
    if (published !== undefined) {
      return db.select().from(courses).where(eq(courses.published, published));
    }
    return db.select().from(courses);
  }

  async getCoursesByCategory(categoryId: number, published?: boolean): Promise<Course[]> {
    if (published !== undefined) {
      return db.select()
        .from(courses)
        .where(and(
          eq(courses.categoryId, categoryId),
          eq(courses.published, published)
        ));
    }
    return db.select().from(courses).where(eq(courses.categoryId, categoryId));
  }

  async getCoursesByAuthor(authorId: number): Promise<Course[]> {
    return db.select().from(courses).where(eq(courses.authorId, authorId));
  }

  async getCourseById(id: number): Promise<Course | undefined> {
    const result = await db.select().from(courses).where(eq(courses.id, id));
    return result[0];
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    const result = await db.insert(courses).values(course).returning();
    
    // Update category course count
    await this.updateCategoryCount(course.categoryId);
    
    return result[0];
  }

  async updateCourse(id: number, course: Partial<Course>): Promise<Course | undefined> {
    const result = await db.update(courses)
      .set(course)
      .where(eq(courses.id, id))
      .returning();
    return result[0];
  }

  async deleteCourse(id: number): Promise<boolean> {
    await db.delete(courses).where(eq(courses.id, id));
    return true;
  }

  // Lesson operations
  async getLessonsByCourse(courseId: number): Promise<Lesson[]> {
    return db.select().from(lessons).where(eq(lessons.courseId, courseId));
  }

  async getLessonById(id: number): Promise<Lesson | undefined> {
    const result = await db.select().from(lessons).where(eq(lessons.id, id));
    return result[0];
  }

  async createLesson(lesson: InsertLesson): Promise<Lesson> {
    const result = await db.insert(lessons).values(lesson).returning();
    return result[0];
  }

  async updateLesson(id: number, lesson: Partial<Lesson>): Promise<Lesson | undefined> {
    const result = await db.update(lessons)
      .set(lesson)
      .where(eq(lessons.id, id))
      .returning();
    return result[0];
  }

  async deleteLesson(id: number): Promise<boolean> {
    await db.delete(lessons).where(eq(lessons.id, id));
    return true;
  }

  // Enrollment operations
  async getEnrollmentsByUser(userId: number): Promise<Enrollment[]> {
    return db.select().from(enrollments).where(eq(enrollments.userId, userId));
  }

  async getEnrollmentByCourseAndUser(courseId: number, userId: number): Promise<Enrollment | undefined> {
    const result = await db.select()
      .from(enrollments)
      .where(
        and(
          eq(enrollments.courseId, courseId),
          eq(enrollments.userId, userId)
        )
      );
    return result[0];
  }

  async createEnrollment(enrollment: InsertEnrollment): Promise<Enrollment> {
    const result = await db.insert(enrollments).values(enrollment).returning();
    
    // Update course enrollment count
    const course = await this.getCourseById(enrollment.courseId);
    if (course) {
      await this.updateCourse(course.id, {
        enrollmentCount: course.enrollmentCount + 1
      });
    }
    
    return result[0];
  }

  async updateEnrollmentProgress(id: number, progress: number): Promise<Enrollment | undefined> {
    const result = await db.update(enrollments)
      .set({ 
        progress,
        updatedAt: new Date()
      })
      .where(eq(enrollments.id, id))
      .returning();
    return result[0];
  }

  async completeEnrollment(id: number): Promise<Enrollment | undefined> {
    const result = await db.update(enrollments)
      .set({ 
        completed: true,
        progress: 100,
        updatedAt: new Date()
      })
      .where(eq(enrollments.id, id))
      .returning();
    return result[0];
  }

  // Lesson Progress operations
  async getLessonProgressByUser(userId: number, lessonId: number): Promise<LessonProgress | undefined> {
    const result = await db.select()
      .from(lessonProgress)
      .where(
        and(
          eq(lessonProgress.userId, userId),
          eq(lessonProgress.lessonId, lessonId)
        )
      );
    return result[0];
  }

  async createLessonProgress(progress: InsertLessonProgress): Promise<LessonProgress> {
    const result = await db.insert(lessonProgress).values(progress).returning();
    return result[0];
  }

  async updateLessonProgress(id: number, completed: boolean, rating?: number): Promise<LessonProgress | undefined> {
    const updates: Partial<LessonProgress> = { 
      completed,
      updatedAt: new Date()
    };
    
    if (rating !== undefined) {
      updates.rating = rating;
    }
    
    const result = await db.update(lessonProgress)
      .set(updates)
      .where(eq(lessonProgress.id, id))
      .returning();
    return result[0];
  }
}