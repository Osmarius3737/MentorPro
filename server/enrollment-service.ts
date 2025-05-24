import { db } from './db';
import { storage } from './storage';
import { eq, and } from 'drizzle-orm';
import { 
  enrollments, 
  courses, 
  lessonProgress, 
  lessons, 
  type Enrollment,
  type InsertEnrollment
} from '@shared/schema';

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
      const existingEnrollment = await storage.getEnrollmentByCourseAndUser(courseId, userId);
      
      if (existingEnrollment) {
        return { 
          success: false, 
          error: 'User is already enrolled in this course'
        };
      }
      
      // Get course to check details (like price)
      const course = await storage.getCourseById(courseId);
      if (!course) {
        return { 
          success: false, 
          error: 'Course not found'
        };
      }
      
      // Get user to check currency
      const user = await storage.getUser(userId);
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
          error: `Insufficient currency. You need ${course.price} but have ${user.currency}`
        };
      }
      
      // Create transaction for enrollment and currency deduction
      // This would be a proper transaction in a real-world scenario
      // Deduct currency from user
      await storage.updateUserCurrency(userId, -course.price);
      
      // Create enrollment
      const enrollmentData: InsertEnrollment = {
        userId,
        courseId
      };
      
      const enrollment = await storage.createEnrollment(enrollmentData);
      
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
    return storage.getEnrollmentByCourseAndUser(courseId, userId);
  }
  
  /**
   * Gets all enrollments for a specific user
   */
  async getEnrollmentsByUser(userId: string): Promise<Enrollment[]> {
    return storage.getEnrollmentsByUser(userId);
  }
  
  /**
   * Updates the progress of an enrollment
   */
  async updateEnrollmentProgress(id: number, progress: number): Promise<Enrollment | undefined> {
    return storage.updateEnrollmentProgress(id, progress);
  }
  
  /**
   * Marks an enrollment as completed and rewards the user
   */
  async completeEnrollment(id: number): Promise<Enrollment | undefined> {
    // First get the enrollment
    const enrollment = await db.query.enrollments.findFirst({
      where: eq(enrollments.id, id)
    });
    
    if (!enrollment) {
      return undefined;
    }
    
    // Only update if not already completed
    if (enrollment.completed) {
      return enrollment;
    }
    
    // Mark as completed
    const updatedEnrollment = await storage.completeEnrollment(id);
    
    if (updatedEnrollment) {
      // Reward user with some currency for completing course
      // Get course details to determine reward amount
      const course = await storage.getCourseById(enrollment.courseId);
      if (course) {
        // Give the user 25% of the course cost as reward
        const rewardAmount = Math.round(course.price * 0.25);
        await storage.updateUserCurrency(enrollment.userId, rewardAmount);
      }
    }
    
    return updatedEnrollment;
  }
  
  /**
   * Calculates enrollment progress based on completed lessons
   */
  async calculateEnrollmentProgress(userId: string, courseId: number): Promise<number> {
    try {
      // Get all lessons for this course
      const courseLessons = await storage.getLessonsByCourse(courseId);
      if (courseLessons.length === 0) {
        return 0;
      }
      
      // Count how many lessons the user has completed
      let completedCount = 0;
      
      for (const lesson of courseLessons) {
        const progress = await storage.getLessonProgressByUser(userId, lesson.id);
        if (progress && progress.completed) {
          completedCount++;
        }
      }
      
      // Calculate percentage completion
      const progressPercentage = Math.floor((completedCount / courseLessons.length) * 100);
      
      // Update enrollment progress
      const enrollment = await storage.getEnrollmentByCourseAndUser(courseId, userId);
      if (enrollment && enrollment.progress !== progressPercentage) {
        await storage.updateEnrollmentProgress(enrollment.id, progressPercentage);
        
        // If progress is 100%, mark enrollment as completed
        if (progressPercentage === 100) {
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

export const enrollmentService = new EnrollmentService();