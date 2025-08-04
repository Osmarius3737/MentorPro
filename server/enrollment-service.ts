import { Enrollment, InsertEnrollment, type Lesson } from "@shared/schema";
import { storage } from "./storage";

/**
 * EnrollmentService handles all operations related to course enrollments
 */
export class EnrollmentService {
  /**
   * Creates a new enrollment for a user in a course
   */
  async enrollUserInCourse(userId: string, courseId: number): Promise<{ success: boolean; enrollment?: Enrollment; error?: string }> {
    try {
      // Check if the enrollment already exists
      const existingEnrollment = await storage.getEnrollmentByCourseAndUser(courseId, userId);
      if (existingEnrollment) {
        return { success: true, enrollment: existingEnrollment };
      }

      // Get the course to update enrollment count
      const course = await storage.getCourseById(courseId);
      if (!course) {
        return { success: false, error: "Course not found" };
      }

      // Create a new enrollment
      const enrollmentData: InsertEnrollment = {
        userId,
        courseId,
      };

      const enrollment = await storage.createEnrollment(enrollmentData);

      // Update course enrollment count
      await storage.updateCourse(courseId, {
        enrollmentCount: (course.enrollmentCount || 0) + 1
      });

      return { success: true, enrollment };
    } catch (error) {
      console.error("Error enrolling user in course:", error);
      return { success: false, error: "Failed to enroll user in course" };
    }
  }

  /**
   * Gets enrollment by course and user IDs
   */
  async getEnrollmentByCourseAndUser(courseId: number, userId: string): Promise<Enrollment | undefined> {
    try {
      return await storage.getEnrollmentByCourseAndUser(courseId, userId);
    } catch (error) {
      console.error("Error getting enrollment:", error);
      return undefined;
    }
  }

  /**
   * Gets all enrollments for a specific user
   */
  async getEnrollmentsByUser(userId: string): Promise<Enrollment[]> {
    try {
      return await storage.getEnrollmentsByUser(userId);
    } catch (error) {
      console.error("Error getting user enrollments:", error);
      return [];
    }
  }

  /**
   * Gets all enrollments for a specific course
   */
  async getEnrollmentsByCourse(courseId: number): Promise<Enrollment[]> {
    try {
      return await storage.getEnrollmentsByCourse(courseId);
    } catch (error) {
      console.error("Error getting course enrollments:", error);
      return [];
    }
  }

  /**
   * Updates the progress of an enrollment
   */
  async updateEnrollmentProgress(id: number, progress: number): Promise<Enrollment | undefined> {
    try {
      // Ensure progress is between 0 and 100
      const validProgress = Math.max(0, Math.min(100, progress));
      
      const enrollment = await storage.updateEnrollmentProgress(id, validProgress);
      
      // If progress reaches 100%, mark the enrollment as complete
      if (enrollment && validProgress === 100 && !enrollment.completed) {
        return await this.completeEnrollment(id);
      }
      
      return enrollment;
    } catch (error) {
      console.error("Error updating enrollment progress:", error);
      return undefined;
    }
  }

  /**
   * Marks an enrollment as completed and rewards the user
   */
  async completeEnrollment(id: number): Promise<Enrollment | undefined> {
    try {
      const enrollment = await storage.completeEnrollment(id);
      
      if (enrollment) {
        // Award currency to user for completing course
        const user = await storage.getUser(enrollment.userId);
        if (user) {
          // Award 100 currency for course completion
          await storage.updateUserCurrency(user.id, 100);
        }
      }
      
      return enrollment;
    } catch (error) {
      console.error("Error completing enrollment:", error);
      return undefined;
    }
  }

  /**
   * Calculates enrollment progress based on completed lessons
   */
  async calculateEnrollmentProgress(userId: string, courseId: number): Promise<number> {
    try {
      // Get all lessons for the course
      const lessons = await storage.getLessonsByCourse(courseId);
      if (!lessons.length) {
        return 0;
      }

      // Get lesson progress for all lessons in the course
      let completedLessons = 0;
      
      for (const lesson of lessons) {
        const progress = await storage.getLessonProgressByUser(userId, lesson.id);
        if (progress && progress.completed) {
          completedLessons++;
        }
      }

      // Calculate percentage
      const progressPercent = Math.round((completedLessons / lessons.length) * 100);
      
      // Update the enrollment with the calculated progress
      const enrollment = await storage.getEnrollmentByCourseAndUser(courseId, userId);
      if (enrollment && enrollment.progress < progressPercent) {
        await storage.updateEnrollmentProgress(enrollment.id, progressPercent);
        
        // If all lessons are completed, mark the enrollment as complete
        if (progressPercent === 100 && !enrollment.completed) {
          await this.completeEnrollment(enrollment.id);
        }
      }
      
      return progressPercent;
    } catch (error) {
      console.error("Error calculating enrollment progress:", error);
      return 0;
    }
  }
}

export const enrollmentService = new EnrollmentService();