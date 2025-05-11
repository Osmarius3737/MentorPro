import { create } from 'zustand';
import { Course, Category, Lesson, CourseWithDetails } from '@/types';
import { apiRequest } from '@/lib/queryClient';

interface CourseState {
  categories: Category[];
  featuredCourses: Course[];
  coursesByCategory: Record<number, Course[]>;
  currentCourse: CourseWithDetails | null;
  currentLessons: Lesson[];
  isLoading: boolean;
  error: string | null;
  
  fetchCategories: () => Promise<void>;
  fetchFeaturedCourses: () => Promise<void>;
  fetchCoursesByCategory: (categoryId: number) => Promise<void>;
  fetchCourseWithDetails: (courseId: number) => Promise<void>;
  fetchLessonsForCourse: (courseId: number) => Promise<void>;
  clearCurrentCourse: () => void;
  clearError: () => void;
}

const useCourseStore = create<CourseState>((set, get) => ({
  categories: [],
  featuredCourses: [],
  coursesByCategory: {},
  currentCourse: null,
  currentLessons: [],
  isLoading: false,
  error: null,
  
  fetchCategories: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch('/api/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      
      const categories = await response.json();
      set({ categories, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch categories', 
        isLoading: false
      });
    }
  },
  
  fetchFeaturedCourses: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch('/api/courses?published=true');
      if (!response.ok) throw new Error('Failed to fetch featured courses');
      
      const courses = await response.json();
      // Sort by enrollment count to get featured courses
      const featuredCourses = [...courses].sort((a, b) => b.enrollmentCount - a.enrollmentCount).slice(0, 8);
      set({ featuredCourses, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch featured courses', 
        isLoading: false
      });
    }
  },
  
  fetchCoursesByCategory: async (categoryId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`/api/courses/category/${categoryId}?published=true`);
      if (!response.ok) throw new Error('Failed to fetch courses by category');
      
      const courses = await response.json();
      set(state => ({ 
        coursesByCategory: {
          ...state.coursesByCategory,
          [categoryId]: courses
        },
        isLoading: false
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch courses by category', 
        isLoading: false
      });
    }
  },
  
  fetchCourseWithDetails: async (courseId) => {
    set({ isLoading: true, error: null });
    try {
      // Fetch course
      const courseResponse = await fetch(`/api/courses/${courseId}`);
      if (!courseResponse.ok) throw new Error('Failed to fetch course details');
      const course = await courseResponse.json();
      
      // Fetch author
      const authorResponse = await fetch(`/api/users/${course.authorId}`);
      if (!authorResponse.ok) throw new Error('Failed to fetch author');
      const author = await authorResponse.json();
      
      // Fetch category
      const categoryResponse = await fetch(`/api/categories/${course.categoryId}`);
      if (!categoryResponse.ok) throw new Error('Failed to fetch category');
      const category = await categoryResponse.json();
      
      // Fetch lessons count
      const lessonsResponse = await fetch(`/api/courses/${courseId}/lessons`);
      if (!lessonsResponse.ok) throw new Error('Failed to fetch lessons');
      const lessons = await lessonsResponse.json();
      
      // Combine data
      const courseWithDetails: CourseWithDetails = {
        ...course,
        author: {
          id: author.id,
          displayName: author.displayName,
          avatar: author.avatar
        },
        category,
        lessonCount: lessons.length
      };
      
      set({ 
        currentCourse: courseWithDetails,
        isLoading: false
      });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch course details', 
        isLoading: false
      });
    }
  },
  
  fetchLessonsForCourse: async (courseId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`/api/courses/${courseId}/lessons`);
      if (!response.ok) throw new Error('Failed to fetch lessons');
      
      const lessons = await response.json();
      set({ currentLessons: lessons, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch lessons', 
        isLoading: false
      });
    }
  },
  
  clearCurrentCourse: () => {
    set({ currentCourse: null, currentLessons: [] });
  },
  
  clearError: () => {
    set({ error: null });
  }
}));

export default useCourseStore;
