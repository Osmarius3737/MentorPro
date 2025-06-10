import { create } from 'zustand';
import { Course, Category, Lesson, CourseWithDetails } from '@/types';
import { apiRequest } from '@/lib/queryClient';

interface CourseState {
  categories: Category[];
  featuredCourses: Course[];
  authoredCourses: Course[];
  coursesByCategory: Record<number, Course[]>;
  currentCourse: CourseWithDetails | null;
  currentLessons: Lesson[];
  isLoading: boolean;
  error: string | null;
  
  fetchCategories: () => Promise<void>;
  fetchFeaturedCourses: () => Promise<void>;
  fetchAuthoredCourses: (userId: string) => Promise<void>;
  fetchCoursesByCategory: (categoryId: number) => Promise<void>;
  fetchCourseWithDetails: (courseId: number) => Promise<void>;
  fetchLessonsForCourse: (courseId: number) => Promise<void>;
  clearCurrentCourse: () => void;
  clearError: () => void;
}

const useCourseStore = create<CourseState>((set, get) => ({
  categories: [],
  featuredCourses: [],
  authoredCourses: [],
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
      // Sort by enrollment count to get featured courses, show only published courses
      const featuredCourses = [...courses].sort((a, b) => (b.enrollmentCount || 0) - (a.enrollmentCount || 0));
      set({ featuredCourses, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch featured courses', 
        isLoading: false
      });
    }
  },

  fetchAuthoredCourses: async (userId: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`/api/courses/author/${userId}`);
      if (!response.ok) throw new Error('Failed to fetch authored courses');
      
      const authoredCourses = await response.json();
      console.log(`Fetched ${authoredCourses.length} authored courses for user ${userId}`);
      set({ authoredCourses, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch authored courses', 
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
      if (courseResponse.status === 404) {
        throw new Error('Course not found');
      }
      if (!courseResponse.ok) {
        throw new Error('Failed to fetch course details');
      }
      
      const courseText = await courseResponse.text();
      const course = courseText ? JSON.parse(courseText) : null;
      
      if (!course) {
        throw new Error('Course not found');
      }
      
      // Fetch author
      let author = null;
      try {
        const authorResponse = await fetch(`/api/users/${course.authorId}`);
        if (authorResponse.ok) {
          const authorText = await authorResponse.text();
          author = authorText ? JSON.parse(authorText) : null;
        }
      } catch (e) {
        // Silently handle author fetch failure - will use fallback
      }
      
      // Fetch category
      let category = null;
      try {
        const categoryResponse = await fetch(`/api/categories/${course.categoryId}`);
        if (categoryResponse.ok) {
          const categoryText = await categoryResponse.text();
          category = categoryText ? JSON.parse(categoryText) : null;
        }
      } catch (e) {
        // Silently handle category fetch failure - will use fallback
      }
      
      // Fetch lessons count
      let lessons = [];
      try {
        const lessonsResponse = await fetch(`/api/courses/${courseId}/lessons`);
        if (lessonsResponse.ok) {
          const lessonsText = await lessonsResponse.text();
          lessons = lessonsText ? JSON.parse(lessonsText) : [];
        }
      } catch (e) {
        // Silently handle lessons fetch failure - will use fallback
      }
      
      // Combine data
      const courseWithDetails: CourseWithDetails = {
        ...course,
        author: author || {
          id: course.authorId,
          displayName: 'Unknown Author',
          avatar: null
        },
        category: category || {
          id: course.categoryId,
          name: 'General'
        },
        lessonCount: lessons.length
      };
      
      set({ 
        currentCourse: courseWithDetails,
        isLoading: false
      });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch course details', 
        isLoading: false,
        currentCourse: null
      });
    }
  },
  
  fetchLessonsForCourse: async (courseId) => {
    try {
      const response = await fetch(`/api/courses/${courseId}/lessons`);
      if (!response.ok) {
        console.warn('Failed to fetch lessons:', response.status);
        set({ currentLessons: [] });
        return;
      }
      
      const lessonsText = await response.text();
      const lessons = lessonsText ? JSON.parse(lessonsText) : [];
      set({ currentLessons: lessons });
    } catch (error) {
      console.warn('Error fetching lessons:', error);
      set({ currentLessons: [] });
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
