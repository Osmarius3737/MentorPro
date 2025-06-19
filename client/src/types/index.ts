export interface Category {
  id: number;
  name: string;
  description: string;
  icon: string;
  color: string;
  courseCount: number;
}

export type CourseTheme = 'standard' | 'dna' | 'galaxy' | 'language' | 'rpg';

export interface DNAThemeSettings {
  enableBranching: boolean;
  scientificMode: boolean;
  diagramSupport: boolean;
}

export interface GalaxyThemeSettings {
  enableNonLinear: boolean;
  hiddenPlanets: boolean;
  explorationMode: boolean;
}

export interface LanguageThemeSettings {
  sourceLanguage: string;
  targetLanguage: string;
  audioSupport: boolean;
  dailyStreakEnabled: boolean;
}

export interface RPGThemeSettings {
  characterName: string;
  startingLevel: number;
  enableCutscenes: boolean;
  storyMode: boolean;
  difficulty: 'easy' | 'normal' | 'hard';
}

export type ThemeSettings = DNAThemeSettings | GalaxyThemeSettings | LanguageThemeSettings | RPGThemeSettings;

export interface Course {
  id: number;
  title: string;
  description: string;
  authorId: number;
  thumbnail?: string;
  categoryId: number;
  price: number;
  rating: number;
  enrollmentCount: number;
  createdAt: string;
  updatedAt: string;
  published: boolean;
  estimatedTime?: string;
  estimatedDuration?: string;
  theme: CourseTheme;
  themeSettings?: ThemeSettings;
  lessonTheme?: string;
  featured?: boolean;
  tags?: string[];
  averageRating?: number;
  lessonCount?: number;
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