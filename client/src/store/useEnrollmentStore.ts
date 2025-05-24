import { create } from 'zustand';
import { apiRequest } from '@/lib/queryClient';
import { queryClient } from '@/lib/queryClient';
import useAuthStore from './useAuthStore';

interface Enrollment {
  id: number;
  userId: string;
  courseId: number;
  progress: number;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface EnrollmentState {
  enrollments: Enrollment[];
  currentEnrollment: Enrollment | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchEnrollments: () => Promise<Enrollment[]>;
  fetchEnrollmentForCourse: (courseId: number) => Promise<Enrollment | null>;
  enrollInCourse: (courseId: number) => Promise<boolean>;
  updateEnrollmentProgress: (enrollmentId: number, progress: number) => Promise<boolean>;
  completeEnrollment: (enrollmentId: number) => Promise<boolean>;
  calculateCourseProgress: (courseId: number) => Promise<number>;
  clearCurrentEnrollment: () => void;
}

const useEnrollmentStore = create<EnrollmentState>((set, get) => ({
  enrollments: [],
  currentEnrollment: null,
  isLoading: false,
  error: null,
  
  fetchEnrollments: async () => {
    try {
      set({ isLoading: true, error: null });
      const { isAuthenticated } = useAuthStore.getState();
      
      if (!isAuthenticated) {
        set({ isLoading: false, enrollments: [] });
        return [];
      }
      
      const data = await apiRequest('/api/enrollments', { method: 'GET' });
      set({ enrollments: data, isLoading: false });
      return data;
    } catch (error) {
      console.error('Failed to fetch enrollments:', error);
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Failed to fetch enrollments' 
      });
      return [];
    }
  },
  
  fetchEnrollmentForCourse: async (courseId: number) => {
    try {
      set({ isLoading: true, error: null });
      const { isAuthenticated } = useAuthStore.getState();
      
      if (!isAuthenticated) {
        set({ isLoading: false, currentEnrollment: null });
        return null;
      }
      
      const data = await apiRequest(`/api/courses/${courseId}/enrollment`, { method: 'GET' });
      set({ currentEnrollment: data, isLoading: false });
      return data;
    } catch (error) {
      console.error('Failed to fetch enrollment:', error);
      
      // If 404, it means the user is not enrolled yet
      if (error instanceof Error && error.message.includes('404')) {
        set({ isLoading: false, currentEnrollment: null });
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
      const { isAuthenticated } = useAuthStore.getState();
      
      if (!isAuthenticated) {
        set({ isLoading: false });
        return false;
      }
      
      const enrollment = await apiRequest('/api/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId })
      });
      
      // Update local state
      set(state => ({
        enrollments: [...state.enrollments, enrollment],
        currentEnrollment: enrollment,
        isLoading: false
      }));
      
      // Invalidate any cached course data to reflect enrollment changes
      queryClient.invalidateQueries({ queryKey: ['/api/courses', courseId] });
      
      return true;
    } catch (error) {
      console.error('Failed to enroll in course:', error);
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Failed to enroll in course' 
      });
      return false;
    }
  },
  
  updateEnrollmentProgress: async (enrollmentId: number, progress: number) => {
    try {
      set({ isLoading: true, error: null });
      
      const updatedEnrollment = await apiRequest(`/api/enrollments/${enrollmentId}/progress`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ progress })
      });
      
      // Update local state
      set(state => ({
        enrollments: state.enrollments.map(e => 
          e.id === enrollmentId ? updatedEnrollment : e
        ),
        currentEnrollment: state.currentEnrollment?.id === enrollmentId 
          ? updatedEnrollment 
          : state.currentEnrollment,
        isLoading: false
      }));
      
      return true;
    } catch (error) {
      console.error('Failed to update enrollment progress:', error);
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Failed to update enrollment progress' 
      });
      return false;
    }
  },
  
  completeEnrollment: async (enrollmentId: number) => {
    try {
      set({ isLoading: true, error: null });
      
      const completedEnrollment = await apiRequest(`/api/enrollments/${enrollmentId}/complete`, {
        method: 'PUT'
      });
      
      // Update local state
      set(state => ({
        enrollments: state.enrollments.map(e => 
          e.id === enrollmentId ? completedEnrollment : e
        ),
        currentEnrollment: state.currentEnrollment?.id === enrollmentId 
          ? completedEnrollment 
          : state.currentEnrollment,
        isLoading: false
      }));
      
      return true;
    } catch (error) {
      console.error('Failed to complete enrollment:', error);
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Failed to complete enrollment' 
      });
      return false;
    }
  },
  
  calculateCourseProgress: async (courseId: number) => {
    try {
      set({ isLoading: true, error: null });
      
      const { progress } = await apiRequest(`/api/courses/${courseId}/calculate-progress`, {
        method: 'POST'
      });
      
      set({ isLoading: false });
      
      // Refresh enrollment data after progress calculation
      get().fetchEnrollmentForCourse(courseId);
      
      return progress;
    } catch (error) {
      console.error('Failed to calculate course progress:', error);
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Failed to calculate course progress' 
      });
      return 0;
    }
  },
  
  clearCurrentEnrollment: () => {
    set({ currentEnrollment: null });
  }
}));

export default useEnrollmentStore;