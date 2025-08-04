import express from 'express';
import { pool } from './db-new';
import { requireAuth } from './auth';

const router = express.Router();

// Get course reviews
router.get('/courses/:courseId/reviews', async (req, res) => {
  try {
    const { courseId } = req.params;
    
    const query = `
      SELECT 
        cr.id,
        cr.user_id,
        cr.rating,
        cr.review,
        cr.is_recommended,
        cr.created_at,
        u.display_name as author_name,
        u.avatar as author_avatar
      FROM course_reviews cr
      JOIN users u ON cr.user_id = u.id
      WHERE cr.course_id = $1
      ORDER BY cr.created_at DESC
      LIMIT 10
    `;
    
    const client = await pool.connect();
    const result = await client.query(query, [courseId]);
    client.release();
    
    const reviews = result.rows.map(row => ({
      id: row.id,
      userId: row.user_id,
      rating: row.rating,
      review: row.review,
      authorName: row.author_name || 'Anonymous',
      authorAvatar: row.author_avatar,
      isRecommended: row.is_recommended,
      createdAt: row.created_at
    }));
    
    res.json(reviews);
  } catch (error) {
    console.error('Error fetching course reviews:', error);
    res.status(500).json({ message: 'Failed to fetch reviews' });
  }
});

// Submit course review (only for enrolled users)
router.post('/courses/:courseId/reviews', requireAuth, async (req, res) => {
  try {
    const { courseId } = req.params;
    const { rating, review, isRecommended } = req.body;
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    // Check if user is enrolled in the course
    const enrollmentCheck = `
      SELECT id FROM enrollments 
      WHERE user_id = $1 AND course_id = $2
    `;
    
    const client = await pool.connect();
    
    try {
      const enrollmentResult = await client.query(enrollmentCheck, [userId, courseId]);
      if (enrollmentResult.rows.length === 0) {
        return res.status(403).json({ message: 'You must be enrolled to review this course' });
      }
      
      // Check if user already reviewed this course
      const existingReview = await client.query(
        'SELECT id FROM course_reviews WHERE user_id = $1 AND course_id = $2',
        [userId, courseId]
      );
      
      if (existingReview.rows.length > 0) {
        // Update existing review
        const updateQuery = `
          UPDATE course_reviews 
          SET rating = $1, review = $2, is_recommended = $3, updated_at = NOW()
          WHERE user_id = $4 AND course_id = $5
          RETURNING id
        `;
        const result = await client.query(updateQuery, [rating, review, isRecommended, userId, courseId]);
        res.json({ id: result.rows[0].id, message: 'Review updated successfully' });
      } else {
        // Create new review
        const insertQuery = `
          INSERT INTO course_reviews (user_id, course_id, rating, review, is_recommended)
          VALUES ($1, $2, $3, $4, $5)
          RETURNING id
        `;
        const result = await client.query(insertQuery, [userId, courseId, rating, review, isRecommended]);
        res.json({ id: result.rows[0].id, message: 'Review submitted successfully' });
      }
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error submitting course review:', error);
    res.status(500).json({ message: 'Failed to submit review' });
  }
});

// Submit feedback to course author
router.post('/courses/:courseId/feedback', requireAuth, async (req, res) => {
  try {
    const { courseId } = req.params;
    const { feedbackType, subject, message } = req.body;
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    // Check if user is enrolled in the course
    const enrollmentCheck = `
      SELECT id FROM enrollments 
      WHERE user_id = $1 AND course_id = $2
    `;
    
    const client = await pool.connect();
    
    try {
      const enrollmentResult = await client.query(enrollmentCheck, [userId, courseId]);
      if (enrollmentResult.rows.length === 0) {
        return res.status(403).json({ message: 'You must be enrolled to send feedback' });
      }
      
      const insertQuery = `
        INSERT INTO course_feedback (user_id, course_id, feedback_type, subject, message)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id
      `;
      const result = await client.query(insertQuery, [userId, courseId, feedbackType, subject, message]);
      res.json({ id: result.rows[0].id, message: 'Feedback sent successfully' });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error submitting feedback:', error);
    res.status(500).json({ message: 'Failed to send feedback' });
  }
});

// Get user achievements for a course
router.get('/courses/:courseId/achievements', requireAuth, async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    const query = `
      SELECT 
        id,
        achievement_type,
        achievement_value,
        title,
        description,
        badge_icon,
        badge_color,
        earned_at
      FROM user_achievements
      WHERE user_id = $1 AND (course_id = $2 OR course_id IS NULL)
      ORDER BY earned_at DESC
    `;
    
    const client = await pool.connect();
    const result = await client.query(query, [userId, courseId]);
    client.release();
    
    const achievements = result.rows.map(row => ({
      id: row.id,
      type: row.achievement_type,
      value: row.achievement_value,
      title: row.title,
      description: row.description,
      badgeIcon: row.badge_icon,
      badgeColor: row.badge_color,
      earnedAt: row.earned_at
    }));
    
    res.json(achievements);
  } catch (error) {
    console.error('Error fetching achievements:', error);
    res.status(500).json({ message: 'Failed to fetch achievements' });
  }
});

// Get user study statistics for a course
router.get('/courses/:courseId/stats', requireAuth, async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    const query = `
      SELECT 
        current_streak,
        longest_streak,
        total_study_days,
        total_lessons_completed,
        total_quizzes_completed,
        average_score,
        last_study_date
      FROM user_study_stats
      WHERE user_id = $1 AND course_id = $2
    `;
    
    const client = await pool.connect();
    const result = await client.query(query, [userId, courseId]);
    client.release();
    
    if (result.rows.length === 0) {
      // Create default stats if none exist
      const defaultStats = {
        currentStreak: 0,
        longestStreak: 0,
        totalStudyDays: 0,
        totalLessonsCompleted: 0,
        totalQuizzesCompleted: 0,
        averageScore: 0,
        lastStudyDate: null
      };
      res.json(defaultStats);
    } else {
      const stats = result.rows[0];
      res.json({
        currentStreak: stats.current_streak,
        longestStreak: stats.longest_streak,
        totalStudyDays: stats.total_study_days,
        totalLessonsCompleted: stats.total_lessons_completed,
        totalQuizzesCompleted: stats.total_quizzes_completed,
        averageScore: stats.average_score,
        lastStudyDate: stats.last_study_date
      });
    }
  } catch (error) {
    console.error('Error fetching study stats:', error);
    res.status(500).json({ message: 'Failed to fetch study statistics' });
  }
});

// Get spaced repetition items due for review
router.get('/courses/:courseId/spaced-repetition', requireAuth, async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    const query = `
      SELECT 
        id,
        item_type,
        item_data,
        ease_factor,
        interval,
        repetitions,
        next_review
      FROM spaced_repetition_items
      WHERE user_id = $1 AND course_id = $2 AND next_review <= NOW()
      ORDER BY next_review ASC
      LIMIT 20
    `;
    
    const client = await pool.connect();
    const result = await client.query(query, [userId, courseId]);
    client.release();
    
    const reviewItems = result.rows.map(row => ({
      id: row.id,
      type: row.item_type,
      content: row.item_data,
      easeFactor: row.ease_factor,
      interval: row.interval,
      repetitions: row.repetitions,
      nextReview: row.next_review
    }));
    
    res.json(reviewItems);
  } catch (error) {
    console.error('Error fetching spaced repetition items:', error);
    res.status(500).json({ message: 'Failed to fetch review items' });
  }
});

// Update spaced repetition item after review
router.post('/courses/:courseId/spaced-repetition/:itemId/review', requireAuth, async (req, res) => {
  try {
    const { courseId, itemId } = req.params;
    const { quality } = req.body; // 0-5 quality rating (SM-2 algorithm)
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    const client = await pool.connect();
    
    try {
      // Get current item data
      const currentItem = await client.query(
        'SELECT ease_factor, interval, repetitions FROM spaced_repetition_items WHERE id = $1 AND user_id = $2',
        [itemId, userId]
      );
      
      if (currentItem.rows.length === 0) {
        return res.status(404).json({ message: 'Review item not found' });
      }
      
      const item = currentItem.rows[0];
      let easeFactor = item.ease_factor;
      let interval = item.interval;
      let repetitions = item.repetitions;
      
      // SM-2 Algorithm implementation
      if (quality >= 3) {
        if (repetitions === 0) {
          interval = 1;
        } else if (repetitions === 1) {
          interval = 6;
        } else {
          interval = Math.round(interval * easeFactor / 100);
        }
        repetitions += 1;
      } else {
        repetitions = 0;
        interval = 1;
      }
      
      easeFactor = Math.max(130, easeFactor + (8 - 5 * quality) * (2 + quality) * 0.02);
      
      const nextReview = new Date();
      nextReview.setDate(nextReview.getDate() + interval);
      
      // Update the item
      const updateQuery = `
        UPDATE spaced_repetition_items 
        SET ease_factor = $1, interval = $2, repetitions = $3, next_review = $4, last_reviewed = NOW()
        WHERE id = $5 AND user_id = $6
      `;
      
      await client.query(updateQuery, [easeFactor, interval, repetitions, nextReview, itemId, userId]);
      
      res.json({ 
        message: 'Review recorded successfully',
        nextReview: nextReview,
        interval: interval 
      });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error updating spaced repetition item:', error);
    res.status(500).json({ message: 'Failed to update review item' });
  }
});

// Award achievement to user
router.post('/courses/:courseId/achievements', requireAuth, async (req, res) => {
  try {
    const { courseId } = req.params;
    const { achievementType, title, description, badgeIcon, badgeColor, value } = req.body;
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    // Check if achievement already exists
    const existingQuery = `
      SELECT id FROM user_achievements 
      WHERE user_id = $1 AND course_id = $2 AND achievement_type = $3
    `;
    
    const client = await pool.connect();
    
    try {
      const existing = await client.query(existingQuery, [userId, courseId, achievementType]);
      
      if (existing.rows.length === 0) {
        const insertQuery = `
          INSERT INTO user_achievements 
          (user_id, course_id, achievement_type, achievement_value, title, description, badge_icon, badge_color)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          RETURNING id
        `;
        
        const result = await client.query(insertQuery, [
          userId, courseId, achievementType, value, title, description, badgeIcon, badgeColor
        ]);
        
        res.json({ 
          id: result.rows[0].id, 
          message: 'Achievement awarded!',
          newAchievement: true 
        });
      } else {
        res.json({ 
          message: 'Achievement already earned',
          newAchievement: false 
        });
      }
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error awarding achievement:', error);
    res.status(500).json({ message: 'Failed to award achievement' });
  }
});

export { router as enrolledCourseRoutes };