import { db } from './db-new';
import { users, categories, courses, lessons, enrollments } from '@shared/schema-simple';
import type { User, InsertUser, Category, InsertCategory, Course, InsertCourse, Lesson, InsertLesson, Enrollment, InsertEnrollment } from '@shared/schema-simple';
import { eq } from 'drizzle-orm';

export class SimpleDbStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    try {
      const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
      return result[0];
    } catch (error) {
      console.error('Error getting user:', error);
      return undefined;
    }
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    try {
      const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
      return result[0];
    } catch (error) {
      console.error('Error getting user by email:', error);
      return undefined;
    }
  }

  async createUser(userData: InsertUser): Promise<User> {
    try {
      const result = await db.insert(users).values(userData).returning();
      return result[0];
    } catch (error) {
      console.error('Error creating user:', error);
      throw new Error('Failed to create user');
    }
  }

  async updateUserPassword(id: string, hashedPassword: string): Promise<User | undefined> {
    try {
      const result = await db.update(users)
        .set({ password: hashedPassword, updatedAt: new Date() })
        .where(eq(users.id, id))
        .returning();
      return result[0];
    } catch (error) {
      console.error('Error updating user password:', error);
      return undefined;
    }
  }

  // Category methods
  async getAllCategories(): Promise<Category[]> {
    try {
      return await db.select().from(categories);
    } catch (error) {
      console.error('Error getting categories:', error);
      throw new Error('Failed to fetch categories');
    }
  }

  async getCategoryById(id: number): Promise<Category | undefined> {
    try {
      const result = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
      return result[0];
    } catch (error) {
      console.error('Error getting category by id:', error);
      return undefined;
    }
  }

  async createCategory(categoryData: InsertCategory): Promise<Category> {
    try {
      const result = await db.insert(categories).values(categoryData).returning();
      return result[0];
    } catch (error) {
      console.error('Error creating category:', error);
      throw new Error('Failed to create category');
    }
  }

  // Course methods
  async getAllCourses(): Promise<Course[]> {
    try {
      return await db.select().from(courses);
    } catch (error) {
      console.error('Error getting courses:', error);
      throw new Error('Failed to fetch courses');
    }
  }

  async getCourseById(id: number): Promise<Course | undefined> {
    try {
      const result = await db.select().from(courses).where(eq(courses.id, id)).limit(1);
      return result[0];
    } catch (error) {
      console.error('Error getting course by id:', error);
      return undefined;
    }
  }

  async getCoursesByAuthor(authorId: string): Promise<Course[]> {
    try {
      return await db.select().from(courses).where(eq(courses.authorId, authorId));
    } catch (error) {
      console.error('Error getting courses by author:', error);
      return [];
    }
  }

  async createCourse(courseData: InsertCourse): Promise<Course> {
    try {
      console.log('Creating course with data:', courseData);

      const result = await db.insert(courses).values(courseData).returning();

      if (!result || result.length === 0) {
        throw new Error('Failed to create course - no result returned');
      }

      console.log('Course created successfully:', result[0]);
      return result[0];
    } catch (error) {
      console.error('Error creating course:', error);
      throw new Error('Failed to create course');
    }
  }

  async updateCourse(id: number, courseData: Partial<Course>): Promise<Course | undefined> {
    try {
      const result = await db.update(courses)
        .set({ ...courseData, updatedAt: new Date() })
        .where(eq(courses.id, id))
        .returning();
      return result[0];
    } catch (error) {
      console.error('Error updating course:', error);
      return undefined;
    }
  }

  async deleteCourse(id: number): Promise<boolean> {
    try {
      // First delete associated lessons
      await db.delete(lessons).where(eq(lessons.courseId, id));

      // Then delete the course
      const result = await db.delete(courses).where(eq(courses.id, id));
      return true;
    } catch (error) {
      console.error('Error deleting course:', error);
      return false;
    }
  }

  // Lesson methods
  async getLessonsByCourse(courseId: number): Promise<Lesson[]> {
    try {
      return await db.select().from(lessons).where(eq(lessons.courseId, courseId));
    } catch (error) {
      console.error('Error getting lessons by course:', error);
      return [];
    }
  }

  async getLessonById(id: number): Promise<Lesson | undefined> {
    try {
      const result = await db.select().from(lessons).where(eq(lessons.id, id)).limit(1);
      return result[0];
    } catch (error) {
      console.error('Error getting lesson by id:', error);
      return undefined;
    }
  }

  async createLesson(lessonData: InsertLesson): Promise<Lesson> {
    try {
      console.log('Creating lesson with data:', lessonData);
      
      // Validate the data structure
      const validatedData = {
        courseId: lessonData.courseId,
        title: lessonData.title,
        content: lessonData.content,
        lessonOrder: lessonData.lessonOrder || 0,
        icon: lessonData.icon || 'book'
      };
      
      console.log('Validated lesson data for insertion:', validatedData);
      
      const result = await db.insert(lessons).values(validatedData).returning();
      console.log('Lesson created successfully:', result[0]);
      return result[0];
    } catch (error) {
      console.error('Error creating lesson - detailed error:', error);
      console.error('Error message:', error?.message);
      console.error('Error code:', error?.code);
      throw new Error(`Failed to create lesson: ${error?.message || 'Unknown error'}`);
    }
  }

  async updateLesson(id: number, lessonData: Partial<Lesson>): Promise<Lesson | undefined> {
    try {
      const result = await db.update(lessons)
        .set({ ...lessonData, updatedAt: new Date() })
        .where(eq(lessons.id, id))
        .returning();
      return result[0];
    } catch (error) {
      console.error('Error updating lesson:', error);
      return undefined;
    }
  }

  async deleteLesson(id: number): Promise<boolean> {
    try {
      await db.delete(lessons).where(eq(lessons.id, id));
      return true;
    } catch (error) {
      console.error('Error deleting lesson:', error);
      return false;
    }
  }

  // Enrollment methods
  async getUserEnrollments(userId: string): Promise<any[]> {
    try {
      const result = await db.select({
        id: enrollments.id,
        userId: enrollments.userId,
        courseId: enrollments.courseId,
        progress: enrollments.progress,
        completed: enrollments.completed,
        createdAt: enrollments.createdAt,
        updatedAt: enrollments.updatedAt
      }).from(enrollments).where(eq(enrollments.userId, userId));

      return result;
    } catch (error) {
      console.error('Error getting user enrollments:', error);
      return [];
    }
  }

  async createEnrollment(userId: string, courseId: number): Promise<Enrollment> {
    try {
      const enrollmentData: InsertEnrollment = {
        userId,
        courseId,
        progress: 0,
        completed: false
      };

      const result = await db.insert(enrollments).values(enrollmentData).returning();
      return result[0];
    } catch (error) {
      console.error('Error creating enrollment:', error);
      throw new Error('Failed to create enrollment');
    }
  }

  async deleteEnrollment(userId: string, courseId: number): Promise<boolean> {
    try {
      const result = await db.delete(enrollments)
        .where(eq(enrollments.userId, userId) && eq(enrollments.courseId, courseId));
      return true;
    } catch (error) {
      console.error('Error deleting enrollment:', error);
      return false;
    }
  }
}

export const simpleDbStorage = new SimpleDbStorage();