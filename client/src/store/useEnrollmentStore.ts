import { create } from 'zustand';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { type Enrollment } from '@shared/schema';
// import { useAuth } from '@/components/AuthProvider';

interface EnrollmentState {
  enrollments: Enrollment[];
  currentEnrollment: Enrollment | null;
  isLoading: boolean;
  error: string | null;
  
  // Core enrollment actions
  fetchEnrollments: () => Promise<Enrollment[]>;
  fetchEnrollmentForCourse: (courseId: number) => Promise<Enrollment | null>;
  enrollInCourse: (courseId: number) => Promise<Enrollment | null>;
  updateProgress: (enrollmentId: number, progress: number) => Promise<Enrollment | null>;
  completeEnrollment: (enrollmentId: number) => Promise<Enrollment | null>;
  calculateCourseProgress: (courseId: number) => Promise<number>;
  
  // State management
  setError: (error: string | null) => void;
  resetState: () => void;
}

const useEnrollmentStore = create<EnrollmentState>((set, get) => ({
  enrollments: [],
  currentEnrollment: null,
  isLoading: false,
  error: null,
  
  fetchEnrollments: async () => {
    try {
      set({ isLoading: true, error: null });
      
      const response = await apiRequest<Enrollment[]>('GET', '/api/enrollments');
      
      if (!response) {
        set({ enrollments: [], isLoading: false });
        return [];
      }
      
      set({ enrollments: response, isLoading: false });
      return response;
    } catch (error) {
      console.error('Failed to fetch enrollments:', error);
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Failed to fetch enrollments',
        enrollments: []
      });
      return [];
    }
  },
  
  fetchEnrollmentForCourse: async (courseId: number) => {
    try {
      set({ isLoading: true, error: null });
      
      const response = await apiRequest<Enrollment>('GET', `/api/enrollments/course/${courseId}`);
      
      set({ currentEnrollment: response, isLoading: false });
      return response;
    } catch (error) {
      console.error('Failed to fetch enrollment:', error);
      
      // If 404, it means the user is not enrolled yet
      if (error instanceof Error && error.message.includes('404')) {
        set({ 
          isLoading: false, 
          currentEnrollment: null,
          error: null
        });
        return null;
      }
      
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Failed to fetch enrollment',
        currentEnrollment: null
      });
      return null;
    }
  },
  
  enrollInCourse: async (courseId: number) => {
    try {
      set({ isLoading: true, error: null });
      
      // Get the current user ID from context
      const user = queryClient.getQueryData(['/api/user']);
      console.log('Current user data:', user);
      
      if (!user || !user.id) {
        // Attempt to fetch fresh user data
        try {
          const freshUserResponse = await apiRequest('GET', '/api/user');
          console.log('Fresh user data:', freshUserResponse);
          
          if (freshUserResponse && freshUserResponse.id) {
            // Update the user data in the query cache
            queryClient.setQueryData(['/api/user'], freshUserResponse);
            
            // Proceed with the fresh user data
            const response = await apiRequest('POST', '/api/enrollments', {
              userId: freshUserResponse.id,
              courseId
            });
            
            // Rest of the function
            const { enrollments } = get();
            set({ 
              enrollments: [...enrollments, response],
              currentEnrollment: response,
              isLoading: false 
            });
            
            // Invalidate courses to update enrollment count
            queryClient.invalidateQueries({ queryKey: [`/api/courses/${courseId}`] });
            
            return response;
          }
        } catch (fetchError) {
          console.error('Failed to fetch fresh user data:', fetchError);
        }
        
        set({ 
          isLoading: false, 
          error: 'You must be logged in to enroll in a course' 
        });
        return null;
      }
      
      const response = await apiRequest('POST', '/api/enrollments', {
        userId: user.id,
        courseId
      });
      
      // Update state with the new enrollment
      const { enrollments } = get();
      set({ 
        enrollments: [...enrollments, response],
        currentEnrollment: response,
        isLoading: false 
      });
      
      // Invalidate courses to update enrollment count
      queryClient.invalidateQueries({ queryKey: [`/api/courses/${courseId}`] });
      
      return response;
    } catch (error) {
      console.error('Failed to enroll in course:', error);
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Failed to enroll in course' 
      });
      return null;
    }
  },
  
  updateProgress: async (enrollmentId: number, progress: number) => {
    try {
      set({ isLoading: true, error: null });
      
      const response = await apiRequest(
        'PUT',
        `/api/enrollments/${enrollmentId}/progress`, 
        { progress }
      );
      
      // Update state with the updated enrollment
      const { enrollments, currentEnrollment } = get();
      const updatedEnrollments = enrollments.map(enrollment => 
        enrollment.id === enrollmentId ? response : enrollment
      );
      
      set({ 
        enrollments: updatedEnrollments,
        currentEnrollment: currentEnrollment?.id === enrollmentId ? response : currentEnrollment,
        isLoading: false 
      });
      
      return response;
    } catch (error) {
      console.error('Failed to update progress:', error);
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Failed to update progress' 
      });
      return null;
    }
  },
  
  completeEnrollment: async (enrollmentId: number) => {
    try {
      set({ isLoading: true, error: null });
      
      const response = await apiRequest(
        'PUT',
        `/api/enrollments/${enrollmentId}/complete`
      );
      
      // Update state with the completed enrollment
      const { enrollments, currentEnrollment } = get();
      const updatedEnrollments = enrollments.map(enrollment => 
        enrollment.id === enrollmentId ? response : enrollment
      );
      
      set({ 
        enrollments: updatedEnrollments,
        currentEnrollment: currentEnrollment?.id === enrollmentId ? response : currentEnrollment,
        isLoading: false 
      });
      
      // Invalidate user data to get updated currency
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
      
      return response;
    } catch (error) {
      console.error('Failed to complete enrollment:', error);
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Failed to complete enrollment' 
      });
      return null;
    }
  },
  
  calculateCourseProgress: async (courseId: number) => {
    try {
      set({ isLoading: true, error: null });
      
      const response = await apiRequest(
        'POST',
        '/api/enrollments/calculate-progress', 
        { courseId }
      );
      
      set({ isLoading: false });
      
      return response?.progress || 0;
    } catch (error) {
      console.error('Failed to calculate progress:', error);
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Failed to calculate progress' 
      });
      return 0;
    }
  },
  
  setError: (error: string | null) => set({ error }),
  
  resetState: () => set({ 
    enrollments: [], 
    currentEnrollment: null, 
    isLoading: false, 
    error: null 
  })
}));

export default useEnrollmentStore;