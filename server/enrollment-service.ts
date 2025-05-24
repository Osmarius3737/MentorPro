import { db } from './db';
import { enrollments, courses, lessons, lessonProgress, users } from '@shared/schema';
import { eq, and, sql } from 'drizzle-orm';
import type { Enrollment, InsertEnrollment, User } from '@shared/schema';

/**
 * EnrollmentService handles all operations related to course enrollments
 */
export class EnrollmentService {
  /**
   * Creates a new enrollment for a user in a course
   */
  async enrollUserInCourse(userId: string, courseId: number): Promise<{ success: boolean; enrollment?: Enrollment; error?: string }> {
    try {
      // Check if user is already enrolled
      const existingEnrollment = await this.getEnrollmentByCourseAndUser(courseId, userId);
      
      if (existingEnrollment) {
        return { 
          success: false, 
          error: 'User is already enrolled in this course' 
        };
      }
      
      // Get the course to verify it exists and check price
      const [course] = await db.select().from(courses).where(eq(courses.id, courseId));
      
      if (!course) {
        return { 
          success: false, 
          error: 'Course not found' 
        };
      }
      
      // Get user to check their currency
      const [user] = await db.select().from(users).where(eq(users.id, userId));
      
      if (!user) {
        return { 
          success: false, 
          error: 'User not found' 
        };
      }
      
      // Check if user has enough currency
      if (user.currency < course.price) {
        return { 
          success: false, 
          error: `Insufficient currency. Required: ${course.price}, Available: ${user.currency}` 
        };
      }
      
      // Begin a transaction
      // First create the enrollment
      const [enrollment] = await db.insert(enrollments)
        .values({
          userId,
          courseId,
          progress: 0,
          completed: false
        })
        .returning();
      
      // Update the course enrollment count
      await db.update(courses)
        .set({ 
          enrollmentCount: course.enrollmentCount + 1
        })
        .where(eq(courses.id, courseId));
      
      // Deduct currency from user
      await db.update(users)
        .set({ 
          currency: user.currency - course.price 
        })
        .where(eq(users.id, userId));
      
      // Get all lessons for the course to create initial progress records
      const courseLessons = await db.select().from(lessons).where(eq(lessons.courseId, courseId));
      
      // Create initial lesson progress records for all lessons
      if (courseLessons.length > 0) {
        const lessonProgressValues = courseLessons.map(lesson => ({
          userId,
          lessonId: lesson.id,
          completed: false
        }));
        
        await db.insert(lessonProgress).values(lessonProgressValues);
      }
      
      return { 
        success: true, 
        enrollment 
      };
    } catch (error) {
      console.error('Error enrolling user in course:', error);
      return { 
        success: false, 
        error: 'Failed to enroll in course' 
      };
    }
  }
  
  /**
   * Gets enrollment by course and user IDs
   */
  async getEnrollmentByCourseAndUser(courseId: number, userId: string): Promise<Enrollment | undefined> {
    const [enrollment] = await db.select()
      .from(enrollments)
      .where(and(
        eq(enrollments.courseId, courseId),
        eq(enrollments.userId, userId)
      ));
    
    return enrollment;
  }
  
  /**
   * Gets all enrollments for a specific user
   */
  async getEnrollmentsByUser(userId: string): Promise<Enrollment[]> {
    return db.select()
      .from(enrollments)
      .where(eq(enrollments.userId, userId));
  }
  
  /**
   * Updates the progress of an enrollment
   */
  async updateEnrollmentProgress(id: number, progress: number): Promise<Enrollment | undefined> {
    try {
      const [updatedEnrollment] = await db.update(enrollments)
        .set({ 
          progress,
          updatedAt: new Date()
        })
        .where(eq(enrollments.id, id))
        .returning();
      
      return updatedEnrollment;
    } catch (error) {
      console.error('Error updating enrollment progress:', error);
      return undefined;
    }
  }
  
  /**
   * Marks an enrollment as completed and rewards the user
   */
  async completeEnrollment(id: number): Promise<Enrollment | undefined> {
    try {
      // First get the enrollment to verify it exists and to get the userId
      const [enrollment] = await db.select()
        .from(enrollments)
        .where(eq(enrollments.id, id));
      
      if (!enrollment) {
        return undefined;
      }
      
      // If already completed, just return it
      if (enrollment.completed) {
        return enrollment;
      }
      
      // Mark as completed
      const [updatedEnrollment] = await db.update(enrollments)
        .set({ 
          completed: true,
          progress: 100,
          updatedAt: new Date()
        })
        .where(eq(enrollments.id, id))
        .returning();
      
      // Reward the user with currency for completing the course
      // Reward amount could be based on course difficulty or other factors
      const rewardAmount = 100; // Default reward
      
      await db.update(users)
        .set({ 
          currency: sql`${users.currency} + ${rewardAmount}` 
        })
        .where(eq(users.id, enrollment.userId));
      
      return updatedEnrollment;
    } catch (error) {
      console.error('Error completing enrollment:', error);
      return undefined;
    }
  }
  
  /**
   * Calculates enrollment progress based on completed lessons
   */
  async calculateEnrollmentProgress(userId: string, courseId: number): Promise<number> {
    try {
      // Get all lessons for the course
      const courseLessons = await db.select()
        .from(lessons)
        .where(eq(lessons.courseId, courseId));
      
      if (courseLessons.length === 0) {
        return 0;
      }
      
      // Get progress for all lessons in this course for this user
      const lessonIds = courseLessons.map(lesson => lesson.id);
      
      // We need to do individual queries if we can't use "in" clause
      let completedCount = 0;
      
      for (const lessonId of lessonIds) {
        const [progress] = await db.select()
          .from(lessonProgress)
          .where(and(
            eq(lessonProgress.lessonId, lessonId),
            eq(lessonProgress.userId, userId),
            eq(lessonProgress.completed, true)
          ));
        
        if (progress) {
          completedCount++;
        }
      }
      
      // Calculate percentage
      const progressPercentage = Math.round((completedCount / courseLessons.length) * 100);
      
      // Update the enrollment progress
      const [enrollment] = await db.select()
        .from(enrollments)
        .where(and(
          eq(enrollments.courseId, courseId),
          eq(enrollments.userId, userId)
        ));
      
      if (enrollment) {
        await this.updateEnrollmentProgress(enrollment.id, progressPercentage);
        
        // If all lessons are completed, mark the enrollment as completed
        if (progressPercentage === 100 && !enrollment.completed) {
          await this.completeEnrollment(enrollment.id);
        }
      }
      
      return progressPercentage;
    } catch (error) {
      console.error('Error calculating enrollment progress:', error);
      return 0;
    }
  }
}

// Export a singleton instance
export const enrollmentService = new EnrollmentService();