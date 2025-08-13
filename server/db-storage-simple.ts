import { pool, db } from './db-new';
import { users, categories, courses, lessons, enrollments, storedImages, languages, userLanguageProgress, lingqWords, userVocabulary, lessonProgress } from '../shared/schema-simple';
import type { User, InsertUser, Category, InsertCategory, Course, InsertCourse, Lesson, InsertLesson, Enrollment, InsertEnrollment, StoredImage, InsertStoredImage, Language, InsertLanguage, UserLanguageProgress, InsertUserLanguageProgress, LingqWord, InsertLingqWord, UserVocabulary, InsertUserVocabulary, LessonProgress, InsertLessonProgress } from '../shared/schema-simple';
import { eq, sql, and } from 'drizzle-orm';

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
          profileImageUrl: null,
          displayName: 'Demo User',
          avatar: 'https://github.com/shadcn.png',
          bio: 'Demo user for testing',
          isPublic: true,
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
      // First try to get the user to see if they exist
      const existingUser = await this.getUser(id);
      if (!existingUser) {
        console.log(`User ${id} not found in database, attempting to create...`);
        
        // Check if there's already a user with the provided email
        let userEmail = userData.email;
        if (userEmail) {
          const existingEmailUser = await this.getUserByEmail(userEmail);
          if (existingEmailUser) {
            console.log(`User with email ${userEmail} already exists with ID ${existingEmailUser.id}`);
            // If the existing user has the same email but different ID, we have a conflict
            // In this case, just update the existing user record with the new data
            return await this.updateUser(existingEmailUser.id, userData);
          }
        } else {
          // Generate a unique email if none provided
          userEmail = `user_${id}@mentor.local`;
        }
        
        // If user doesn't exist in database but exists in session, create them
        const newUserData = {
          id,
          email: userEmail,
          password: null,
          firstName: userData.firstName || 'User',
          lastName: userData.lastName || 'User',
          displayName: userData.displayName || `${userData.firstName || 'User'} ${userData.lastName || 'User'}`,
          bio: userData.bio || 'Learning enthusiast',
          avatar: userData.avatar || null,
          isPublic: userData.isPublic ?? true,
          currency: userData.currency || 0,
          credits: userData.credits || 0,
          role: 'user'
        };
        
        try {
          const createdUser = await this.createUser(newUserData);
          console.log('Created user in database:', createdUser.id);
          
          // Now update with the provided data
          const result = await db
            .update(users)
            .set({ ...userData, updatedAt: new Date() })
            .where(eq(users.id, id))
            .returning();
          return result[0];
        } catch (createError: any) {
          console.error('Error creating user during update:', createError);
          // If it's still a duplicate email error, try to find and update the existing user
          if (createError.code === '23505' && createError.constraint === 'users_email_key') {
            console.log('Duplicate email detected, trying to find existing user...');
            const existingEmailUser = await this.getUserByEmail(userEmail);
            if (existingEmailUser) {
              return await this.updateUser(existingEmailUser.id, userData);
            }
          }
          return undefined;
        }
      }
      
      const result = await db
        .update(users)
        .set({ ...userData, updatedAt: new Date() })
        .where(eq(users.id, id))
        .returning();
      return result[0];
    } catch (error) {
      console.error('Error updating user:', error);
      return undefined;
    }
  }

  async upsertUser(userData: any): Promise<User> {
    try {
      const existingUser = await this.getUser(userData.id);
      if (existingUser) {
        const updated = await this.updateUser(userData.id, userData);
        return updated!;
      } else {
        return await this.createUser(userData);
      }
    } catch (error) {
      console.error('Error upserting user:', error);
      throw new Error('Failed to upsert user');
    }
  }

  async updateUserCurrency(id: string, amount: number): Promise<User | undefined> {
    return this.updateUser(id, { currency: amount });
  }

  async updateUserCredits(id: string, credits: number): Promise<User | undefined> {
    return this.updateUser(id, { credits: credits });
  }

  async logCreditTransaction(transaction: any): Promise<void> {
    // Stub implementation for credit transactions
    console.log('Credit transaction logged:', transaction);
  }

  async getUserCreditTransactions(userId: string, limit?: number): Promise<any[]> {
    // Stub implementation
    return [];
  }

  async logCreditPurchase(purchase: any): Promise<void> {
    // Stub implementation for credit purchases
    console.log('Credit purchase logged:', purchase);
  }

  // Additional methods needed by IStorage interface
  async getAllTags(): Promise<any[]> {
    return [];
  }

  async getPopularHashtags(): Promise<any[]> {
    return [];
  }

  async searchCourses(query: string): Promise<any[]> {
    return [];
  }

  async searchLessons(query: string): Promise<any[]> {
    return [];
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
          language_id as "languageId",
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
        lessonTheme: row.lessonTheme || 'standard',
        languageId: row.languageId || null
      }));
      
      return transformedCourses;
    } catch (error) {
      console.error('Failed to connect to Neon database:', error);
      return Array.from(this.fallbackCourses.values());
    }
  }

  async getLanguageCourses(languageId: string): Promise<Course[]> {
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
          type,
          language_id as "languageId",
          1 as "currentVersion",
          created_at as "createdAt", 
          updated_at as "updatedAt"
        FROM courses 
        WHERE type = 'language' AND language_id = $1
        ORDER BY id
      `;
      
      const client = await pool.connect();
      const result = await client.query(rawQuery, [languageId]);
      client.release();
      
      console.log(`Retrieved ${result.rows.length} language courses for ${languageId} from Neon database`);
      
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
      console.error('Failed to get language courses from Neon database:', error);
      return [];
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
      const result = await db.insert(courses).values(courseData).returning();

      if (!result || result.length === 0) {
        throw new Error('Failed to create course - no result returned');
      }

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
      const { currentVersion, id: courseId, createdAt, updatedAt, rating, ...validCourseData } = courseData as any;
      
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
      
      // Ensure order is set - if not provided, get the next order number for this course
      if (lessonData.order === null || lessonData.order === undefined) {
        const existingLessons = await db.select().from(lessons).where(eq(lessons.courseId, lessonData.courseId));
        const maxOrder = existingLessons.length > 0 ? Math.max(...existingLessons.map(l => l.order)) : -1;
        lessonData.order = maxOrder + 1;
      }
      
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
        courseId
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

  // Enrolled user features methods
  async getUserStudyStats(userId: string, courseId: number): Promise<any> {
    try {
      // For now, return mock data since we don't have the tables set up yet
      // This would normally query the user_study_stats table
      return {
        currentStreak: Math.floor(Math.random() * 10) + 1,
        longestStreak: Math.floor(Math.random() * 20) + 5,
        totalStudyDays: Math.floor(Math.random() * 30) + 10,
        totalLessonsCompleted: Math.floor(Math.random() * 5),
        totalQuizzesCompleted: Math.floor(Math.random() * 10),
        averageScore: Math.floor(Math.random() * 30) + 70,
        lastStudyDate: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error getting user study stats:', error);
      return null;
    }
  }

  async getUserAchievements(userId: string, courseId: number): Promise<any[]> {
    try {
      // For now, return mock achievements since we don't have the tables set up yet
      // This would normally query the user_achievements table
      const mockAchievements = [
        {
          id: 1,
          title: "First Steps",
          description: "Complete your first lesson",
          badgeIcon: "🚀",
          badgeColor: "emerald",
          earnedAt: new Date().toISOString()
        },
        {
          id: 2,
          title: "Streak Master",
          description: "Study for 3 days in a row",
          badgeIcon: "🔥",
          badgeColor: "orange",
          earnedAt: new Date().toISOString()
        },
        {
          id: 3,
          title: "Vocabulary Pro",
          description: "Learn 50 new words",
          badgeIcon: "📚",
          badgeColor: "blue",
          earnedAt: new Date().toISOString()
        }
      ];
      
      return mockAchievements.slice(0, Math.floor(Math.random() * 3) + 1);
    } catch (error) {
      console.error('Error getting user achievements:', error);
      return [];
    }
  }

  // Image storage methods
  async saveImageRecord(imageData: InsertStoredImage): Promise<StoredImage> {
    try {
      const rawQuery = `
        INSERT INTO stored_images (id, original_url, filename, mime_type, size, lesson_id, block_id, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
        RETURNING *
      `;
      
      const client = await pool.connect();
      const result = await client.query(rawQuery, [
        imageData.id,
        imageData.originalUrl,
        imageData.filename,
        imageData.mimeType,
        imageData.size,
        imageData.lessonId || null,
        imageData.blockId || null
      ]);
      client.release();
      
      return result.rows[0];
    } catch (error) {
      console.error('Error saving image record:', error);
      throw new Error('Failed to save image record');
    }
  }

  async getImageRecord(imageId: string): Promise<StoredImage | undefined> {
    try {
      const rawQuery = `
        SELECT * FROM stored_images WHERE id = $1 LIMIT 1
      `;
      
      const client = await pool.connect();
      const result = await client.query(rawQuery, [imageId]);
      client.release();
      
      return result.rows[0] || undefined;
    } catch (error) {
      console.error('Error fetching image record:', error);
      return undefined;
    }
  }

  async getImagesByLessonId(lessonId: number): Promise<StoredImage[]> {
    try {
      const rawQuery = `
        SELECT * FROM stored_images WHERE lesson_id = $1 ORDER BY created_at
      `;
      
      const client = await pool.connect();
      const result = await client.query(rawQuery, [lessonId]);
      client.release();
      
      return result.rows;
    } catch (error) {
      console.error('Error fetching images by lesson ID:', error);
      return [];
    }
  }

  async deleteImageRecord(imageId: string): Promise<boolean> {
    try {
      const rawQuery = `
        DELETE FROM stored_images WHERE id = $1
      `;
      
      const client = await pool.connect();
      const result = await client.query(rawQuery, [imageId]);
      client.release();
      
      return result.rowCount > 0;
    } catch (error) {
      console.error('Error deleting image record:', error);
      return false;
    }
  }

  // Language methods
  async getAllLanguages(): Promise<Language[]> {
    try {
      const rawQuery = `
        SELECT id, name, native_name, flag, direction, family, total_speakers, difficulty_level, created_at, updated_at
        FROM languages 
        ORDER BY name
      `;
      
      const client = await pool.connect();
      const result = await client.query(rawQuery);
      client.release();
      
      return result.rows.map(row => ({
        id: row.id,
        name: row.name,
        nativeName: row.native_name,
        flag: row.flag,
        direction: row.direction,
        family: row.family,
        totalSpeakers: row.total_speakers,
        difficultyLevel: row.difficulty_level,
        createdAt: row.created_at,
        updatedAt: row.updated_at
      }));
    } catch (error) {
      console.error('Error getting languages:', error);
      return [];
    }
  }

  async createLanguage(languageData: InsertLanguage): Promise<Language> {
    try {
      const result = await db.insert(languages).values(languageData).returning();
      return result[0];
    } catch (error) {
      console.error('Error creating language:', error);
      throw new Error('Failed to create language');
    }
  }

  // User language progress methods
  async getUserLanguageProgress(userId: string): Promise<UserLanguageProgress[]> {
    try {
      return await db.select().from(userLanguageProgress).where(eq(userLanguageProgress.userId, userId));
    } catch (error) {
      console.error('Error getting user language progress:', error);
      return [];
    }
  }

  async getUserLanguageProgressForLanguage(userId: string, languageId: string): Promise<UserLanguageProgress | undefined> {
    try {
      const result = await db.select().from(userLanguageProgress)
        .where(and(eq(userLanguageProgress.userId, userId), eq(userLanguageProgress.languageId, languageId)))
        .limit(1);
      return result[0];
    } catch (error) {
      console.error('Error getting user language progress for language:', error);
      return undefined;
    }
  }

  async createUserLanguageProgress(progressData: InsertUserLanguageProgress): Promise<UserLanguageProgress> {
    try {
      const result = await db.insert(userLanguageProgress).values(progressData).returning();
      return result[0];
    } catch (error) {
      console.error('Error creating user language progress:', error);
      throw new Error('Failed to create user language progress');
    }
  }

  async updateUserLanguageProgress(userId: string, languageId: string, progressData: Partial<UserLanguageProgress>): Promise<UserLanguageProgress | undefined> {
    try {
      const result = await db.update(userLanguageProgress)
        .set({ ...progressData, updatedAt: new Date() })
        .where(and(eq(userLanguageProgress.userId, userId), eq(userLanguageProgress.languageId, languageId)))
        .returning();
      return result[0];
    } catch (error) {
      console.error('Error updating user language progress:', error);
      return undefined;
    }
  }

  // LingQ words methods
  async getUserLingqWords(userId: string, languageId?: string): Promise<LingqWord[]> {
    try {
      if (languageId) {
        return await db.select().from(lingqWords)
          .where(and(eq(lingqWords.userId, userId), eq(lingqWords.languageId, languageId)))
          .orderBy(lingqWords.createdAt);
      } else {
        return await db.select().from(lingqWords)
          .where(eq(lingqWords.userId, userId))
          .orderBy(lingqWords.createdAt);
      }
    } catch (error) {
      console.error('Error getting user vocabulary words:', error);
      return [];
    }
  }

  async createLingqWord(wordData: InsertLingqWord): Promise<LingqWord> {
    try {
      const result = await db.insert(lingqWords).values(wordData).returning();
      return result[0];
    } catch (error) {
      console.error('Error creating LingQ word:', error);
      throw new Error('Failed to create LingQ word');
    }
  }

  async updateLingqWord(wordId: number, wordData: Partial<LingqWord>): Promise<LingqWord | undefined> {
    try {
      const result = await db.update(lingqWords)
        .set({ ...wordData, updatedAt: new Date() })
        .where(eq(lingqWords.id, wordId))
        .returning();
      return result[0];
    } catch (error) {
      console.error('Error updating LingQ word:', error);
      return undefined;
    }
  }

  async deleteLingqWord(wordId: number): Promise<boolean> {
    try {
      await db.delete(lingqWords).where(eq(lingqWords.id, wordId));
      return true;
    } catch (error) {
      console.error('Error deleting LingQ word:', error);
      return false;
    }
  }

  // User vocabulary methods
  async getUserVocabulary(userId: string): Promise<UserVocabulary[]> {
    try {
      return await db.select().from(userVocabulary).where(eq(userVocabulary.userId, userId));
    } catch (error) {
      console.error('Error getting user vocabulary:', error);
      return [];
    }
  }

  async createUserVocabulary(vocabularyData: InsertUserVocabulary): Promise<UserVocabulary> {
    try {
      const result = await db.insert(userVocabulary).values(vocabularyData).returning();
      return result[0];
    } catch (error) {
      console.error('Error creating user vocabulary:', error);
      throw new Error('Failed to create user vocabulary');
    }
  }

  async updateUserVocabulary(vocabularyId: number, vocabularyData: Partial<UserVocabulary>): Promise<UserVocabulary | undefined> {
    try {
      const result = await db.update(userVocabulary)
        .set({ ...vocabularyData, updatedAt: new Date() })
        .where(eq(userVocabulary.id, vocabularyId))
        .returning();
      return result[0];
    } catch (error) {
      console.error('Error updating user vocabulary:', error);
      return undefined;
    }
  }

  // Lesson progress methods
  async getLessonProgress(userId: string, lessonId: number): Promise<LessonProgress | undefined> {
    try {
      const result = await db.select().from(lessonProgress)
        .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)))
        .limit(1);
      return result[0];
    } catch (error) {
      console.error('Error getting lesson progress:', error);
      return undefined;
    }
  }

  async createLessonProgress(progressData: InsertLessonProgress): Promise<LessonProgress> {
    try {
      const result = await db.insert(lessonProgress).values(progressData).returning();
      return result[0];
    } catch (error) {
      console.error('Error creating lesson progress:', error);
      throw new Error('Failed to create lesson progress');
    }
  }

  async updateLessonProgress(userId: string, lessonId: number, progressData: Partial<LessonProgress>): Promise<LessonProgress | undefined> {
    try {
      const result = await db.update(lessonProgress)
        .set({ ...progressData, updatedAt: new Date() })
        .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)))
        .returning();
      return result[0];
    } catch (error) {
      console.error('Error updating lesson progress:', error);
      return undefined;
    }
  }

  // Additional methods can be added here as needed
}

export const simpleDbStorage = new SimpleDbStorage();