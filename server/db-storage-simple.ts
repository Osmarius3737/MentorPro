import { pool, db } from './db-new';
import { users, categories, courses, lessons, enrollments, notebooks, notebookSections, notePages, learningReflections } from '@shared/schema';
import type { User, InsertUser, Category, InsertCategory, Course, InsertCourse, Lesson, InsertLesson, Enrollment, InsertEnrollment, SelectNotebook, InsertNotebook, SelectNotebookSection, InsertNotebookSection, SelectNotePage, InsertNotePage, SelectLearningReflection, InsertLearningReflection } from '@shared/schema';
import { eq, sql, and, desc } from 'drizzle-orm';

export class SimpleDbStorage {
  // Fallback storage for when database is unavailable
  private fallbackUsers = new Map<string, User>();
  private fallbackCourses = new Map<number, Course>();
  private fallbackLessons = new Map<number, Lesson>();
  private fallbackEnrollments = new Map<string, Enrollment[]>();

  constructor() {
    this.initializeFallbackData();
  }

  private initializeFallbackData() {
    // Add sample data for development
    const sampleCourse = {
      id: 1,
      title: "Introduction to Programming",
      description: "Learn the basics of programming with this comprehensive course.",
      hashtags: ["programming", "beginner", "javascript"],
      authorId: "123456",
      published: true,
      lessonTheme: "standard",
      price: 0,
      estimatedTime: "4 hours",
      thumbnail: "https://via.placeholder.com/300x200",
      enrollmentCount: 125,
      rating: 4.8,
      categoryId: 1,
      currentVersion: 1,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.fallbackCourses.set(1, sampleCourse);

    const sampleCourse2 = {
      id: 2,
      title: "Advanced JavaScript Concepts",
      description: "Master closures, async programming, and advanced patterns.",
      hashtags: ["javascript", "advanced", "closures", "async"],
      authorId: "123456",
      published: true,
      lessonTheme: "galaxy",
      price: 29,
      estimatedTime: "6 hours",
      thumbnail: "https://via.placeholder.com/300x200",
      enrollmentCount: 87,
      rating: 4.9,
      categoryId: 1,
      currentVersion: 1,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.fallbackCourses.set(2, sampleCourse2);

    const sampleCourse3 = {
      id: 3,
      title: "React Development Fundamentals",
      description: "Build modern web applications with React.",
      hashtags: ["react", "frontend", "components"],
      authorId: "123456",
      published: true,
      lessonTheme: "pixel-rpg",
      price: 39,
      estimatedTime: "8 hours",
      thumbnail: "https://via.placeholder.com/300x200",
      enrollmentCount: 234,
      rating: 4.7,
      categoryId: 1,
      currentVersion: 1,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.fallbackCourses.set(3, sampleCourse3);
  }
  
  private isDatabaseConnected(): boolean {
    // Simple check - we'll improve this
    return true; // For now, always attempt database operations
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    try {
      const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
      return result[0];
    } catch (error) {
      console.error('Error getting user, using fallback:', error);
      // Return fallback user for development
      if (id === '123456') {
        return {
          id: '123456',
          email: 'user@example.com',
          password: null,
          firstName: 'Demo',
          lastName: 'User',
          displayName: 'Demo User',
          avatar: 'https://github.com/shadcn.png',
          bio: 'Demo user for testing',
          isPublic: true,
          role: 'user',
          currency: 500,
          createdAt: new Date(),
          updatedAt: new Date()
        };
      }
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

  async updateUser(id: string, userData: Partial<User>): Promise<User | undefined> {
    try {
      const result = await db
        .update(users)
        .set({ ...userData, updatedAt: new Date() })
        .where(eq(users.id, id))
        .returning();
      return result[0];
    } catch (error) {
      console.error('Error updating user:', error);
      throw new Error('Failed to update user');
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
      // Use direct PostgreSQL connection to bypass schema issues
      const rawQuery = `
        SELECT 
          id, 
          title, 
          description, 
          category_id as "categoryId",
          author_id as "authorId", 
          price, 
          estimated_time as "estimatedTime",
          thumbnail, 
          published, 
          rating, 
          enrollment_count as "enrollmentCount",
          hashtags, 
          lesson_theme as "lessonTheme",
          1 as "currentVersion",
          created_at as "createdAt", 
          updated_at as "updatedAt"
        FROM courses 
        ORDER BY id
      `;
      
      const client = await pool.connect();
      const result = await client.query(rawQuery);
      client.release();
      
      console.log(`Retrieved ${result.rows.length} courses from Neon database`);
      
      // Transform the raw data to match the expected Course type
      const transformedCourses = result.rows.map((row: any) => ({
        ...row,
        hashtags: row.hashtags || [],
        categoryId: row.categoryId || 1,
        price: row.price || 0,
        rating: row.rating || 0,
        enrollmentCount: row.enrollmentCount || 0,
        currentVersion: 1,
        lessonTheme: row.lessonTheme || 'standard'
      }));
      
      return transformedCourses;
    } catch (error) {
      console.error('Failed to connect to Neon database:', error);
      return Array.from(this.fallbackCourses.values());
    }
  }

  async getCourseById(id: number): Promise<Course | undefined> {
    try {
      const rawQuery = `
        SELECT 
          id, 
          title, 
          description, 
          category_id as "categoryId",
          author_id as "authorId", 
          price, 
          estimated_time as "estimatedTime",
          thumbnail, 
          published, 
          rating, 
          enrollment_count as "enrollmentCount",
          hashtags, 
          lesson_theme as "lessonTheme",
          1 as "currentVersion",
          created_at as "createdAt", 
          updated_at as "updatedAt"
        FROM courses 
        WHERE id = $1
        LIMIT 1
      `;
      
      const client = await pool.connect();
      const result = await client.query(rawQuery, [id]);
      client.release();
      
      if (result.rows.length === 0) {
        return undefined;
      }
      
      const row = result.rows[0];
      return {
        ...row,
        hashtags: row.hashtags || [],
        categoryId: row.categoryId || 1,
        price: row.price || 0,
        rating: row.rating || 0,
        enrollmentCount: row.enrollmentCount || 0,
        currentVersion: 1,
        lessonTheme: row.lessonTheme || 'standard'
      };
    } catch (error) {
      console.error('Failed to get course by ID from Neon database:', error);
      return this.fallbackCourses.get(id);
    }
  }

  async getCoursesByAuthor(authorId: string): Promise<Course[]> {
    try {
      // Use direct PostgreSQL connection to bypass schema issues
      const rawQuery = `
        SELECT 
          id, 
          title, 
          description, 
          category_id as "categoryId",
          author_id as "authorId", 
          price, 
          estimated_time as "estimatedTime",
          thumbnail, 
          published, 
          rating, 
          enrollment_count as "enrollmentCount",
          hashtags, 
          lesson_theme as "lessonTheme",
          1 as "currentVersion",
          created_at as "createdAt", 
          updated_at as "updatedAt"
        FROM courses 
        WHERE author_id = $1
        ORDER BY id
      `;
      
      const client = await pool.connect();
      const result = await client.query(rawQuery, [authorId]);
      client.release();
      
      console.log(`Retrieved ${result.rows.length} courses for author ${authorId} from Neon database`);
      
      const transformedCourses = result.rows.map((row: any) => ({
        ...row,
        hashtags: row.hashtags || [],
        categoryId: row.categoryId || 1,
        price: row.price || 0,
        rating: row.rating || 0,
        enrollmentCount: row.enrollmentCount || 0,
        currentVersion: 1,
        lessonTheme: row.lessonTheme || 'standard'
      }));
      
      return transformedCourses;
    } catch (error) {
      console.error('Failed to get author courses from Neon database:', error);
      return Array.from(this.fallbackCourses.values()).filter(course => course.authorId === authorId);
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
      console.log('Database schema incompatible, using fallback storage for course creation');
      
      // Generate a new ID for fallback storage
      const newId = Math.max(...Array.from(this.fallbackCourses.keys()), 0) + 1;
      
      const newCourse: Course = {
        id: newId,
        title: courseData.title,
        description: courseData.description,
        categoryId: courseData.categoryId,
        authorId: courseData.authorId,
        price: courseData.price || 0,
        estimatedTime: courseData.estimatedTime || null,
        thumbnail: courseData.thumbnail || null,
        published: courseData.published || false,
        rating: 0,
        enrollmentCount: 0,
        hashtags: courseData.hashtags || [],
        lessonTheme: courseData.lessonTheme || 'standard',
        currentVersion: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.fallbackCourses.set(newId, newCourse);
      console.log('Course created in fallback storage:', newCourse);
      
      return newCourse;
    }
  }

  async updateCourse(id: number, courseData: Partial<Course>): Promise<Course | undefined> {
    try {
      console.log('updateCourse called with ID:', id, 'Data:', courseData);
      
      // Remove fields that don't exist in the database schema
      const { currentVersion, id: courseId, createdAt, updatedAt, rating, enrollmentCount, ...validCourseData } = courseData as any;
      
      console.log('Filtered data for update:', validCourseData);
      
      const result = await db.update(courses)
        .set({ ...validCourseData, updatedAt: new Date() })
        .where(eq(courses.id, id))
        .returning();
      
      console.log('Update result:', result);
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
        .where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId)));
      return true;
    } catch (error) {
      console.error('Error deleting enrollment:', error);
      return false;
    }
  }

  // Achievement methods
  async getAllAchievements(): Promise<Achievement[]> {
    try {
      return await db.select().from(achievements).where(eq(achievements.isActive, true));
    } catch (error) {
      console.error('Error getting achievements:', error);
      return [];
    }
  }

  async getUserAchievements(userId: string): Promise<UserAchievement[]> {
    try {
      return await db.select().from(userAchievements).where(eq(userAchievements.userId, userId));
    } catch (error) {
      console.error('Error getting user achievements:', error);
      return [];
    }
  }

  async unlockAchievement(userId: string, achievementId: number): Promise<UserAchievement | null> {
    try {
      // Check if already unlocked
      const existing = await db.select().from(userAchievements)
        .where(and(eq(userAchievements.userId, userId), eq(userAchievements.achievementId, achievementId)))
        .limit(1);
      
      if (existing.length > 0) {
        return null; // Already unlocked
      }

      const result = await db.insert(userAchievements).values({
        userId,
        achievementId,
        unlockedAt: new Date(),
        progress: {}
      }).returning();

      // Award points to user stats
      const achievement = await db.select().from(achievements).where(eq(achievements.id, achievementId)).limit(1);
      if (achievement.length > 0) {
        await this.updateUserStats(userId, { achievementPoints: achievement[0].points });
      }

      return result[0];
    } catch (error) {
      console.error('Error unlocking achievement:', error);
      return null;
    }
  }

  async getUserStats(userId: string): Promise<UserStats | null> {
    try {
      const result = await db.select().from(userStats).where(eq(userStats.userId, userId)).limit(1);
      if (result.length === 0) {
        // Create initial stats
        const newStats = await db.insert(userStats).values({
          userId,
          coursesCompleted: 0,
          lessonsCompleted: 0,
          currentStreak: 0,
          longestStreak: 0,
          totalStudyTime: 0,
          achievementPoints: 0,
          level: 1,
          experience: 0,
          lastActivityDate: new Date()
        }).returning();
        return newStats[0];
      }
      return result[0];
    } catch (error) {
      console.error('Error getting user stats:', error);
      return null;
    }
  }

  async updateUserStats(userId: string, updates: Partial<UserStats>): Promise<UserStats | null> {
    try {
      // Ensure user stats exist
      await this.getUserStats(userId);
      
      const result = await db.update(userStats)
        .set({
          ...updates,
          updatedAt: new Date()
        })
        .where(eq(userStats.userId, userId))
        .returning();
      
      return result[0] || null;
    } catch (error) {
      console.error('Error updating user stats:', error);
      return null;
    }
  }

  async checkAndUnlockAchievements(userId: string, action: string, data?: any): Promise<UserAchievement[]> {
    try {
      const allAchievements = await this.getAllAchievements();
      const userAchievements = await this.getUserAchievements(userId);
      const userStats = await this.getUserStats(userId);
      const unlockedIds = userAchievements.map(ua => ua.achievementId);
      const newUnlocks: UserAchievement[] = [];

      for (const achievement of allAchievements) {
        if (unlockedIds.includes(achievement.id)) continue;

        const requirement = achievement.requirement as any;
        let shouldUnlock = false;

        switch (achievement.type) {
          case 'lesson_completion':
            if (action === 'complete_lesson' && userStats && userStats.lessonsCompleted >= requirement.count) {
              shouldUnlock = true;
            }
            break;
          case 'course_completion':
            if (action === 'complete_course' && userStats && userStats.coursesCompleted >= requirement.count) {
              shouldUnlock = true;
            }
            break;
          case 'streak':
            if (action === 'daily_activity' && userStats && userStats.currentStreak >= requirement.count) {
              shouldUnlock = true;
            }
            break;
          case 'study_time':
            if (userStats && userStats.totalStudyTime >= requirement.count) {
              shouldUnlock = true;
            }
            break;
          case 'course_creation':
            if (action === 'create_course' && requirement.count === 1) {
              shouldUnlock = true;
            }
            break;
        }

        if (shouldUnlock) {
          const unlock = await this.unlockAchievement(userId, achievement.id);
          if (unlock) {
            newUnlocks.push(unlock);
          }
        }
      }

      return newUnlocks;
    } catch (error) {
      console.error('Error checking achievements:', error);
      return [];
    }
  }

  async initializeAchievementSystem(): Promise<void> {
    try {
      // Create tables if they don't exist
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS achievements (
          id SERIAL PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          description TEXT NOT NULL,
          icon VARCHAR(50) NOT NULL,
          category VARCHAR(50) NOT NULL,
          type VARCHAR(50) NOT NULL,
          requirement JSONB NOT NULL,
          points INTEGER NOT NULL DEFAULT 10,
          rarity VARCHAR(20) NOT NULL DEFAULT 'common',
          is_active BOOLEAN NOT NULL DEFAULT true,
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
      `);

      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS user_achievements (
          id SERIAL PRIMARY KEY,
          user_id VARCHAR(255) NOT NULL,
          achievement_id INTEGER NOT NULL,
          unlocked_at TIMESTAMP NOT NULL DEFAULT NOW(),
          progress JSONB DEFAULT '{}'
        );
      `);

      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS user_stats (
          id SERIAL PRIMARY KEY,
          user_id VARCHAR(255) NOT NULL UNIQUE,
          courses_completed INTEGER NOT NULL DEFAULT 0,
          lessons_completed INTEGER NOT NULL DEFAULT 0,
          current_streak INTEGER NOT NULL DEFAULT 0,
          longest_streak INTEGER NOT NULL DEFAULT 0,
          total_study_time INTEGER NOT NULL DEFAULT 0,
          achievement_points INTEGER NOT NULL DEFAULT 0,
          level INTEGER NOT NULL DEFAULT 1,
          experience INTEGER NOT NULL DEFAULT 0,
          last_activity_date TIMESTAMP,
          created_at TIMESTAMP NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
      `);

      // Insert default achievements
      const defaultAchievements = [
        {
          name: 'First Steps',
          description: 'Complete your first lesson',
          icon: 'BookOpen',
          category: 'learning',
          type: 'lesson_completion',
          requirement: { count: 1, action: 'complete_lesson' },
          points: 10,
          rarity: 'common'
        },
        {
          name: 'Course Pioneer',
          description: 'Complete your first course',
          icon: 'Trophy',
          category: 'learning',
          type: 'course_completion',
          requirement: { count: 1, action: 'complete_course' },
          points: 50,
          rarity: 'rare'
        },
        {
          name: 'Dedicated Learner',
          description: 'Complete 5 courses',
          icon: 'Award',
          category: 'learning',
          type: 'course_completion',
          requirement: { count: 5, action: 'complete_course' },
          points: 100,
          rarity: 'epic'
        },
        {
          name: 'Week Warrior',
          description: 'Maintain a 7-day learning streak',
          icon: 'Flame',
          category: 'progress',
          type: 'streak',
          requirement: { count: 7, action: 'daily_activity' },
          points: 75,
          rarity: 'rare'
        },
        {
          name: 'Social Butterfly',
          description: 'Create your first course',
          icon: 'Users',
          category: 'social',
          type: 'course_creation',
          requirement: { count: 1, action: 'create_course' },
          points: 100,
          rarity: 'rare'
        }
      ];

      for (const achievement of defaultAchievements) {
        await db.execute(sql`
          INSERT INTO achievements (name, description, icon, category, type, requirement, points, rarity)
          VALUES (${achievement.name}, ${achievement.description}, ${achievement.icon}, ${achievement.category}, ${achievement.type}, ${JSON.stringify(achievement.requirement)}, ${achievement.points}, ${achievement.rarity})
          ON CONFLICT DO NOTHING
        `);
      }

      console.log('✅ Achievement system initialized successfully');
    } catch (error) {
      console.error('Error initializing achievement system:', error);
    }
  }

  // ===== MENTOR NOTE SYSTEM STORAGE METHODS =====

  async getNotebooksByUser(userId: string): Promise<SelectNotebook[]> {
    try {
      const client = await pool.connect();
      const result = await client.query(`
        SELECT 
          n.*,
          COUNT(np.id) as total_pages,
          COUNT(CASE WHEN np.is_completed = true THEN 1 END) as completed_pages
        FROM notebooks n
        LEFT JOIN notebook_sections ns ON n.id = ns.notebook_id
        LEFT JOIN note_pages np ON ns.id = np.section_id
        WHERE n.user_id = $1 AND n.is_archived = false
        GROUP BY n.id
        ORDER BY n.updated_at DESC
      `, [userId]);
      client.release();
      return result.rows;
    } catch (error) {
      console.error('Error fetching notebooks:', error);
      return [];
    }
  }

  async getNotebookById(notebookId: number): Promise<any> {
    try {
      const client = await pool.connect();
      
      // Get notebook details
      const notebookResult = await client.query('SELECT * FROM notebooks WHERE id = $1', [notebookId]);
      if (notebookResult.rows.length === 0) {
        client.release();
        return null;
      }
      
      const notebook = notebookResult.rows[0];
      
      // Get sections with pages
      const sectionsResult = await client.query(`
        SELECT 
          ns.*,
          json_agg(
            json_build_object(
              'id', np.id,
              'title', np.title,
              'word_count', np.word_count,
              'is_completed', np.is_completed,
              'order_index', np.order_index,
              'last_opened', np.last_opened
            ) ORDER BY np.order_index
          ) as pages
        FROM notebook_sections ns
        LEFT JOIN note_pages np ON ns.id = np.section_id
        WHERE ns.notebook_id = $1
        GROUP BY ns.id
        ORDER BY ns.order_index
      `, [notebookId]);
      
      client.release();
      
      return {
        ...notebook,
        sections: sectionsResult.rows
      };
    } catch (error) {
      console.error('Error fetching notebook:', error);
      return null;
    }
  }

  async createNotebook(notebookData: InsertNotebook): Promise<SelectNotebook> {
    try {
      const client = await pool.connect();
      const result = await client.query(`
        INSERT INTO notebooks (user_id, course_id, title, description, color_theme, tags)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `, [
        notebookData.userId,
        notebookData.courseId || null,
        notebookData.title,
        notebookData.description || null,
        notebookData.colorTheme || 'blue',
        notebookData.tags || []
      ]);
      client.release();
      return result.rows[0];
    } catch (error) {
      console.error('Error creating notebook:', error);
      throw error;
    }
  }

  async createNotebookSection(sectionData: InsertNotebookSection): Promise<SelectNotebookSection> {
    try {
      const client = await pool.connect();
      const result = await client.query(`
        INSERT INTO notebook_sections (notebook_id, title, description, order_index, color)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `, [
        sectionData.notebookId,
        sectionData.title,
        sectionData.description || null,
        sectionData.orderIndex || 0,
        sectionData.color || 'gray'
      ]);
      client.release();
      return result.rows[0];
    } catch (error) {
      console.error('Error creating section:', error);
      throw error;
    }
  }

  async createNotePage(pageData: InsertNotePage): Promise<SelectNotePage> {
    try {
      const client = await pool.connect();
      const result = await client.query(`
        INSERT INTO note_pages (section_id, title, content, order_index)
        VALUES ($1, $2, $3, $4)
        RETURNING *
      `, [
        pageData.sectionId,
        pageData.title,
        pageData.content || {},
        pageData.orderIndex || 0
      ]);
      client.release();
      return result.rows[0];
    } catch (error) {
      console.error('Error creating page:', error);
      throw error;
    }
  }

  async getNotePageById(pageId: number): Promise<SelectNotePage | null> {
    try {
      const client = await pool.connect();
      const result = await client.query('SELECT * FROM note_pages WHERE id = $1', [pageId]);
      client.release();
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching page:', error);
      return null;
    }
  }

  async updateNotePage(pageId: number, updateData: Partial<SelectNotePage>): Promise<SelectNotePage> {
    try {
      const client = await pool.connect();
      const result = await client.query(`
        UPDATE note_pages 
        SET title = COALESCE($2, title),
            content = COALESCE($3, content),
            is_completed = COALESCE($4, is_completed),
            word_count = COALESCE($5, word_count),
            last_opened = NOW(),
            updated_at = NOW()
        WHERE id = $1
        RETURNING *
      `, [
        pageId,
        updateData.title,
        updateData.content,
        updateData.isCompleted,
        updateData.wordCount
      ]);
      client.release();
      return result.rows[0];
    } catch (error) {
      console.error('Error updating page:', error);
      throw error;
    }
  }

  async getLearningReflections(notebookId: number): Promise<SelectLearningReflection[]> {
    try {
      const client = await pool.connect();
      const result = await client.query(`
        SELECT lr.*, np.title as page_title
        FROM learning_reflections lr
        LEFT JOIN note_pages np ON lr.page_id = np.id
        WHERE lr.notebook_id = $1
        ORDER BY lr.created_at DESC
      `, [notebookId]);
      client.release();
      return result.rows;
    } catch (error) {
      console.error('Error fetching reflections:', error);
      return [];
    }
  }

  async createLearningReflection(reflectionData: InsertLearningReflection): Promise<SelectLearningReflection> {
    try {
      const client = await pool.connect();
      const result = await client.query(`
        INSERT INTO learning_reflections (notebook_id, page_id, reflection_type, title, content, mood, time_spent, tags)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `, [
        reflectionData.notebookId,
        reflectionData.pageId || null,
        reflectionData.reflectionType || 'general',
        reflectionData.title,
        reflectionData.content,
        reflectionData.mood || null,
        reflectionData.timeSpent || null,
        reflectionData.tags || []
      ]);
      client.release();
      return result.rows[0];
    } catch (error) {
      console.error('Error creating reflection:', error);
      throw error;
    }
  }
}

export const simpleDbStorage = new SimpleDbStorage();