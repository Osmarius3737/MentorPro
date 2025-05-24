import { create } from 'zustand';
import { EnrolledCourseWithDetails, Enrollment, Course, User } from '@/types';
import { apiRequest, queryClient } from '@/lib/queryClient';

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
      const response = await fetch('/api/user');
      
      if (!response.ok) {
        throw new Error('Failed to fetch user');
      }
      
      const userData = await response.json();
      set({ currentUser: userData, isLoading: false });
      return userData;
    } catch (error) {
      console.error('Error fetching current user:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch user', 
        isLoading: false 
      });
      return null;
    }
  },
  
  fetchEnrolledCourses: async () => {
    // Try to get current user from our store first
    const { currentUser } = get();
    let user = currentUser;
    
    // If not in store, try to fetch it
    if (!user) {
      user = await get().fetchCurrentUser();
    }
    
    // If still no user, try to get from query client as last resort
    if (!user) {
      user = queryClient.getQueryData<User>(['/api/auth/user']) || queryClient.getQueryData<User>(['/api/user']);
    }
    
    if (!user) {
      set({ error: 'User not authenticated' });
      return;
    }
    
    set({ isLoading: true, error: null });
    try {
      console.log('Fetching enrollments for user:', user.id);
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
      console.error('Error fetching enrolled courses:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch enrolled courses', 
        isLoading: false
      });
    }
  },
  
  fetchCreatedCourses: async () => {
    // Try to get current user from our store first
    const { currentUser } = get();
    let user = currentUser;
    
    // If not in store, try to fetch it
    if (!user) {
      user = await get().fetchCurrentUser();
    }
    
    // If still no user, try to get from query client as last resort
    if (!user) {
      user = queryClient.getQueryData<User>(['/api/auth/user']) || queryClient.getQueryData<User>(['/api/user']);
    }
    
    if (!user) {
      set({ error: 'User not authenticated' });
      return;
    }
    
    set({ isLoading: true, error: null });
    try {
      console.log('Fetching created courses for user:', user.id);
      
      // First try to get the courses directly
      let courses = [];
      try {
        const response = await fetch(`/api/courses/author/${user.id}`);
        if (response.ok) {
          courses = await response.json();
        }
      } catch (e) {
        console.log('Error fetching courses by author, trying alternative method');
      }
      
      // If no courses found or error occurred, get all courses and filter by author
      if (courses.length === 0) {
        const allCoursesResponse = await fetch('/api/courses');
        if (allCoursesResponse.ok) {
          const allCourses = await allCoursesResponse.json();
          courses = allCourses.filter(course => course.authorId === user.id);
        }
      }
      
      console.log('Found created courses:', courses.length);
      set({ createdCourses: courses, isLoading: false });
    } catch (error) {
      console.error('Error fetching created courses:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch created courses', 
        isLoading: false
      });
    }
  },
  
  enrollInCourse: async (courseId) => {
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
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Add the enrollment to our state with course details
      set(state => ({
        enrolledCourses: [...state.enrolledCourses, 
          { 
            ...newEnrollment,
            course: courseData,
            courseId: courseId // Ensure courseId is explicitly set 
          } as EnrolledCourseWithDetails
        ]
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
      
      // Update user currency through API
      const user = queryClient.getQueryData<User>(['/api/auth/user']);
      if (user) {
        // Update user currency - award 100 for completion
        await apiRequest('PUT', `/api/users/${user.id}`, {
          currency: user.currency + 100
        });
        
        // Invalidate user query to refresh data
        queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      }
      
      // Update local state
      set(state => ({
        enrolledCourses: state.enrolledCourses.map(ec => 
          ec.id === enrollmentId ? { ...ec, completed: true, progress: 100 } : ec
        ),
        isLoading: false
      }));
    } catch (error) {
      console.error('Error completing enrollment:', error);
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
