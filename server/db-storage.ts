import { eq, and, sql, or, desc } from "drizzle-orm";
import { db } from "./db";
import { 
  users, categories, courses, lessons, enrollments, lessonProgress,
  communityPosts, communityComments, communityTags, communityPostTags,
  communityPostInteractions, communityCommentInteractions, purchases,
  creditTransactions, creditPurchases,
  User, Category, Course, Lesson, Enrollment, LessonProgress,
  InsertUser, InsertCategory, InsertCourse, InsertLesson, InsertEnrollment, InsertLessonProgress,
  UpsertUser, CommunityPost, InsertCommunityPost, CommunityComment, InsertCommunityComment,
  CommunityTag, InsertCommunityTag, CommunityPostTag, InsertCommunityPostTag,
  CommunityPostInteraction, InsertCommunityPostInteraction,
  CommunityCommentInteraction, Purchase, InsertPurchase
} from "@shared/schema";
import { IStorage } from "./storage";

export class DbStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email));
    return result[0];
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = await this.getUser(userData.id);

    if (existingUser) {
      // Update existing user
      const updatedUser = {
        ...existingUser,
        email: userData.email,
        ...(userData.password && { password: userData.password }),
        firstName: userData.firstName,
        lastName: userData.lastName,
        profileImageUrl: userData.profileImageUrl,
        ...(userData.displayName && { displayName: userData.displayName }),
        ...(userData.bio !== undefined && { bio: userData.bio }),
        ...(userData.avatar !== undefined && { avatar: userData.avatar }),
        ...(userData.currency !== undefined && { currency: userData.currency }),
        ...(userData.isPublic !== undefined && { isPublic: userData.isPublic }),
        updatedAt: new Date(),
      };

      const result = await db.update(users)
        .set(updatedUser)
        .where(eq(users.id, userData.id))
        .returning();
      return result[0];
    } else {
      // Create new user
      const newUser = {
        id: userData.id,
        email: userData.email,
        password: userData.password || null,
        firstName: userData.firstName,
        lastName: userData.lastName,
        profileImageUrl: userData.profileImageUrl,
        displayName: userData.displayName || userData.firstName || 'Anonymous User',
        bio: userData.bio || null,
        avatar: userData.avatar || userData.profileImageUrl,
        currency: userData.currency || 0,
        isPublic: userData.isPublic !== undefined ? userData.isPublic : true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const result = await db.insert(users).values(newUser).returning();
      return result[0];
    }
  }

  async updateUser(id: string, user: Partial<User>): Promise<User | undefined> {
    const result = await db.update(users)
      .set({
        ...user,
        updatedAt: new Date()
      })
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async updateUserCurrency(id: string, amount: number): Promise<User | undefined> {
    const user = await this.getUser(id);
    if (!user) return undefined;

    const newCurrency = user.currency + amount;
    return this.updateUser(id, { currency: newCurrency });
  }

  async updateUserCredits(id: string, credits: number): Promise<User | undefined> {
    const user = await this.getUser(id);
    if (!user) return undefined;

    return this.updateUser(id, { credits: credits });
  }

  // Credit system operations
  async logCreditTransaction(transaction: {
    userId: string;
    operationType: string;
    aiModel: string;
    tokensUsed: number;
    creditsCost: number;
    contentGenerated: any;
    description?: string;
  }): Promise<void> {
    try {
      const transactionData = {
        userId: transaction.userId,
        operationType: transaction.operationType,
        aiModel: transaction.aiModel,
        tokensUsed: transaction.tokensUsed,
        creditsCost: transaction.creditsCost,
        contentGenerated: JSON.stringify(transaction.contentGenerated),
        description: transaction.description || null,
        createdAt: new Date()
      };
      
      await db.insert(creditTransactions).values(transactionData);
    } catch (error) {
      console.error('Error logging credit transaction:', error);
      throw error;
    }
  }

  async getUserCreditTransactions(userId: string, limit: number = 10): Promise<any[]> {
    try {
      const result = await db.select()
        .from(creditTransactions)
        .where(eq(creditTransactions.userId, userId))
        .orderBy(desc(creditTransactions.createdAt))
        .limit(limit);
      
      return result;
    } catch (error) {
      console.error('Error fetching user credit transactions:', error);
      return [];
    }
  }

  async logCreditPurchase(purchase: {
    userId: string;
    packageId: string;
    creditsAmount: number;
    priceUsd: number;
    stripePaymentIntentId: string;
    status: string;
  }): Promise<void> {
    try {
      const purchaseData = {
        userId: purchase.userId,
        packageId: purchase.packageId,
        creditsAmount: purchase.creditsAmount,
        priceUsd: purchase.priceUsd,
        stripePaymentIntentId: purchase.stripePaymentIntentId,
        status: purchase.status,
        createdAt: new Date()
      };
      
      await db.insert(creditPurchases).values(purchaseData);
    } catch (error) {
      console.error('Error logging credit purchase:', error);
      throw error;
    }
  }

  // Category operations
  async getAllCategories(): Promise<Category[]> {
    return db.select().from(categories);
  }

  async getCategoryById(id: number): Promise<Category | undefined> {
    const result = await db.select().from(categories).where(eq(categories.id, id));
    return result[0];
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const result = await db.insert(categories).values(category).returning();
    return result[0];
  }

  async updateCategoryCount(id: number): Promise<Category | undefined> {
    const category = await this.getCategoryById(id);
    if (!category) return undefined;

    const result = await db.update(categories)
      .set({ courseCount: category.courseCount + 1 })
      .where(eq(categories.id, id))
      .returning();
    return result[0];
  }

  // Course operations
  async getAllCourses(published?: boolean): Promise<Course[]> {
    try {
      if (published !== undefined) {
        return db.select().from(courses).where(eq(courses.published, published));
      }
      return db.select().from(courses);
    } catch (error) {
      console.error('Error fetching all courses:', error);
      throw error;
    }
  }

  async getCoursesByCategory(categoryId: number, published?: boolean): Promise<Course[]> {
    try {
      if (published !== undefined) {
        return db.select()
          .from(courses)
          .where(and(
            eq(courses.categoryId, categoryId),
            eq(courses.published, published)
          ));
      }
      return db.select().from(courses).where(eq(courses.categoryId, categoryId));
    } catch (error) {
      console.error('Error fetching courses by category:', error);
      throw error;
    }
  }

  async getCoursesByAuthor(authorId: string): Promise<Course[]> {
    try {
      const result = await db.select().from(courses).where(eq(courses.authorId, authorId));
      return result;
    } catch (error) {
      console.error('Error fetching courses by author:', error);
      throw error;
    }
  }

  async getCourseById(id: number): Promise<Course | undefined> {
    try {
      const result = await db.select().from(courses).where(eq(courses.id, id));
      return result[0];
    } catch (error) {
      console.error('Error fetching course by ID:', error);
      throw error;
    }
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    try {
      console.log('Creating course with data:', course);
      
      // Validate required fields
      if (!course.title || !course.description || !course.categoryId || !course.authorId) {
        throw new Error('Missing required fields: title, description, categoryId, and authorId are required');
      }
      
      // Ensure all required fields are present
      const courseData = {
        title: course.title.trim(),
        description: course.description.trim(),
        categoryId: Number(course.categoryId),
        authorId: course.authorId.toString(),
        price: Number(course.price) || 0,
        estimatedTime: course.estimatedTime?.trim() || null,
        thumbnail: course.thumbnail?.trim() || null,
        published: Boolean(course.published),

        lessonTheme: course.lessonTheme || 'standard',
        rating: 0,
        enrollmentCount: 0,
        hashtags: Array.isArray(course.hashtags) ? course.hashtags : [],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      console.log('Final course data before insertion:', courseData);

      // Test database connection first
      try {
        await db.select().from(courses).limit(1);
        console.log('Replit PostgreSQL connection successful');
      } catch (dbError) {
        console.error('Replit PostgreSQL connection failed:', dbError);
        throw new Error('Database connection failed. Please ensure PostgreSQL database is set up in Replit.');
      }

      const result = await db.insert(courses).values(courseData).returning();

      if (!result || result.length === 0) {
        throw new Error('Failed to create course - database insert returned no results');
      }

      // Update category course count (non-blocking)
      try {
        await this.updateCategoryCount(courseData.categoryId);
      } catch (error) {
        console.error('Failed to update category count (non-critical):', error);
        // Don't fail the entire operation if category count update fails
      }

      console.log('Course created successfully:', result[0]);
      return result[0];
    } catch (error) {
      console.error('Error in createCourse method:', error);
      
      // Provide more specific error messages
      if (error instanceof Error) {
        if (error.message.includes('Database connection failed')) {
          throw error; // Re-throw the specific database error
        }
        if (error.message.includes('foreign key')) {
          throw new Error('Invalid category or author ID provided');
        }
        if (error.message.includes('unique constraint') || error.message.includes('duplicate')) {
          throw new Error('A course with this title already exists');
        }
        if (error.message.includes('connect') || error.message.includes('ENOTFOUND') || error.message.includes('getaddrinfo')) {
          throw new Error('Database server unreachable. Please ensure PostgreSQL database is set up in Replit.');
        }
        if (error.message.includes('database') && error.message.includes('does not exist')) {
          throw new Error('Database does not exist. Please run migrations first.');
        }
      }
      
      throw new Error(`Failed to create course: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async updateCourse(id: number, course: Partial<Course>): Promise<Course | undefined> {
    const result = await db.update(courses)
      .set({
        ...course,
        updatedAt: new Date()
      })
      .where(eq(courses.id, id))
      .returning();
    return result[0];
  }

  async deleteCourse(id: number): Promise<boolean> {
    try {
      // 1. Get all lessons for this course (we need their IDs)
      const courseLessons = await db.select().from(lessons).where(eq(lessons.courseId, id));
      const lessonIds = courseLessons.map(lesson => lesson.id);

      // 2. Delete lesson progress records for all lessons in this course
      if (lessonIds.length > 0) {
        for (const lessonId of lessonIds) {
          await db.delete(lessonProgress).where(eq(lessonProgress.lessonId, lessonId));
        }
      }

      // 3. Delete all lessons associated with this course
      await db.delete(lessons).where(eq(lessons.courseId, id));

      // 4. Delete any enrollments for this course
      await db.delete(enrollments).where(eq(enrollments.courseId, id));

      // 5. Update community posts that reference this course (set courseId to null)
      await db.update(communityPosts)
        .set({ courseId: null })
        .where(eq(communityPosts.courseId, id));

      // 6. Finally delete the course itself
      await db.delete(courses).where(eq(courses.id, id));

      console.log(`Successfully deleted course ID: ${id} and all related records`);
      return true;
    } catch (error) {
      console.error("Error in deleteCourse:", error);
      throw error;
    }
  }

  // Lesson operations
  async getLessonsByCourse(courseId: number): Promise<Lesson[]> {
    try {
      const result = await db.select().from(lessons).where(eq(lessons.courseId, courseId));
      return result;
    } catch (error) {
      console.error('Error fetching lessons by course:', error);
      throw error;
    }
  }

  async getLessonById(id: number): Promise<Lesson | undefined> {
    try {
      const result = await db.select().from(lessons).where(eq(lessons.id, id));
      return result[0];
    } catch (error) {
      console.error('Error fetching lesson by ID:', error);
      throw error;
    }
  }

  async createLesson(lesson: InsertLesson): Promise<Lesson> {
    const result = await db.insert(lessons).values(lesson).returning();
    return result[0];
  }

  async updateLesson(id: number, lesson: Partial<Lesson>): Promise<Lesson | undefined> {
    const result = await db.update(lessons)
      .set({
        ...lesson,
        updatedAt: new Date()
      })
      .where(eq(lessons.id, id))
      .returning();
    return result[0];
  }

  async deleteLesson(id: number): Promise<boolean> {
    await db.delete(lessons).where(eq(lessons.id, id));
    return true;
  }

  // Enrollment operations
  async getEnrollmentsByUser(userId: string): Promise<Enrollment[]> {
    return db.select().from(enrollments).where(eq(enrollments.userId, userId));
  }

  async getEnrollmentsByCourse(courseId: number): Promise<Enrollment[]> {
    return db.select().from(enrollments).where(eq(enrollments.courseId, courseId));
  }

  async getEnrollmentByCourseAndUser(courseId: number, userId: string): Promise<Enrollment | undefined> {
    const result = await db.select()
      .from(enrollments)
      .where(
        and(
          eq(enrollments.courseId, courseId),
          eq(enrollments.userId, userId)
        )
      );
    return result[0];
  }

  async createEnrollment(enrollment: InsertEnrollment): Promise<Enrollment> {
    const result = await db.insert(enrollments).values(enrollment).returning();

    // Update course enrollment count
    const course = await this.getCourseById(enrollment.courseId);
    if (course) {
      await this.updateCourse(course.id, {
        enrollmentCount: course.enrollmentCount + 1
      });
    }

    return result[0];
  }

  async updateEnrollmentProgress(id: number, progress: number): Promise<Enrollment | undefined> {
    const result = await db.update(enrollments)
      .set({ 
        progress,
        updatedAt: new Date()
      })
      .where(eq(enrollments.id, id))
      .returning();
    return result[0];
  }

  async completeEnrollment(id: number): Promise<Enrollment | undefined> {
    const result = await db.update(enrollments)
      .set({ 
        completed: true,
        progress: 100,
        updatedAt: new Date()
      })
      .where(eq(enrollments.id, id))
      .returning();
    return result[0];
  }

  // Lesson Progress operations
  async getLessonProgressByUser(userId: string, lessonId: number): Promise<LessonProgress | undefined> {
    const result = await db.select()
      .from(lessonProgress)
      .where(
        and(
          eq(lessonProgress.userId, userId),
          eq(lessonProgress.lessonId, lessonId)
        )
      );
    return result[0];
  }

  async createLessonProgress(progress: InsertLessonProgress): Promise<LessonProgress> {
    const result = await db.insert(lessonProgress).values(progress).returning();
    return result[0];
  }

  async updateLessonProgress(id: number, completed: boolean, rating?: number): Promise<LessonProgress | undefined> {
    const updates: Partial<LessonProgress> = { 
      completed,
      updatedAt: new Date()
    };

    if (rating !== undefined) {
      updates.rating = rating;
    }

    const result = await db.update(lessonProgress)
      .set(updates)
      .where(eq(lessonProgress.id, id))
      .returning();
    return result[0];
  }

  // Community posts operations
  async getAllCommunityPosts(limit?: number, offset?: number): Promise<CommunityPost[]> {
    let query = db.select().from(communityPosts).orderBy(communityPosts.createdAt);

    if (limit !== undefined) {
      query = query.limit(limit);
    }

    if (offset !== undefined) {
      query = query.offset(offset);
    }

    return await query;
  }

  async getCommunityPostsByCategory(categoryId: number, limit?: number, offset?: number): Promise<CommunityPost[]> {
    let query = db.select()
      .from(communityPosts)
      .where(eq(communityPosts.categoryId, categoryId))
      .orderBy(communityPosts.createdAt);

    if (limit !== undefined) {
      query = query.limit(limit);
    }

    if (offset !== undefined) {
      query = query.offset(offset);
    }

    return await query;
  }

  async getCommunityPostsByCourse(courseId: number, limit?: number, offset?: number): Promise<CommunityPost[]> {
    let query = db.select()
      .from(communityPosts)
      .where(eq(communityPosts.courseId, courseId))
      .orderBy(communityPosts.createdAt);

    if (limit !== undefined) {
      query = query.limit(limit);
    }

    if (offset !== undefined) {
      query = query.offset(offset);
    }

    return await query;
  }

  async getCommunityPostsByUser(userId: string, limit?: number, offset?: number): Promise<CommunityPost[]> {
    let query = db.select()
      .from(communityPosts)
      .where(eq(communityPosts.userId, userId))
      .orderBy(communityPosts.createdAt);

    if (limit !== undefined) {
      query = query.limit(limit);
    }

    if (offset !== undefined) {
      query = query.offset(offset);
    }

    return await query;
  }

  async getCommunityPostById(id: number): Promise<CommunityPost | undefined> {
    const result = await db.select().from(communityPosts).where(eq(communityPosts.id, id));
    return result[0];
  }

  async createCommunityPost(post: InsertCommunityPost): Promise<CommunityPost> {
    const result = await db.insert(communityPosts).values(post).returning();
    return result[0];
  }

  async updateCommunityPost(id: number, post: Partial<CommunityPost>): Promise<CommunityPost | undefined> {
    const result = await db.update(communityPosts)
      .set({
        ...post,
        updatedAt: new Date()
      })
      .where(eq(communityPosts.id, id))
      .returning();
    return result[0];
  }

  async deleteCommunityPost(id: number): Promise<boolean> {
    await db.delete(communityPosts).where(eq(communityPosts.id, id));
    return true;
  }

  async incrementPostViews(id: number): Promise<CommunityPost | undefined> {
    const post = await this.getCommunityPostById(id);
    if (!post) return undefined;

    const result = await db.update(communityPosts)
      .set({ views: post.views + 1 })
      .where(eq(communityPosts.id, id))
      .returning();
    return result[0];
  }

  // Community comments operations
  async getCommentsByPost(postId: number): Promise<CommunityComment[]> {
    return db.select().from(communityComments).where(eq(communityComments.postId, postId));
  }

  async getCommentById(id: number): Promise<CommunityComment | undefined> {
    const result = await db.select().from(communityComments).where(eq(communityComments.id, id));
    return result[0];
  }

  async createComment(comment: InsertCommunityComment): Promise<CommunityComment> {
    const result = await db.insert(communityComments).values(comment).returning();
    return result[0];
  }

  async updateComment(id: number, comment: Partial<CommunityComment>): Promise<CommunityComment | undefined> {
    const result = await db.update(communityComments)
      .set({
        ...comment,
        updatedAt: new Date()
      })
      .where(eq(communityComments.id, id))
      .returning();
    return result[0];
  }

  async deleteComment(id: number): Promise<boolean> {
    await db.delete(communityComments).where(eq(communityComments.id, id));
    return true;
  }

  async markCommentAsAccepted(id: number): Promise<CommunityComment | undefined> {
    const result = await db.update(communityComments)
      .set({ isAcceptedAnswer: true })
      .where(eq(communityComments.id, id))
      .returning();
    return result[0];
  }

  // Community tags operations
  async getAllTags(): Promise<CommunityTag[]> {
    return db.select().from(communityTags);
  }

  async getTagById(id: number): Promise<CommunityTag | undefined> {
    const result = await db.select().from(communityTags).where(eq(communityTags.id, id));
    return result[0];
  }

  async createTag(tag: InsertCommunityTag): Promise<CommunityTag> {
    const result = await db.insert(communityTags).values(tag).returning();
    return result[0];
  }

  // Post-Tag operations
  async addTagToPost(postId: number, tagId: number): Promise<CommunityPostTag> {
    const postTag = { postId, tagId };
    const result = await db.insert(communityPostTags).values(postTag).returning();
    return result[0];
  }

  async removeTagFromPost(postId: number, tagId: number): Promise<boolean> {
    await db.delete(communityPostTags)
      .where(
        and(
          eq(communityPostTags.postId, postId),
          eq(communityPostTags.tagId, tagId)
        )
      );
    return true;
  }

  async getTagsByPost(postId: number): Promise<CommunityTag[]> {
    const query = db.select({
      tag: communityTags
    })
    .from(communityPostTags)
    .innerJoin(communityTags, eq(communityPostTags.tagId, communityTags.id))
    .where(eq(communityPostTags.postId, postId));

    const results = await query;
    return results.map(r => r.tag);
  }

  // Post interactions
  async addPostInteraction(interaction: InsertCommunityPostInteraction): Promise<CommunityPostInteraction> {
    const result = await db.insert(communityPostInteractions).values(interaction).returning();

    // Update post upvotes if this is an upvote interaction
    if (interaction.type === 'upvote') {
      const post = await this.getCommunityPostById(interaction.postId);
      if (post) {
        await this.updateCommunityPost(post.id, {
          upvotes: post.upvotes + 1
        });
      }
    }

    return result[0];
  }

  async removePostInteraction(userId: string, postId: number, type: string): Promise<boolean> {
    await db.delete(communityPostInteractions)
      .where(
        and(
          eq(communityPostInteractions.userId, userId),
          eq(communityPostInteractions.postId, postId),
          eq(communityPostInteractions.type, type)
        )
      );

    // Update post upvotes if this was an upvote interaction
    if (type === 'upvote') {
      const post = await this.getCommunityPostById(postId);
      if (post && post.upvotes > 0) {
        await this.updateCommunityPost(post.id, {
          upvotes: post.upvotes - 1
        });
      }
    }

    return true;
  }

  async getPostInteractions(postId: number, type: string): Promise<CommunityPostInteraction[]> {
    return db.select()
      .from(communityPostInteractions)
      .where(
        and(
          eq(communityPostInteractions.postId, postId),
          eq(communityPostInteractions.type, type)
        )
      );
  }

  // Comment interactions
  async addCommentInteraction(interaction: InsertCommunityCommentInteraction): Promise<CommunityCommentInteraction> {
    const result = await db.insert(communityCommentInteractions).values(interaction).returning();

    // Update comment upvotes if this is an upvote interaction
    if (interaction.type === 'upvote') {
      const comment = await this.getCommentById(interaction.commentId);
      if (comment) {
        await this.updateComment(comment.id, {
          upvotes: comment.upvotes + 1
        });
      }
    }

    return result[0];
  }

  async removeCommentInteraction(userId: string, commentId: number, type: string): Promise<boolean> {
    await db.delete(communityCommentInteractions)
      .where(
        and(
          eq(communityCommentInteractions.userId, userId),
          eq(communityCommentInteractions.commentId, commentId),
          eq(communityCommentInteractions.type, type)
        )
      );

    // Update comment upvotes if this was an upvote interaction
    if (type === 'upvote') {
      const comment = await this.getCommentById(commentId);
      if (comment && comment.upvotes > 0) {
        await this.updateComment(comment.id, {
          upvotes: comment.upvotes - 1
        });
      }
    }

    return true;
  }

  // SEARCH OPERATIONS

  async searchCourses(query: string, isHashtagSearch: boolean = false): Promise<any[]> {
    try {
      if (isHashtagSearch) {
        // Search by hashtags
        const result = await db.select({
          id: courses.id,
          title: courses.title,
          description: courses.description,
          hashtags: courses.hashtags,
          authorId: courses.authorId,
          thumbnail: courses.thumbnail,
          rating: courses.rating,
          enrollmentCount: courses.enrollmentCount,
          authorName: users.firstName,
        })
        .from(courses)
        .leftJoin(users, eq(courses.authorId, users.id))
        .where(
          and(
            eq(courses.published, true),
            sql`${courses.hashtags} && ARRAY[${query}]::text[]`
          )
        );
        return result;
      } else {
        // Search by title and description
        const result = await db.select({
          id: courses.id,
          title: courses.title,
          description: courses.description,
          hashtags: courses.hashtags,
          authorId: courses.authorId,
          thumbnail: courses.thumbnail,
          rating: courses.rating,
          enrollmentCount: courses.enrollmentCount,
          authorName: users.firstName,
        })
        .from(courses)
        .leftJoin(users, eq(courses.authorId, users.id))
        .where(
          and(
            eq(courses.published, true),
            or(
              sql`LOWER(${courses.title}) LIKE ${'%' + query + '%'}`,
              sql`LOWER(${courses.description}) LIKE ${'%' + query + '%'}`,
              sql`EXISTS (SELECT 1 FROM unnest(${courses.hashtags}) AS tag WHERE LOWER(tag) LIKE ${'%' + query + '%'})`
            )
          )
        );
        return result;
      }
    } catch (error) {
      console.error("Error searching courses:", error);
      return [];
    }
  }

  async searchLessons(query: string, isHashtagSearch: boolean = false): Promise<any[]> {
    try {
      if (isHashtagSearch) {
        // Search by hashtags
        const result = await db.select({
          id: lessons.id,
          title: lessons.title,
          description: sql`COALESCE(${lessons.content}->>'description', '')`.as('description'),
          hashtags: lessons.hashtags,
          courseId: lessons.courseId,
          courseName: courses.title,
        })
        .from(lessons)
        .leftJoin(courses, eq(lessons.courseId, courses.id))
        .where(
          and(
            eq(courses.published, true),
            sql`${lessons.hashtags} && ARRAY[${query}]::text[]`
          )
        );
        return result;
      } else {
        // Search by title and content
        const result = await db.select({
          id: lessons.id,
          title: lessons.title,
          description: sql`COALESCE(${lessons.content}->>'description', '')`.as('description'),
          hashtags: lessons.hashtags,
          courseId: lessons.courseId,
          courseName: courses.title,
        })
        .from(lessons)
        .leftJoin(courses, eq(lessons.courseId, courses.id))
        .where(
          and(
            eq(courses.published, true),
            or(
              sql`LOWER(${lessons.title}) LIKE ${'%' + query + '%'}`,
              sql`LOWER(${lessons.content}::text) LIKE ${'%' + query + '%'}`,
              sql`EXISTS (SELECT 1 FROM unnest(${lessons.hashtags}) AS tag WHERE LOWER(tag) LIKE ${'%' + query + '%'})`
            )
          )
        );
        return result;
      }
    } catch (error) {
      console.error("Error searching lessons:", error);
      return [];
    }
  }

  async getPopularHashtags(limit: number = 20): Promise<string[]> {
    try {
      // Return empty array for now since hashtags column doesn't exist yet
      // This will be updated when hashtags are properly implemented
      return [];
    } catch (error) {
      console.error('Error fetching popular hashtags:', error);
      return [];
    }
  }

  // Purchase operations
  async createPurchase(purchase: InsertPurchase): Promise<Purchase> {
    const result = await db.insert(purchases).values({
      ...purchase,
      currency: purchase.currency || "usd"
    }).returning();
    return result[0];
  }

  async getUserPurchases(userId: string): Promise<Purchase[]> {
    return await db.select().from(purchases).where(eq(purchases.userId, userId));
  }

  async getUserPurchase(userId: string, courseId: number): Promise<Purchase | undefined> {
    const result = await db.select().from(purchases)
      .where(and(eq(purchases.userId, userId), eq(purchases.courseId, courseId)));
    return result[0];
  }
}