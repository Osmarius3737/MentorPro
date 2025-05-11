import { create } from 'zustand';
import { EnrolledCourseWithDetails, Enrollment, Course } from '@/types';
import { apiRequest } from '@/lib/queryClient';
import useAuthStore from './useAuthStore';

interface UserState {
  enrolledCourses: EnrolledCourseWithDetails[];
  createdCourses: Course[];
  isLoading: boolean;
  error: string | null;
  
  fetchEnrolledCourses: () => Promise<void>;
  fetchCreatedCourses: () => Promise<void>;
  enrollInCourse: (courseId: number) => Promise<boolean>;
  updateEnrollmentProgress: (enrollmentId: number, progress: number) => Promise<void>;
  completeEnrollment: (enrollmentId: number) => Promise<void>;
  clearError: () => void;
}

const useUserStore = create<UserState>((set, get) => ({
  enrolledCourses: [],
  createdCourses: [],
  isLoading: false,
  error: null,
  
  fetchEnrolledCourses: async () => {
    const user = useAuthStore.getState().user;
    if (!user) {
      set({ error: 'User not authenticated' });
      return;
    }
    
    set({ isLoading: true, error: null });
    try {
      // Fetch enrollments
      const enrollmentsResponse = await fetch(`/api/users/${user.id}/enrollments`);
      if (!enrollmentsResponse.ok) throw new Error('Failed to fetch enrollments');
      const enrollments: Enrollment[] = await enrollmentsResponse.json();
      
      // Fetch course and author details for each enrollment
      const enrolledCoursesWithDetails = await Promise.all(
        enrollments.map(async (enrollment) => {
          // Fetch course
          const courseResponse = await fetch(`/api/courses/${enrollment.courseId}`);
          if (!courseResponse.ok) throw new Error(`Failed to fetch course ${enrollment.courseId}`);
          const course = await courseResponse.json();
          
          // Fetch author
          const authorResponse = await fetch(`/api/users/${course.authorId}`);
          if (!authorResponse.ok) throw new Error(`Failed to fetch author ${course.authorId}`);
          const author = await authorResponse.json();
          
          return {
            ...enrollment,
            course,
            author: {
              id: author.id,
              displayName: author.displayName,
              avatar: author.avatar
            }
          };
        })
      );
      
      set({ enrolledCourses: enrolledCoursesWithDetails, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch enrolled courses', 
        isLoading: false
      });
    }
  },
  
  fetchCreatedCourses: async () => {
    const user = useAuthStore.getState().user;
    if (!user) {
      set({ error: 'User not authenticated' });
      return;
    }
    
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`/api/courses/author/${user.id}`);
      if (!response.ok) throw new Error('Failed to fetch created courses');
      
      const courses = await response.json();
      set({ createdCourses: courses, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch created courses', 
        isLoading: false
      });
    }
  },
  
  enrollInCourse: async (courseId) => {
    const user = useAuthStore.getState().user;
    if (!user) {
      set({ error: 'User not authenticated' });
      return false;
    }
    
    set({ isLoading: true, error: null });
    try {
      const response = await apiRequest('POST', '/api/enrollments', {
        userId: user.id,
        courseId
      });
      
      // If the enrollment is successful, update the user's currency in auth store
      const course = (await fetch(`/api/courses/${courseId}`)).json();
      if ((await course).price > 0) {
        const updatedUser = {
          ...user,
          currency: user.currency - (await course).price
        };
        useAuthStore.setState({ user: updatedUser });
      }
      
      // Refresh enrolled courses
      await get().fetchEnrolledCourses();
      
      set({ isLoading: false });
      return true;
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to enroll in course', 
        isLoading: false
      });
      return false;
    }
  },
  
  updateEnrollmentProgress: async (enrollmentId, progress) => {
    set({ isLoading: true, error: null });
    try {
      await apiRequest('PUT', `/api/enrollments/${enrollmentId}/progress`, { progress });
      
      // Update local state
      set(state => ({
        enrolledCourses: state.enrolledCourses.map(ec => 
          ec.id === enrollmentId ? { ...ec, progress } : ec
        ),
        isLoading: false
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update progress', 
        isLoading: false
      });
    }
  },
  
  completeEnrollment: async (enrollmentId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiRequest('PUT', `/api/enrollments/${enrollmentId}/complete`, {});
      const updatedEnrollment = await response.json();
      
      // Update auth store with new currency amount (awarded 100 for completion)
      const user = useAuthStore.getState().user;
      if (user) {
        useAuthStore.setState({ 
          user: { ...user, currency: user.currency + 100 }
        });
      }
      
      // Update local state
      set(state => ({
        enrolledCourses: state.enrolledCourses.map(ec => 
          ec.id === enrollmentId ? { ...ec, completed: true, progress: 100 } : ec
        ),
        isLoading: false
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to complete enrollment', 
        isLoading: false
      });
    }
  },
  
  clearError: () => {
    set({ error: null });
  }
}));

export default useUserStore;
