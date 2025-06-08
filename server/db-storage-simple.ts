import { db } from './db';
import { users, categories, courses, lessons, enrollments, conceptMaps, userKnowledge, conceptDefinitions } from '@shared/schema-simple';
import type { User, InsertUser, Category, InsertCategory, Course, InsertCourse, Lesson, InsertLesson, Enrollment, InsertEnrollment, ConceptMap, InsertConceptMap, UserKnowledge, InsertUserKnowledge, ConceptDefinition, InsertConceptDefinition } from '@shared/schema-simple';
import { eq, and } from 'drizzle-orm';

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
      const result = await db.insert(lessons).values(lessonData).returning();
      console.log('Lesson created successfully:', result[0]);
      return result[0];
    } catch (error) {
      console.error('Error creating lesson:', error);
      throw new Error('Failed to create lesson');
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

  // Concept Map methods
  async getConceptMapByLessonId(lessonId: number): Promise<ConceptMap | undefined> {
    try {
      const result = await db.select().from(conceptMaps).where(eq(conceptMaps.lessonId, lessonId)).limit(1);
      return result[0];
    } catch (error) {
      console.error('Error getting concept map:', error);
      return undefined;
    }
  }

  async createConceptMap(mapData: InsertConceptMap): Promise<ConceptMap> {
    try {
      const result = await db.insert(conceptMaps).values(mapData).returning();
      return result[0];
    } catch (error) {
      console.error('Error creating concept map:', error);
      throw new Error('Failed to create concept map');
    }
  }

  async updateConceptMap(id: number, mapData: Partial<ConceptMap>): Promise<ConceptMap | undefined> {
    try {
      const result = await db.update(conceptMaps)
        .set({ ...mapData, updatedAt: new Date() })
        .where(eq(conceptMaps.id, id))
        .returning();
      return result[0];
    } catch (error) {
      console.error('Error updating concept map:', error);
      return undefined;
    }
  }

  // User Knowledge methods
  async getUserKnowledge(userId: string, lessonId?: number): Promise<UserKnowledge[]> {
    try {
      if (lessonId) {
        const result = await db.select().from(userKnowledge)
          .where(and(eq(userKnowledge.userId, userId), eq(userKnowledge.lessonId, lessonId)));
        return result;
      } else {
        const result = await db.select().from(userKnowledge).where(eq(userKnowledge.userId, userId));
        return result;
      }
    } catch (error) {
      console.error('Error getting user knowledge:', error);
      return [];
    }
  }

  async updateUserKnowledge(userId: string, conceptId: string, lessonId: number, data: Partial<UserKnowledge>): Promise<UserKnowledge> {
    try {
      // Try to update existing record first
      const existing = await db.select().from(userKnowledge)
        .where(and(
          eq(userKnowledge.userId, userId),
          eq(userKnowledge.conceptId, conceptId),
          eq(userKnowledge.lessonId, lessonId)
        )).limit(1);

      if (existing.length > 0) {
        const result = await db.update(userKnowledge)
          .set({ ...data, updatedAt: new Date() })
          .where(eq(userKnowledge.id, existing[0].id))
          .returning();
        return result[0];
      } else {
        // Create new record
        const newData: InsertUserKnowledge = {
          userId,
          conceptId,
          lessonId,
          ...data
        };
        const result = await db.insert(userKnowledge).values(newData).returning();
        return result[0];
      }
    } catch (error) {
      console.error('Error updating user knowledge:', error);
      throw new Error('Failed to update user knowledge');
    }
  }

  // Concept Definition methods
  async getConceptDefinition(conceptId: string): Promise<ConceptDefinition | undefined> {
    try {
      const result = await db.select().from(conceptDefinitions).where(eq(conceptDefinitions.conceptId, conceptId)).limit(1);
      return result[0];
    } catch (error) {
      console.error('Error getting concept definition:', error);
      return undefined;
    }
  }

  async createConceptDefinition(definitionData: InsertConceptDefinition): Promise<ConceptDefinition> {
    try {
      const result = await db.insert(conceptDefinitions).values(definitionData).returning();
      return result[0];
    } catch (error) {
      console.error('Error creating concept definition:', error);
      throw new Error('Failed to create concept definition');
    }
  }

  async getConceptDefinitionsByCategory(category: string): Promise<ConceptDefinition[]> {
    try {
      return await db.select().from(conceptDefinitions).where(eq(conceptDefinitions.category, category));
    } catch (error) {
      console.error('Error getting concept definitions by category:', error);
      return [];
    }
  }
}

export const simpleDbStorage = new SimpleDbStorage();