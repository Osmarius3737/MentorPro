export interface Category {
  id: number;
  name: string;
  description: string;
  icon: string;
  color: string;
  courseCount: number;
}

export interface Course {
  id: number;
  title: string;
  description: string;
  authorId: string;
  authorName?: string;
  thumbnail?: string;
  imageUrl?: string;
  categoryId: number;
  categoryName?: string;
  price: number;
  rating: number;
  enrollmentCount: number;
  lessonCount?: number;
  difficulty?: string;
  estimatedDuration?: string;
  isFeatured?: boolean;
  createdAt: string;
  updatedAt: string;
  published: boolean;
  estimatedTime?: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  displayName: string;
  avatar?: string;
  bio?: string;
  currency: number;
  isPublic?: boolean;
  createdAt: string;
}

export interface Lesson {
  id: number;
  courseId: number;
  title: string;
  content: LessonContent;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Enrollment {
  id: number;
  userId: number;
  courseId: number;
  progress: number;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LessonProgress {
  id: number;
  userId: number;
  lessonId: number;
  completed: boolean;
  rating?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Author {
  id: number;
  displayName: string;
  avatar?: string;
}

export type LessonBlock = 
  | { type: 'text'; content: string }
  | { type: 'image'; url: string; alt: string }
  | { type: 'video'; url: string }
  | { type: 'audio'; url: string }
  | { type: 'quiz'; questions: QuizQuestion[] };

export interface QuizQuestion {
  question: string;
  options: string[];
  correctOptionIndex: number;
}

export interface LessonContent {
  blocks: LessonBlock[];
}

export interface EnrolledCourseWithDetails extends Enrollment {
  course: Course;
  author: Author;
}

export interface CourseWithDetails extends Course {
  author: Author;
  category: Category;
  lessonCount: number;
}
