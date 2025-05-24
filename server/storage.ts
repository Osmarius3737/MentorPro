import { 
  User, InsertUser, UpsertUser, 
  Category, InsertCategory,
  Course, InsertCourse,
  Lesson, InsertLesson,
  Enrollment, InsertEnrollment,
  LessonProgress, InsertLessonProgress,
  CommunityPost, InsertCommunityPost,
  CommunityComment, InsertCommunityComment,
  CommunityTag, InsertCommunityTag,
  CommunityPostTag,
  CommunityPostInteraction, InsertCommunityPostInteraction,
  CommunityCommentInteraction, InsertCommunityCommentInteraction
} from "@shared/schema";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  upsertUser(userData: UpsertUser): Promise<User>;
  updateUser(id: string, user: Partial<User>): Promise<User | undefined>;
  updateUserCurrency(id: string, amount: number): Promise<User | undefined>;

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
  getEnrollmentByCourseAndUser(courseId: number, userId: string): Promise<Enrollment | undefined>;
  createEnrollment(enrollment: InsertEnrollment): Promise<Enrollment>;
  updateEnrollmentProgress(id: number, progress: number): Promise<Enrollment | undefined>;
  completeEnrollment(id: number): Promise<Enrollment | undefined>;

  // Lesson progress operations
  getLessonProgressByUser(userId: string, lessonId: number): Promise<LessonProgress | undefined>;
  createLessonProgress(progress: InsertLessonProgress): Promise<LessonProgress>;
  updateLessonProgress(id: number, completed: boolean, rating?: number): Promise<LessonProgress | undefined>;

  // Community post operations
  getAllCommunityPosts(limit?: number, offset?: number): Promise<CommunityPost[]>;
  getCommunityPostsByCategory(categoryId: number, limit?: number, offset?: number): Promise<CommunityPost[]>;
  getCommunityPostsByCourse(courseId: number, limit?: number, offset?: number): Promise<CommunityPost[]>;
  getCommunityPostsByUser(userId: string, limit?: number, offset?: number): Promise<CommunityPost[]>;
  getCommunityPostById(id: number): Promise<CommunityPost | undefined>;
  createCommunityPost(post: InsertCommunityPost): Promise<CommunityPost>;
  updateCommunityPost(id: number, post: Partial<CommunityPost>): Promise<CommunityPost | undefined>;
  deleteCommunityPost(id: number): Promise<boolean>;
  incrementPostViews(id: number): Promise<CommunityPost | undefined>;

  // Community comment operations
  getCommentsByPost(postId: number): Promise<CommunityComment[]>;
  getCommentById(id: number): Promise<CommunityComment | undefined>;
  createComment(comment: InsertCommunityComment): Promise<CommunityComment>;
  updateComment(id: number, comment: Partial<CommunityComment>): Promise<CommunityComment | undefined>;
  deleteComment(id: number): Promise<boolean>;
  markCommentAsAccepted(id: number): Promise<CommunityComment | undefined>;

  // Tag operations
  getAllTags(): Promise<CommunityTag[]>;
  getTagById(id: number): Promise<CommunityTag | undefined>;
  createTag(tag: InsertCommunityTag): Promise<CommunityTag>;
  addTagToPost(postId: number, tagId: number): Promise<CommunityPostTag>;
  removeTagFromPost(postId: number, tagId: number): Promise<boolean>;
  getTagsByPost(postId: number): Promise<CommunityTag[]>;

  // Interaction operations
  addPostInteraction(interaction: InsertCommunityPostInteraction): Promise<CommunityPostInteraction>;
  removePostInteraction(userId: string, postId: number, type: string): Promise<boolean>;
  getPostInteractions(postId: number, type: string): Promise<CommunityPostInteraction[]>;
  addCommentInteraction(interaction: InsertCommunityCommentInteraction): Promise<CommunityCommentInteraction>;
  removeCommentInteraction(userId: string, commentId: number, type: string): Promise<boolean>;
  getCommentInteractions(commentId: number, type: string): Promise<CommunityCommentInteraction[]>;
}

// Import the actual storage implementation
import { DbStorage } from './db-storage';

// Create a single instance of the storage
export const storage = new DbStorage();