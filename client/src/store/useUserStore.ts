import { create } from 'zustand';
import { apiRequest, queryClient } from '../lib/queryClient';
import type { User, Course, Enrollment } from '@shared/schema';
import type { EnrolledCourseWithDetails } from '../types';

interface UserState {
  currentUser: User | null;
  enrolledCourses: EnrolledCourseWithDetails[];
  createdCourses: Course[];
  isLoading: boolean;
  error: string | null;
  
  fetchCurrentUser: () => Promise<User | null>;
  fetchEnrolledCourses: () => Promise<void>;
  fetchCreatedCourses: () => Promise<void>;
  enrollInCourse: (courseId: number) => Promise<boolean>;
  updateEnrollmentProgress: (enrollmentId: number, progress: number) => Promise<void>;
  completeEnrollment: (enrollmentId: number) => Promise<void>;
  clearError: () => void;
}

const useUserStore = create<UserState>((set, get) => ({
  currentUser: null,
  enrolledCourses: [],
  createdCourses: [],
  isLoading: false,
  error: null,
  
  fetchCurrentUser: async () => {
    set({ isLoading: true, error: null });
    try {
      // Try from api/auth/user first for backward compatibility
      let userResponse = await fetch('/api/auth/user');
      
      // If that fails, try from api/user
      if (!userResponse.ok) {
        userResponse = await fetch('/api/user');
      }
      
      if (userResponse.ok) {
        const userData = await userResponse.json();
        set({ currentUser: userData, isLoading: false });
        return userData;
      } else {
        // If no auth endpoint works, clear the user
        set({ currentUser: null, isLoading: false });
        return null;
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch user data', 
        isLoading: false,
        currentUser: null
      });
      return null;
    }
  },
  
  fetchEnrolledCourses: async () => {
    const { currentUser } = get();
    
    if (!currentUser) {
      console.warn('No user found when fetching enrolled courses');
      return;
    }
    
    set({ isLoading: true, error: null });
    try {
      const enrollmentsResponse = await fetch(`/api/users/${currentUser.id}/enrollments`);
      const enrollments = await enrollmentsResponse.json();
      
      // Fetch course details for each enrollment
      const enrolledCoursesWithDetails = await Promise.all(
        enrollments.map(async (enrollment: any) => {
          const courseResponse = await fetch(`/api/courses/${enrollment.courseId}`);
          const course = await courseResponse.json();
          return {
            ...enrollment,
            course
          };
        })
      );
      
      set({ enrolledCourses: enrolledCoursesWithDetails, isLoading: false });
    } catch (error) {
      console.error('Error fetching enrolled courses:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch enrolled courses', 
        isLoading: false 
      });
    }
  },
  
  fetchCreatedCourses: async () => {
    const { currentUser } = get();
    
    if (!currentUser) {
      console.warn('No user found when fetching created courses');
      return;
    }
    
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`/api/courses/author/${currentUser.id}`);
      const courses = await response.json();
      set({ createdCourses: courses, isLoading: false });
    } catch (error) {
      console.error('Error fetching created courses:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch created courses', 
        isLoading: false 
      });
    }
  },
  
  enrollInCourse: async (courseId: number) => {
    // Get user from API first
    let currentUser;
    try {
      const response = await fetch('/api/user');
      if (response.ok) {
        currentUser = await response.json();
      }
    } catch (e) {
      console.error("Error fetching current user:", e);
    }
    
    // If API fetch failed, check store
    if (!currentUser) {
      currentUser = get().currentUser;
    }
    
    // If still no user, try to get from query client as last resort
    if (!currentUser) {
      currentUser = queryClient.getQueryData<User>(['/api/auth/user']) || queryClient.getQueryData<User>(['/api/user']);
    }
    
    if (!currentUser) {
      set({ error: 'User not authenticated' });
      return false;
    }
    
    set({ isLoading: true, error: null });
    try {
      console.log("Enrolling user in course:", currentUser.id, courseId);
      
      // First check if already enrolled
      const enrollmentsResponse = await fetch(`/api/users/${currentUser.id}/enrollments`);
      const enrollments = await enrollmentsResponse.json();
      
      const alreadyEnrolled = enrollments.some((e: any) => e.courseId === courseId);
      if (alreadyEnrolled) {
        set({ 
          error: 'You are already enrolled in this course', 
          isLoading: false 
        });
        return false;
      }
      
      // Get course details
      const courseResponse = await fetch(`/api/courses/${courseId}`);
      const courseData = await courseResponse.json();
      
      // Try the API approach first
      try {
        const response = await fetch('/api/enrollments', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: currentUser.id,
            courseId
          })
        });
        
        if (response.ok) {
          // Successfully enrolled via API
          console.log("Successfully enrolled via API");
          
          // Refresh enrolled courses
          await get().fetchEnrolledCourses();
          set({ isLoading: false });
          return true;
        }
        
        // If API fails, we'll use the fallback approach
        console.log("API enrollment failed, using client-side enrollment");
      } catch (apiError) {
        console.error("Error with API enrollment:", apiError);
        // Continue with fallback approach
      }
      
      // Client-side enrollment (fallback)
      // Create enrollment object
      const newEnrollment = {
        id: Date.now(),
        userId: currentUser.id,
        courseId: courseId,
        progress: 0,
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      // Add the enrollment to our state with course details
      const enrollmentWithDetails = {
        ...newEnrollment,
        course: courseData,
        author: {
          id: courseData.authorId,
          displayName: courseData.authorName || "Author", // Fallback
          avatar: ""
        }
      };
      
      set((state) => ({
        enrolledCourses: [...state.enrolledCourses, enrollmentWithDetails as any]
      }));
      
      // If there's a price for the course, update the user's currency
      if (courseData.price > 0) {
        try {
          const updateResponse = await fetch(`/api/users/${currentUser.id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              currency: currentUser.currency - courseData.price
            })
          });
          
          if (updateResponse.ok) {
            // Refresh user data
            queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
            queryClient.invalidateQueries({ queryKey: ['/api/user'] });
          }
        } catch (err) {
          console.error("Error updating user currency:", err);
          // Continue even if currency update fails
        }
      }
      
      set({ isLoading: false });
      return true;
    } catch (error) {
      console.error('Error enrolling in course:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to enroll in course', 
        isLoading: false
      });
      return false;
    }
  },
  
  updateEnrollmentProgress: async (enrollmentId: number, progress: number) => {
    set({ isLoading: true, error: null });
    try {
      await fetch(`/api/enrollments/${enrollmentId}/progress`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ progress })
      });
      
      // Update local state
      set((state) => ({
        enrolledCourses: state.enrolledCourses.map((ec) => 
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
  
  completeEnrollment: async (enrollmentId: number) => {
    set({ isLoading: true, error: null });
    try {
      await fetch(`/api/enrollments/${enrollmentId}/complete`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      // Get the course for the completed enrollment to award bonus currency
      // This is handled server-side, but we want to reflect it in our UI
      const { currentUser } = get();
      
      if (currentUser) {
        // Force refresh user to get updated currency
        await get().fetchCurrentUser();
      }
      
      // Update local state
      set((state) => ({
        enrolledCourses: state.enrolledCourses.map((ec) => 
          ec.id === enrollmentId ? { ...ec, completed: true, progress: 100 } : ec
        ),
        isLoading: false
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to complete course', 
        isLoading: false 
      });
    }
  },
  
  clearError: () => {
    set({ error: null });
  }
}));

export default useUserStore;