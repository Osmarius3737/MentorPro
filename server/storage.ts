import {
  users, categories, courses, lessons, enrollments, lessonProgress,
  communityPosts, communityComments, communityTags, communityPostTags,
  communityPostInteractions, communityCommentInteractions, purchases,
  creditTransactions, creditPurchases,
  type User, type InsertUser, type UpsertUser,
  type Category, type InsertCategory,
  type Course, type InsertCourse,
  type Lesson, type InsertLesson,
  type Enrollment, type InsertEnrollment,
  type LessonProgress, type InsertLessonProgress,
  type CommunityPost, type InsertCommunityPost,
  type CommunityComment, type InsertCommunityComment,
  type CommunityTag, type InsertCommunityTag,
  type CommunityPostTag, type InsertCommunityPostTag,
  type CommunityPostInteraction, type InsertCommunityPostInteraction,
  type CommunityCommentInteraction, type InsertCommunityCommentInteraction,
  type Purchase, type InsertPurchase
} from "@shared/schema";

// Storage interface for all CRUD operations
export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, user: Partial<User>): Promise<User | undefined>;
  updateUserCurrency(id: string, amount: number): Promise<User | undefined>;
  updateUserCredits(id: string, credits: number): Promise<User | undefined>;
  
  // Credit system operations
  logCreditTransaction(transaction: {
    userId: string;
    operationType: string;
    aiModel: string;
    tokensUsed: number;
    creditsCost: number;
    contentGenerated: any;
    description?: string;
  }): Promise<void>;
  getUserCreditTransactions(userId: string, limit?: number): Promise<any[]>;
  logCreditPurchase(purchase: {
    userId: string;
    packageId: string;
    creditsAmount: number;
    priceUsd: number;
    stripePaymentIntentId: string;
    status: string;
  }): Promise<void>;
  
  // Category operations
  getAllCategories(): Promise<Category[]>;
  getCategoryById(id: number): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategoryCount(id: number): Promise<Category | undefined>;
  
  // Course operations
  getAllCourses(published?: boolean): Promise<Course[]>;
  getCoursesByCategory(categoryId: number, published?: boolean): Promise<Course[]>;
  getCoursesByAuthor(authorId: string): Promise<Course[]>;
  getCourseById(id: number): Promise<Course | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: number, course: Partial<Course>): Promise<Course | undefined>;
  deleteCourse(id: number): Promise<boolean>;
  
  // Lesson operations
  getLessonsByCourse(courseId: number): Promise<Lesson[]>;
  getLessonById(id: number): Promise<Lesson | undefined>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  updateLesson(id: number, lesson: Partial<Lesson>): Promise<Lesson | undefined>;
  deleteLesson(id: number): Promise<boolean>;
  
  // Enrollment operations
  getEnrollmentsByUser(userId: string): Promise<Enrollment[]>;
  getEnrollmentsByCourse(courseId: number): Promise<Enrollment[]>;
  getEnrollmentByCourseAndUser(courseId: number, userId: string): Promise<Enrollment | undefined>;
  createEnrollment(enrollment: InsertEnrollment): Promise<Enrollment>;
  updateEnrollmentProgress(id: number, progress: number): Promise<Enrollment | undefined>;
  completeEnrollment(id: number): Promise<Enrollment | undefined>;
  
  // Lesson Progress operations
  getLessonProgressByUser(userId: string, lessonId: number): Promise<LessonProgress | undefined>;
  createLessonProgress(progress: InsertLessonProgress): Promise<LessonProgress>;
  updateLessonProgress(id: number, completed: boolean, rating?: number): Promise<LessonProgress | undefined>;
  
  // Community posts operations
  getAllCommunityPosts(limit?: number, offset?: number): Promise<CommunityPost[]>;
  getCommunityPostsByCategory(categoryId: number, limit?: number, offset?: number): Promise<CommunityPost[]>;
  getCommunityPostsByCourse(courseId: number, limit?: number, offset?: number): Promise<CommunityPost[]>;
  getCommunityPostsByUser(userId: string, limit?: number, offset?: number): Promise<CommunityPost[]>;
  getCommunityPostById(id: number): Promise<CommunityPost | undefined>;
  createCommunityPost(post: InsertCommunityPost): Promise<CommunityPost>;
  updateCommunityPost(id: number, post: Partial<CommunityPost>): Promise<CommunityPost | undefined>;
  deleteCommunityPost(id: number): Promise<boolean>;
  incrementPostViews(id: number): Promise<CommunityPost | undefined>;
  
  // Community comments operations
  getCommentsByPost(postId: number): Promise<CommunityComment[]>;
  getCommentById(id: number): Promise<CommunityComment | undefined>;
  createComment(comment: InsertCommunityComment): Promise<CommunityComment>;
  updateComment(id: number, comment: Partial<CommunityComment>): Promise<CommunityComment | undefined>;
  deleteComment(id: number): Promise<boolean>;
  markCommentAsAccepted(id: number): Promise<CommunityComment | undefined>;
  
  // Community tags operations
  getAllTags(): Promise<CommunityTag[]>;
  getTagById(id: number): Promise<CommunityTag | undefined>;
  createTag(tag: InsertCommunityTag): Promise<CommunityTag>;
  
  // Post-Tag operations
  addTagToPost(postId: number, tagId: number): Promise<CommunityPostTag>;
  removeTagFromPost(postId: number, tagId: number): Promise<boolean>;
  getTagsByPost(postId: number): Promise<CommunityTag[]>;
  
  // Post interactions
  addPostInteraction(interaction: InsertCommunityPostInteraction): Promise<CommunityPostInteraction>;
  removePostInteraction(userId: string, postId: number, type: string): Promise<boolean>;
  getPostInteractions(postId: number, type: string): Promise<CommunityPostInteraction[]>;
  
  // Comment interactions
  addCommentInteraction(interaction: InsertCommunityCommentInteraction): Promise<CommunityCommentInteraction>;
  removeCommentInteraction(userId: string, commentId: number, type: string): Promise<boolean>;
  
  // Purchase operations
  createPurchase(purchase: InsertPurchase): Promise<Purchase>;
  getUserPurchases(userId: string): Promise<Purchase[]>;
  getUserPurchase(userId: string, courseId: number): Promise<Purchase | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private categories: Map<number, Category>;
  private courses: Map<number, Course>;
  private lessons: Map<number, Lesson>;
  private enrollments: Map<number, Enrollment>;
  private lessonProgress: Map<number, LessonProgress>;
  
  // Community data structures
  private communityPosts: Map<number, CommunityPost>;
  private communityComments: Map<number, CommunityComment>;
  private communityTags: Map<number, CommunityTag>;
  private communityPostTags: Map<string, CommunityPostTag>; // composite key postId-tagId
  private communityPostInteractions: Map<string, CommunityPostInteraction>; // composite key userId-postId-type
  private communityCommentInteractions: Map<string, CommunityCommentInteraction>; // composite key userId-commentId-type
  private purchases: Map<number, Purchase>;
  
  private categoryCount: number;
  private courseCount: number;
  private lessonCount: number;
  private enrollmentCount: number;
  private lessonProgressCount: number;
  
  // Community counters
  private communityPostCount: number;
  private communityCommentCount: number;
  private communityTagCount: number;
  private purchaseCount: number;
  
  private userCount: number;

  constructor() {
    this.users = new Map();
    this.categories = new Map();
    this.courses = new Map();
    this.lessons = new Map();
    this.enrollments = new Map();
    this.lessonProgress = new Map();
    
    // Initialize community data structures
    this.communityPosts = new Map();
    this.communityComments = new Map();
    this.communityTags = new Map();
    this.communityPostTags = new Map();
    this.communityPostInteractions = new Map();
    this.communityCommentInteractions = new Map();
    this.purchases = new Map();
    
    this.userCount = 1;
    this.categoryCount = 1;
    this.courseCount = 1;
    this.lessonCount = 1;
    this.enrollmentCount = 1;
    this.lessonProgressCount = 1;
    
    // Initialize community counters
    this.communityPostCount = 1;
    this.communityCommentCount = 1;
    this.communityTagCount = 1;
    this.purchaseCount = 1;

    // Initialize with some categories
    this.initializeCategories();
  }

  private initializeCategories() {
    const initialCategories: InsertCategory[] = [
      {
        name: "Languages",
        description: "Learn new languages and improve your communication skills",
        icon: "language",
        color: "primary",
      },
      {
        name: "Programming",
        description: "Master coding and software development",
        icon: "code",
        color: "secondary",
      },
      {
        name: "Arts & Design",
        description: "Explore your creativity through art and design",
        icon: "brush",
        color: "accent",
      },
      {
        name: "Science",
        description: "Discover the wonders of scientific knowledge",
        icon: "science",
        color: "rose",
      }
    ];

    initialCategories.forEach(category => {
      this.createCategory(category);
    });
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = await this.getUser(userData.id);
    
    if (existingUser) {
      // Update existing user
      const updatedUser: User = {
        ...existingUser,
        email: userData.email,
        ...(userData.password && { password: userData.password }),
        firstName: userData.firstName,
        lastName: userData.lastName,
        profileImageUrl: userData.profileImageUrl,
        displayName: userData.displayName || existingUser.displayName,
        ...(userData.bio !== undefined && { bio: userData.bio }),
        ...(userData.avatar !== undefined && { avatar: userData.avatar }),
        ...(userData.currency !== undefined && { currency: userData.currency }),
        ...(userData.isPublic !== undefined && { isPublic: userData.isPublic }),
        updatedAt: new Date(),
      };
      
      this.users.set(userData.id, updatedUser);
      return updatedUser;
    } else {
      // Create new user
      const newUser: User = {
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
        credits: 0,
        isPublic: userData.isPublic !== undefined ? userData.isPublic : true,
        stripeCustomerId: null,
        stripeSubscriptionId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      this.users.set(userData.id, newUser);
      return newUser;
    }
  }

  async updateUser(id: string, userData: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updatedUser: User = {
      ...user,
      ...userData,
      updatedAt: new Date(),
    };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async updateUserCurrency(id: string, amount: number): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser: User = {
      ...user,
      currency: user.currency + amount,
      updatedAt: new Date(),
    };
    
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async updateUserCredits(id: string, credits: number): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser: User = {
      ...user,
      credits: credits,
      updatedAt: new Date(),
    };
    
    this.users.set(id, updatedUser);
    return updatedUser;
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
    // For MemStorage, we'll just log to console - in production this would go to database
    console.log('Credit transaction:', transaction);
  }

  async getUserCreditTransactions(userId: string, limit?: number): Promise<any[]> {
    // For MemStorage, return empty array - in production this would query database
    return [];
  }

  async logCreditPurchase(purchase: {
    userId: string;
    packageId: string;
    creditsAmount: number;
    priceUsd: number;
    stripePaymentIntentId: string;
    status: string;
  }): Promise<void> {
    // For MemStorage, we'll just log to console - in production this would go to database
    console.log('Credit purchase:', purchase);
  }

  // Category operations
  async getAllCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async getCategoryById(id: number): Promise<Category | undefined> {
    return this.categories.get(id);
  }

  async createCategory(categoryData: InsertCategory): Promise<Category> {
    const id = this.categoryCount++;
    const category: Category = {
      ...categoryData,
      id,
      courseCount: 0,
    };
    this.categories.set(id, category);
    return category;
  }

  async updateCategoryCount(id: number): Promise<Category | undefined> {
    const category = this.categories.get(id);
    if (!category) return undefined;

    const updatedCategory: Category = {
      ...category,
      courseCount: category.courseCount + 1,
    };
    this.categories.set(id, updatedCategory);
    return updatedCategory;
  }

  // Course operations
  async getAllCourses(published?: boolean): Promise<Course[]> {
    const allCourses = Array.from(this.courses.values());
    if (published !== undefined) {
      return allCourses.filter(course => course.published === published);
    }
    return allCourses;
  }

  async getCoursesByCategory(categoryId: number, published?: boolean): Promise<Course[]> {
    const allCourses = Array.from(this.courses.values());
    const filtered = allCourses.filter(course => course.categoryId === categoryId);
    
    if (published !== undefined) {
      return filtered.filter(course => course.published === published);
    }
    return filtered;
  }

  async getCoursesByAuthor(authorId: string): Promise<Course[]> {
    return Array.from(this.courses.values()).filter(
      course => course.authorId === authorId
    );
  }

  async getCourseById(id: number): Promise<Course | undefined> {
    return this.courses.get(id);
  }

  async createCourse(courseData: InsertCourse): Promise<Course> {
    const id = this.courseCount++;
    const timestamp = new Date();
    const course: Course = {
      ...courseData,
      id,
      enrollmentCount: 0,
      rating: 0,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    this.courses.set(id, course);
    
    // Update category course count
    await this.updateCategoryCount(courseData.categoryId);
    
    return course;
  }

  async updateCourse(id: number, courseData: Partial<Course>): Promise<Course | undefined> {
    const course = this.courses.get(id);
    if (!course) return undefined;

    const updatedCourse: Course = {
      ...course,
      ...courseData,
      updatedAt: new Date(),
    };
    this.courses.set(id, updatedCourse);
    return updatedCourse;
  }

  async deleteCourse(id: number): Promise<boolean> {
    return this.courses.delete(id);
  }

  // Lesson operations
  async getLessonsByCourse(courseId: number): Promise<Lesson[]> {
    return Array.from(this.lessons.values())
      .filter(lesson => lesson.courseId === courseId)
      .sort((a, b) => a.order - b.order);
  }

  async getLessonById(id: number): Promise<Lesson | undefined> {
    return this.lessons.get(id);
  }

  async createLesson(lessonData: InsertLesson): Promise<Lesson> {
    const id = this.lessonCount++;
    const timestamp = new Date();
    const lesson: Lesson = {
      ...lessonData,
      id,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    this.lessons.set(id, lesson);
    return lesson;
  }

  async updateLesson(id: number, lessonData: Partial<Lesson>): Promise<Lesson | undefined> {
    const lesson = this.lessons.get(id);
    if (!lesson) return undefined;

    const updatedLesson: Lesson = {
      ...lesson,
      ...lessonData,
      updatedAt: new Date(),
    };
    this.lessons.set(id, updatedLesson);
    return updatedLesson;
  }

  async deleteLesson(id: number): Promise<boolean> {
    return this.lessons.delete(id);
  }

  // Enrollment operations
  async getEnrollmentsByUser(userId: string): Promise<Enrollment[]> {
    return Array.from(this.enrollments.values()).filter(
      enrollment => enrollment.userId === userId
    );
  }

  async getEnrollmentsByCourse(courseId: number): Promise<Enrollment[]> {
    return Array.from(this.enrollments.values()).filter(
      enrollment => enrollment.courseId === courseId
    );
  }

  async getEnrollmentByCourseAndUser(courseId: number, userId: string): Promise<Enrollment | undefined> {
    return Array.from(this.enrollments.values()).find(
      enrollment => enrollment.courseId === courseId && enrollment.userId === userId
    );
  }

  async createEnrollment(enrollmentData: InsertEnrollment): Promise<Enrollment> {
    const id = this.enrollmentCount++;
    const timestamp = new Date();
    const enrollment: Enrollment = {
      ...enrollmentData,
      id,
      progress: 0,
      completed: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    this.enrollments.set(id, enrollment);
    
    // Update course enrollment count
    const course = this.courses.get(enrollmentData.courseId);
    if (course) {
      const updatedCourse: Course = {
        ...course,
        enrollmentCount: course.enrollmentCount + 1,
      };
      this.courses.set(course.id, updatedCourse);
    }
    
    return enrollment;
  }

  async updateEnrollmentProgress(id: number, progress: number): Promise<Enrollment | undefined> {
    const enrollment = this.enrollments.get(id);
    if (!enrollment) return undefined;

    const updatedEnrollment: Enrollment = {
      ...enrollment,
      progress,
      updatedAt: new Date(),
    };
    this.enrollments.set(id, updatedEnrollment);
    return updatedEnrollment;
  }

  async completeEnrollment(id: number): Promise<Enrollment | undefined> {
    const enrollment = this.enrollments.get(id);
    if (!enrollment) return undefined;

    const updatedEnrollment: Enrollment = {
      ...enrollment,
      completed: true,
      progress: 100,
      updatedAt: new Date(),
    };
    this.enrollments.set(id, updatedEnrollment);
    return updatedEnrollment;
  }

  // Lesson Progress operations
  async getLessonProgressByUser(userId: string, lessonId: number): Promise<LessonProgress | undefined> {
    return Array.from(this.lessonProgress.values()).find(
      progress => progress.userId === userId && progress.lessonId === lessonId
    );
  }

  async createLessonProgress(progressData: InsertLessonProgress): Promise<LessonProgress> {
    const id = this.lessonProgressCount++;
    const timestamp = new Date();
    const progress: LessonProgress = {
      id,
      userId: progressData.userId,
      lessonId: progressData.lessonId,
      completed: progressData.completed || false,
      rating: progressData.rating || null,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    this.lessonProgress.set(id, progress);
    return progress;
  }

  async updateLessonProgress(id: number, completed: boolean, rating?: number): Promise<LessonProgress | undefined> {
    const progress = this.lessonProgress.get(id);
    if (!progress) return undefined;

    const updatedProgress: LessonProgress = {
      ...progress,
      completed,
      ...(rating !== undefined && { rating }),
      updatedAt: new Date(),
    };
    this.lessonProgress.set(id, updatedProgress);
    return updatedProgress;
  }

  // COMMUNITY POSTS OPERATIONS
  
  async getAllCommunityPosts(limit?: number, offset?: number): Promise<CommunityPost[]> {
    const posts = Array.from(this.communityPosts.values());
    const sortedPosts = posts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    if (limit && offset) {
      return sortedPosts.slice(offset, offset + limit);
    } else if (limit) {
      return sortedPosts.slice(0, limit);
    }
    
    return sortedPosts;
  }
  
  async getCommunityPostsByCategory(categoryId: number, limit?: number, offset?: number): Promise<CommunityPost[]> {
    const posts = Array.from(this.communityPosts.values())
      .filter(post => post.categoryId === categoryId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    if (limit && offset) {
      return posts.slice(offset, offset + limit);
    } else if (limit) {
      return posts.slice(0, limit);
    }
    
    return posts;
  }
  
  async getCommunityPostsByCourse(courseId: number, limit?: number, offset?: number): Promise<CommunityPost[]> {
    const posts = Array.from(this.communityPosts.values())
      .filter(post => post.courseId === courseId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    if (limit && offset) {
      return posts.slice(offset, offset + limit);
    } else if (limit) {
      return posts.slice(0, limit);
    }
    
    return posts;
  }
  
  async getCommunityPostsByUser(userId: string, limit?: number, offset?: number): Promise<CommunityPost[]> {
    const posts = Array.from(this.communityPosts.values())
      .filter(post => post.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    if (limit && offset) {
      return posts.slice(offset, offset + limit);
    } else if (limit) {
      return posts.slice(0, limit);
    }
    
    return posts;
  }
  
  async getCommunityPostById(id: number): Promise<CommunityPost | undefined> {
    return this.communityPosts.get(id);
  }
  
  async createCommunityPost(postData: InsertCommunityPost): Promise<CommunityPost> {
    const id = this.communityPostCount++;
    const timestamp = new Date();
    
    const post: CommunityPost = {
      id,
      title: postData.title,
      content: postData.content,
      userId: postData.userId,
      type: postData.type || 'question',
      categoryId: postData.categoryId || null,
      courseId: postData.courseId || null,
      upvotes: 0,
      views: 0,
      isPinned: false,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    
    this.communityPosts.set(id, post);
    return post;
  }
  
  async updateCommunityPost(id: number, postData: Partial<CommunityPost>): Promise<CommunityPost | undefined> {
    const post = this.communityPosts.get(id);
    if (!post) return undefined;
    
    const updatedPost: CommunityPost = {
      ...post,
      ...postData,
      updatedAt: new Date()
    };
    
    this.communityPosts.set(id, updatedPost);
    return updatedPost;
  }
  
  async deleteCommunityPost(id: number): Promise<boolean> {
    if (!this.communityPosts.has(id)) return false;
    
    // Delete all comments for this post
    const commentsToDelete = Array.from(this.communityComments.values())
      .filter(comment => comment.postId === id)
      .map(comment => comment.id);
    
    for (const commentId of commentsToDelete) {
      this.communityComments.delete(commentId);
    }
    
    // Delete all post tags
    const postTagsToDelete = Array.from(this.communityPostTags.entries())
      .filter(([key]) => key.startsWith(`${id}-`))
      .map(([key]) => key);
    
    for (const key of postTagsToDelete) {
      this.communityPostTags.delete(key);
    }
    
    // Delete all interactions with this post
    const interactionsToDelete = Array.from(this.communityPostInteractions.entries())
      .filter(([key]) => key.includes(`-${id}-`))
      .map(([key]) => key);
    
    for (const key of interactionsToDelete) {
      this.communityPostInteractions.delete(key);
    }
    
    // Finally delete the post
    this.communityPosts.delete(id);
    return true;
  }
  
  async incrementPostViews(id: number): Promise<CommunityPost | undefined> {
    const post = this.communityPosts.get(id);
    if (!post) return undefined;
    
    const updatedPost: CommunityPost = {
      ...post,
      views: post.views + 1
    };
    
    this.communityPosts.set(id, updatedPost);
    return updatedPost;
  }
  
  // COMMUNITY COMMENTS OPERATIONS
  
  async getCommentsByPost(postId: number): Promise<CommunityComment[]> {
    return Array.from(this.communityComments.values())
      .filter(comment => comment.postId === postId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }
  
  async getCommentById(id: number): Promise<CommunityComment | undefined> {
    return this.communityComments.get(id);
  }
  
  async createComment(commentData: InsertCommunityComment): Promise<CommunityComment> {
    const id = this.communityCommentCount++;
    const timestamp = new Date();
    
    const comment: CommunityComment = {
      ...commentData,
      id,
      upvotes: 0,
      isAcceptedAnswer: false,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    
    this.communityComments.set(id, comment);
    return comment;
  }
  
  async updateComment(id: number, commentData: Partial<CommunityComment>): Promise<CommunityComment | undefined> {
    const comment = this.communityComments.get(id);
    if (!comment) return undefined;
    
    const updatedComment: CommunityComment = {
      ...comment,
      ...commentData,
      updatedAt: new Date()
    };
    
    this.communityComments.set(id, updatedComment);
    return updatedComment;
  }
  
  async deleteComment(id: number): Promise<boolean> {
    if (!this.communityComments.has(id)) return false;
    
    // Delete all interactions with this comment
    const interactionsToDelete = Array.from(this.communityCommentInteractions.entries())
      .filter(([key]) => key.includes(`-${id}-`))
      .map(([key]) => key);
    
    for (const key of interactionsToDelete) {
      this.communityCommentInteractions.delete(key);
    }
    
    // Delete the comment
    this.communityComments.delete(id);
    return true;
  }
  
  async markCommentAsAccepted(id: number): Promise<CommunityComment | undefined> {
    const comment = this.communityComments.get(id);
    if (!comment) return undefined;
    
    // Reset any previously accepted answer for the post
    const previouslyAccepted = Array.from(this.communityComments.values())
      .filter(c => c.postId === comment.postId && c.isAcceptedAnswer);
    
    for (const accepted of previouslyAccepted) {
      this.communityComments.set(accepted.id, {
        ...accepted,
        isAcceptedAnswer: false,
        updatedAt: new Date()
      });
    }
    
    // Mark this comment as accepted
    const updatedComment: CommunityComment = {
      ...comment,
      isAcceptedAnswer: true,
      updatedAt: new Date()
    };
    
    this.communityComments.set(id, updatedComment);
    return updatedComment;
  }
  
  // COMMUNITY TAGS OPERATIONS
  
  async getAllTags(): Promise<CommunityTag[]> {
    return Array.from(this.communityTags.values());
  }
  
  async getTagById(id: number): Promise<CommunityTag | undefined> {
    return this.communityTags.get(id);
  }
  
  async createTag(tagData: InsertCommunityTag): Promise<CommunityTag> {
    const id = this.communityTagCount++;
    const timestamp = new Date();
    
    const tag: CommunityTag = {
      ...tagData,
      id,
      createdAt: timestamp
    };
    
    this.communityTags.set(id, tag);
    return tag;
  }
  
  // POST-TAG OPERATIONS
  
  async addTagToPost(postId: number, tagId: number): Promise<CommunityPostTag> {
    const key = `${postId}-${tagId}`;
    const postTag: CommunityPostTag = { postId, tagId };
    this.communityPostTags.set(key, postTag);
    return postTag;
  }
  
  async removeTagFromPost(postId: number, tagId: number): Promise<boolean> {
    const key = `${postId}-${tagId}`;
    return this.communityPostTags.delete(key);
  }
  
  async getTagsByPost(postId: number): Promise<CommunityTag[]> {
    const tagIds = Array.from(this.communityPostTags.entries())
      .filter(([key]) => key.startsWith(`${postId}-`))
      .map(([_, value]) => value.tagId);
    
    return tagIds.map(id => this.communityTags.get(id)).filter(Boolean) as CommunityTag[];
  }
  
  // POST INTERACTIONS
  
  async addPostInteraction(interaction: InsertCommunityPostInteraction): Promise<CommunityPostInteraction> {
    const { userId, postId, type } = interaction;
    const key = `${userId}-${postId}-${type}`;
    const timestamp = new Date();
    
    const newInteraction: CommunityPostInteraction = {
      ...interaction,
      createdAt: timestamp
    };
    
    this.communityPostInteractions.set(key, newInteraction);
    
    // If this is an upvote, increment the post's upvote count
    if (type === 'upvote') {
      const post = this.communityPosts.get(postId);
      if (post) {
        this.communityPosts.set(postId, {
          ...post,
          upvotes: post.upvotes + 1
        });
      }
    }
    
    return newInteraction;
  }
  
  async removePostInteraction(userId: string, postId: number, type: string): Promise<boolean> {
    const key = `${userId}-${postId}-${type}`;
    const result = this.communityPostInteractions.delete(key);
    
    // If this was an upvote, decrement the post's upvote count
    if (result && type === 'upvote') {
      const post = this.communityPosts.get(postId);
      if (post) {
        this.communityPosts.set(postId, {
          ...post,
          upvotes: Math.max(0, post.upvotes - 1)
        });
      }
    }
    
    return result;
  }
  
  async getPostInteractions(postId: number, type: string): Promise<CommunityPostInteraction[]> {
    return Array.from(this.communityPostInteractions.values())
      .filter(interaction => interaction.postId === postId && interaction.type === type);
  }
  
  // COMMENT INTERACTIONS
  
  async addCommentInteraction(interaction: InsertCommunityCommentInteraction): Promise<CommunityCommentInteraction> {
    const { userId, commentId, type } = interaction;
    const key = `${userId}-${commentId}-${type}`;
    const timestamp = new Date();
    
    const newInteraction: CommunityCommentInteraction = {
      ...interaction,
      createdAt: timestamp
    };
    
    this.communityCommentInteractions.set(key, newInteraction);
    
    // If this is an upvote, increment the comment's upvote count
    if (type === 'upvote') {
      const comment = this.communityComments.get(commentId);
      if (comment) {
        this.communityComments.set(commentId, {
          ...comment,
          upvotes: comment.upvotes + 1
        });
      }
    }
    
    return newInteraction;
  }
  
  async removeCommentInteraction(userId: string, commentId: number, type: string): Promise<boolean> {
    const key = `${userId}-${commentId}-${type}`;
    const result = this.communityCommentInteractions.delete(key);
    
    // If this was an upvote, decrement the comment's upvote count
    if (result && type === 'upvote') {
      const comment = this.communityComments.get(commentId);
      if (comment) {
        this.communityComments.set(commentId, {
          ...comment,
          upvotes: Math.max(0, comment.upvotes - 1)
        });
      }
    }
    
    return result;
  }

  // Purchase operations
  async createPurchase(purchase: InsertPurchase): Promise<Purchase> {
    const newPurchase: Purchase = {
      id: this.purchaseCount++,
      ...purchase,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.purchases.set(newPurchase.id, newPurchase);
    return newPurchase;
  }

  async getUserPurchases(userId: string): Promise<Purchase[]> {
    return Array.from(this.purchases.values()).filter(purchase => purchase.userId === userId);
  }

  async getUserPurchase(userId: string, courseId: number): Promise<Purchase | undefined> {
    return Array.from(this.purchases.values()).find(
      purchase => purchase.userId === userId && purchase.courseId === courseId
    );
  }
}

import { DbStorage } from "./db-storage";

// Use the database since it's now provisioned
// Use the working simple database storage since we have a working PostgreSQL connection
import { SimpleDbStorage } from './db-storage-simple';
export const storage = new SimpleDbStorage();
