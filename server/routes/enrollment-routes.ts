import { Router, Request, Response } from 'express';
import { enrollmentService } from '../enrollment-service';
import { requireAuth } from '../auth';
import { insertEnrollmentSchema } from '@shared/schema';
import { z } from 'zod';

const router = Router();

/**
 * Get all enrollments for the current user
 */
router.get('/enrollments', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const enrollments = await enrollmentService.getEnrollmentsByUser(userId);
    return res.json(enrollments);
  } catch (error) {
    console.error('Error fetching enrollments:', error);
    return res.status(500).json({ error: 'Failed to fetch enrollments' });
  }
});

/**
 * Get enrollment by course for the current user
 */
router.get('/courses/:courseId/enrollment', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const courseId = parseInt(req.params.courseId);
    
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    if (isNaN(courseId)) {
      return res.status(400).json({ error: 'Invalid course ID' });
    }
    
    const enrollment = await enrollmentService.getEnrollmentByCourseAndUser(courseId, userId);
    
    if (!enrollment) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }
    
    return res.json(enrollment);
  } catch (error) {
    console.error('Error fetching enrollment:', error);
    return res.status(500).json({ error: 'Failed to fetch enrollment' });
  }
});

/**
 * Enroll current user in a course
 */
router.post('/enroll', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    // Validate request body
    const schema = z.object({
      courseId: z.number()
    });
    
    const result = schema.safeParse(req.body);
    
    if (!result.success) {
      return res.status(400).json({ 
        error: 'Invalid request data',
        details: result.error.format() 
      });
    }
    
    const { courseId } = result.data;
    
    // Enroll the user in the course
    const enrollmentResult = await enrollmentService.enrollUserInCourse(userId, courseId);
    
    if (!enrollmentResult.success) {
      return res.status(400).json({ error: enrollmentResult.error });
    }
    
    return res.status(201).json(enrollmentResult.enrollment);
  } catch (error) {
    console.error('Error enrolling in course:', error);
    return res.status(500).json({ error: 'Failed to enroll in course' });
  }
});

/**
 * Update enrollment progress
 */
router.put('/enrollments/:id/progress', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const enrollmentId = parseInt(req.params.id);
    
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    if (isNaN(enrollmentId)) {
      return res.status(400).json({ error: 'Invalid enrollment ID' });
    }
    
    // Validate request body
    const schema = z.object({
      progress: z.number().min(0).max(100)
    });
    
    const result = schema.safeParse(req.body);
    
    if (!result.success) {
      return res.status(400).json({ 
        error: 'Invalid request data',
        details: result.error.format() 
      });
    }
    
    const { progress } = result.data;
    
    // Update the enrollment progress
    const updatedEnrollment = await enrollmentService.updateEnrollmentProgress(enrollmentId, progress);
    
    if (!updatedEnrollment) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }
    
    return res.json(updatedEnrollment);
  } catch (error) {
    console.error('Error updating enrollment progress:', error);
    return res.status(500).json({ error: 'Failed to update enrollment progress' });
  }
});

/**
 * Complete an enrollment
 */
router.put('/enrollments/:id/complete', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const enrollmentId = parseInt(req.params.id);
    
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    if (isNaN(enrollmentId)) {
      return res.status(400).json({ error: 'Invalid enrollment ID' });
    }
    
    // Complete the enrollment
    const completedEnrollment = await enrollmentService.completeEnrollment(enrollmentId);
    
    if (!completedEnrollment) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }
    
    return res.json(completedEnrollment);
  } catch (error) {
    console.error('Error completing enrollment:', error);
    return res.status(500).json({ error: 'Failed to complete enrollment' });
  }
});

/**
 * Calculate and update enrollment progress
 */
router.post('/courses/:courseId/calculate-progress', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const courseId = parseInt(req.params.courseId);
    
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    if (isNaN(courseId)) {
      return res.status(400).json({ error: 'Invalid course ID' });
    }
    
    // Calculate and update progress
    const progress = await enrollmentService.calculateEnrollmentProgress(userId, courseId);
    
    return res.json({ progress });
  } catch (error) {
    console.error('Error calculating enrollment progress:', error);
    return res.status(500).json({ error: 'Failed to calculate enrollment progress' });
  }
});

export default router;