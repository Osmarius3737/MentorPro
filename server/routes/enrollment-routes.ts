import express, { Request, Response } from 'express';
import { requireAuth } from '../auth';
import { enrollmentService } from '../enrollment-service';
import { z } from 'zod';
import { insertEnrollmentSchema } from '@shared/schema';

const router = express.Router();

/**
 * Get all enrollments for the current user
 */
router.get('/enrollments', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id as string;
    const enrollments = await enrollmentService.getEnrollmentsByUser(userId);
    return res.status(200).json(enrollments);
  } catch (error) {
    console.error('Error fetching enrollments:', error);
    return res.status(500).json({ message: 'Failed to fetch enrollments' });
  }
});

/**
 * Get enrollment by course for the current user
 */
router.get('/courses/:courseId/enrollment', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id as string;
    const courseId = parseInt(req.params.courseId);
    
    if (isNaN(courseId)) {
      return res.status(400).json({ message: 'Invalid course ID' });
    }
    
    const enrollment = await enrollmentService.getEnrollmentByCourseAndUser(courseId, userId);
    
    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }
    
    return res.status(200).json(enrollment);
  } catch (error) {
    console.error('Error fetching enrollment:', error);
    return res.status(500).json({ message: 'Failed to fetch enrollment' });
  }
});

/**
 * Enroll current user in a course
 */
router.post('/enroll', requireAuth, async (req: Request, res: Response) => {
  try {
    const enrollmentSchema = z.object({
      courseId: z.number()
    });
    
    const validated = enrollmentSchema.safeParse(req.body);
    
    if (!validated.success) {
      return res.status(400).json({ 
        message: 'Invalid enrollment data',
        errors: validated.error.format() 
      });
    }
    
    const { courseId } = validated.data;
    const userId = req.user?.id as string;
    
    // Check if user is already enrolled
    const existingEnrollment = await enrollmentService.getEnrollmentByCourseAndUser(courseId, userId);
    
    if (existingEnrollment) {
      return res.status(400).json({ message: 'User is already enrolled in this course' });
    }
    
    const result = await enrollmentService.enrollUserInCourse(userId, courseId);
    
    if (!result.success) {
      return res.status(400).json({ message: result.error });
    }
    
    return res.status(201).json(result.enrollment);
  } catch (error) {
    console.error('Error enrolling in course:', error);
    return res.status(500).json({ message: 'Failed to enroll in course' });
  }
});

/**
 * Update enrollment progress
 */
router.put('/enrollments/:id/progress', requireAuth, async (req: Request, res: Response) => {
  try {
    const enrollmentId = parseInt(req.params.id);
    const progressSchema = z.object({
      progress: z.number().min(0).max(100)
    });
    
    const validated = progressSchema.safeParse(req.body);
    
    if (!validated.success || isNaN(enrollmentId)) {
      return res.status(400).json({ 
        message: 'Invalid data',
        errors: validated.success ? 'Invalid enrollment ID' : validated.error.format() 
      });
    }
    
    const { progress } = validated.data;
    
    const updatedEnrollment = await enrollmentService.updateEnrollmentProgress(enrollmentId, progress);
    
    if (!updatedEnrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }
    
    return res.status(200).json(updatedEnrollment);
  } catch (error) {
    console.error('Error updating enrollment progress:', error);
    return res.status(500).json({ message: 'Failed to update enrollment progress' });
  }
});

/**
 * Complete an enrollment
 */
router.put('/enrollments/:id/complete', requireAuth, async (req: Request, res: Response) => {
  try {
    const enrollmentId = parseInt(req.params.id);
    
    if (isNaN(enrollmentId)) {
      return res.status(400).json({ message: 'Invalid enrollment ID' });
    }
    
    const completedEnrollment = await enrollmentService.completeEnrollment(enrollmentId);
    
    if (!completedEnrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }
    
    return res.status(200).json(completedEnrollment);
  } catch (error) {
    console.error('Error completing enrollment:', error);
    return res.status(500).json({ message: 'Failed to complete enrollment' });
  }
});

/**
 * Calculate and update enrollment progress
 */
router.post('/courses/:courseId/calculate-progress', requireAuth, async (req: Request, res: Response) => {
  try {
    const courseId = parseInt(req.params.courseId);
    const userId = req.user?.id as string;
    
    if (isNaN(courseId)) {
      return res.status(400).json({ message: 'Invalid course ID' });
    }
    
    const progress = await enrollmentService.calculateEnrollmentProgress(userId, courseId);
    
    return res.status(200).json({ progress });
  } catch (error) {
    console.error('Error calculating enrollment progress:', error);
    return res.status(500).json({ message: 'Failed to calculate enrollment progress' });
  }
});

export default router;