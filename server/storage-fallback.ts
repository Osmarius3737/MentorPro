// Fallback storage that works without database connection
export interface User {
  id: string;
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  displayName?: string;
  avatar?: string;
  bio?: string;
  isPublic: boolean;
  currency: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Course {
  id: number;
  title: string;
  description: string;
  hashtags: string[];
  authorId: string;
  published: boolean;
  lessonTheme: string;
  price: number;
  estimatedTime: string;
  thumbnail: string;
  enrollmentCount: number;
  rating: number;
  categoryId: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Lesson {
  id: number;
  courseId: number;
  title: string;
  content: any;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Enrollment {
  id: number;
  userId: string;
  courseId: number;
  progress: number;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class FallbackStorage {
  private users = new Map<string, User>();
  private courses = new Map<number, Course>();
  private lessons = new Map<number, Lesson>();
  private enrollments = new Map<string, Enrollment[]>();
  private nextCourseId = 1;
  private nextLessonId = 1;
  private nextEnrollmentId = 1;

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Create demo user
    const demoUser: User = {
      id: '123456',
      email: 'user@example.com',
      firstName: 'Demo',
      lastName: 'User',
      displayName: 'Demo User',
      avatar: 'https://github.com/shadcn.png',
      bio: 'Demo user for testing',
      isPublic: true,
      currency: 500,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.set(demoUser.id, demoUser);

    // Create sample courses
    const sampleCourses: Course[] = [
      {
        id: 1,
        title: 'Introduction to JavaScript',
        description: 'Learn the basics of JavaScript programming',
        hashtags: ['javascript', 'programming', 'beginner'],
        authorId: '123456',
        published: true,
        lessonTheme: 'standard',
        price: 0,
        estimatedTime: '2 hours',
        thumbnail: '',
        enrollmentCount: 50,
        rating: 5,
        categoryId: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 2,
        title: 'React Fundamentals',
        description: 'Master React.js from the ground up',
        hashtags: ['react', 'javascript', 'frontend'],
        authorId: '123456',
        published: true,
        lessonTheme: 'standard',
        price: 0,
        estimatedTime: '4 hours',
        thumbnail: '',
        enrollmentCount: 30,
        rating: 5,
        categoryId: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    sampleCourses.forEach(course => {
      this.courses.set(course.id, course);
    });

    this.nextCourseId = 3;
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const users = Array.from(this.users.values());
    return users.find(user => user.email === email);
  }

  async createUser(userData: Partial<User> & { id: string }): Promise<User> {
    const user: User = {
      email: userData.email || '',
      firstName: userData.firstName || '',
      lastName: userData.lastName || '',
      displayName: userData.displayName || undefined,
      avatar: userData.avatar || undefined,
      bio: userData.bio || undefined,
      isPublic: userData.isPublic ?? true,
      currency: userData.currency || 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...userData
    };
    this.users.set(user.id, user);
    return user;
  }

  async updateUser(id: string, userData: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    // Ensure display name is updated when first/last name changes
    const updatedUserData = { ...userData };
    if (userData.firstName || userData.lastName) {
      const firstName = userData.firstName || user.firstName;
      const lastName = userData.lastName || user.lastName;
      if (!userData.displayName) {
        updatedUserData.displayName = `${firstName} ${lastName}`.trim();
      }
    }
    
    const updatedUser = { ...user, ...updatedUserData, updatedAt: new Date() };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Course methods
  async getAllCourses(): Promise<Course[]> {
    return Array.from(this.courses.values());
  }

  async getCourseById(id: number): Promise<Course | undefined> {
    return this.courses.get(id);
  }

  async getCoursesByAuthor(authorId: string): Promise<Course[]> {
    return Array.from(this.courses.values()).filter(course => course.authorId === authorId);
  }

  async createCourse(courseData: Omit<Course, 'id' | 'createdAt' | 'updatedAt'>): Promise<Course> {
    const course: Course = {
      id: this.nextCourseId++,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...courseData,
      categoryId: courseData.categoryId || 1 // Default category if not provided
    };
    this.courses.set(course.id, course);
    return course;
  }

  async updateCourse(id: number, courseData: Partial<Course>): Promise<Course | undefined> {
    const course = this.courses.get(id);
    if (!course) return undefined;
    
    const updatedCourse = { ...course, ...courseData, updatedAt: new Date() };
    this.courses.set(id, updatedCourse);
    return updatedCourse;
  }

  async deleteCourse(id: number): Promise<boolean> {
    return this.courses.delete(id);
  }

  // Lesson methods
  async getLessonsByCourse(courseId: number): Promise<Lesson[]> {
    return Array.from(this.lessons.values()).filter(lesson => lesson.courseId === courseId);
  }

  async getLessonById(id: number): Promise<Lesson | undefined> {
    return this.lessons.get(id);
  }

  async createLesson(lessonData: Omit<Lesson, 'id' | 'createdAt' | 'updatedAt'>): Promise<Lesson> {
    const lesson: Lesson = {
      id: this.nextLessonId++,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...lessonData
    };
    this.lessons.set(lesson.id, lesson);
    return lesson;
  }

  async updateLesson(id: number, lessonData: Partial<Lesson>): Promise<Lesson | undefined> {
    const lesson = this.lessons.get(id);
    if (!lesson) return undefined;
    
    const updatedLesson = { ...lesson, ...lessonData, updatedAt: new Date() };
    this.lessons.set(id, updatedLesson);
    return updatedLesson;
  }

  async deleteLesson(id: number): Promise<boolean> {
    return this.lessons.delete(id);
  }

  // Enrollment methods
  async getUserEnrollments(userId: string): Promise<Enrollment[]> {
    return this.enrollments.get(userId) || [];
  }

  async createEnrollment(userId: string, courseId: number): Promise<Enrollment> {
    const enrollment: Enrollment = {
      id: this.nextEnrollmentId++,
      userId,
      courseId,
      progress: 0,
      completed: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const userEnrollments = this.enrollments.get(userId) || [];
    userEnrollments.push(enrollment);
    this.enrollments.set(userId, userEnrollments);
    
    return enrollment;
  }

  async deleteEnrollment(userId: string, courseId: number): Promise<boolean> {
    const userEnrollments = this.enrollments.get(userId);
    if (!userEnrollments) return false;

    const filteredEnrollments = userEnrollments.filter(e => e.courseId !== courseId);
    this.enrollments.set(userId, filteredEnrollments);
    return filteredEnrollments.length < userEnrollments.length;
  }
}

export const fallbackStorage = new FallbackStorage();