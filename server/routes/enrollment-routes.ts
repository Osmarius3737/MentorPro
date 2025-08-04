import express, { Request, Response } from 'express';
import { requireAuth } from '../auth';
import { enrollmentService } from '../enrollment-service';
import { z } from 'zod';
import { insertEnrollmentSchema } from '@shared/schema';
import { storage } from '../storage';

const enrollmentRouter = express.Router();

/**
 * Get all enrollments for the current user
 */
enrollmentRouter.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    // @ts-ignore - user is added by requireAuth middleware
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    const enrollments = await enrollmentService.getEnrollmentsByUser(userId);
    return res.json(enrollments);
  } catch (error) {
    console.error('Error fetching enrollments:', error);
    return res.status(500).json({ message: 'Failed to fetch enrollments' });
  }
});

/**
 * Get enrollment status for a specific course
 */
enrollmentRouter.get('/course/:courseId', requireAuth, async (req: Request, res: Response) => {
  try {
    const courseId = parseInt(req.params.courseId);
    if (isNaN(courseId)) {
      return res.status(400).json({ message: 'Invalid course ID' });
    }
    
    // @ts-ignore - user is added by requireAuth middleware
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    const enrollment = await enrollmentService.getEnrollmentByCourseAndUser(courseId, userId);
    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }
    
    return res.json(enrollment);
  } catch (error) {
    console.error('Error fetching enrollment:', error);
    return res.status(500).json({ message: 'Failed to fetch enrollment' });
  }
});

/**
 * Get all enrollments for a specific course (for course creators)
 */
enrollmentRouter.get('/course/:courseId/users', requireAuth, async (req: Request, res: Response) => {
  try {
    const courseId = parseInt(req.params.courseId);
    if (isNaN(courseId)) {
      return res.status(400).json({ message: 'Invalid course ID' });
    }
    
    // @ts-ignore - user is added by requireAuth middleware
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    // Check if the user is the creator of the course
    const course = await storage.getCourseById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    if (course.authorId !== userId) {
      return res.status(403).json({ message: 'Access denied. Only course creators can view enrollments.' });
    }
    
    const enrollments = await enrollmentService.getEnrollmentsByCourse(courseId);
    return res.json(enrollments);
  } catch (error) {
    console.error('Error fetching course enrollments:', error);
    return res.status(500).json({ message: 'Failed to fetch course enrollments' });
  }
});

/**
 * Create a new enrollment
 */
enrollmentRouter.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const { courseId } = req.body;
    if (!courseId || typeof courseId !== 'number') {
      return res.status(400).json({ message: 'Course ID is required' });
    }
    
    // @ts-ignore - user is added by requireAuth middleware
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    const result = await enrollmentService.enrollUserInCourse(userId, courseId);
    
    if (!result.success) {
      return res.status(400).json({ message: result.error || 'Failed to enroll in course' });
    }
    
    return res.status(201).json(result.enrollment);
  } catch (error) {
    console.error('Error creating enrollment:', error);
    return res.status(500).json({ message: 'Failed to enroll in course' });
  }
});

/**
 * Update enrollment progress
 */
enrollmentRouter.put('/:id/progress', requireAuth, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid enrollment ID' });
    }
    
    const { progress } = req.body;
    if (typeof progress !== 'number' || progress < 0 || progress > 100) {
      return res.status(400).json({ message: 'Progress must be a number between 0 and 100' });
    }
    
    const updatedEnrollment = await enrollmentService.updateEnrollmentProgress(id, progress);
    if (!updatedEnrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }
    
    return res.json(updatedEnrollment);
  } catch (error) {
    console.error('Error updating enrollment progress:', error);
    return res.status(500).json({ message: 'Failed to update enrollment progress' });
  }
});

/**
 * Mark enrollment as complete
 */
enrollmentRouter.put('/:id/complete', requireAuth, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid enrollment ID' });
    }
    
    const completedEnrollment = await enrollmentService.completeEnrollment(id);
    if (!completedEnrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }
    
    return res.json(completedEnrollment);
  } catch (error) {
    console.error('Error completing enrollment:', error);
    return res.status(500).json({ message: 'Failed to complete enrollment' });
  }
});

/**
 * Calculate and update enrollment progress
 */
enrollmentRouter.post('/calculate-progress', requireAuth, async (req: Request, res: Response) => {
  try {
    const { courseId } = req.body;
    if (!courseId || typeof courseId !== 'number') {
      return res.status(400).json({ message: 'Course ID is required' });
    }
    
    // @ts-ignore - user is added by requireAuth middleware
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    const progress = await enrollmentService.calculateEnrollmentProgress(userId, courseId);
    return res.json({ progress });
  } catch (error) {
    console.error('Error calculating enrollment progress:', error);
    return res.status(500).json({ message: 'Failed to calculate enrollment progress' });
  }
});

export default enrollmentRouter;