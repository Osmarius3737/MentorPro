import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import useEnrollmentStore from '@/store/useEnrollmentStore';
import { useAuth } from '@/components/AuthProvider';
import { queryClient } from '@/lib/queryClient';
import { Loader2 } from 'lucide-react';

interface EnrollmentButtonProps {
  courseId: number;
  className?: string;
}

export function EnrollmentButton({ courseId, className = '' }: EnrollmentButtonProps) {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const { 
    fetchEnrollmentForCourse, 
    enrollInCourse,
    currentEnrollment, 
    error 
  } = useEnrollmentStore();

  // Check for enrollment changes whenever currentEnrollment updates
  useEffect(() => {
    if (currentEnrollment && currentEnrollment.courseId === courseId) {
      setIsEnrolled(true);
    }
  }, [currentEnrollment, courseId]);

  // Main effect to check enrollment status
  useEffect(() => {
    async function checkEnrollment() {
      if (isAuthenticated && user) {
        setIsLoading(true);
        try {
          // First try to get the enrollment directly
          const enrollment = await fetchEnrollmentForCourse(courseId);
          
          if (enrollment) {
            console.log('Found enrollment:', enrollment);
            setIsEnrolled(true);
            setIsLoading(false);
            return;
          }
          
          // Check global error state for "already enrolled" messages
          const state = useEnrollmentStore.getState();
          if (state.error && state.error.toLowerCase().includes("already enrolled")) {
            console.log('Found "already enrolled" error message');
            setIsEnrolled(true);
            // Clear the error since we're handling it
            state.setError(null);
          }
          
        } catch (err) {
          console.error('Error checking enrollment status:', err);
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
        setIsEnrolled(false);
      }
    }
    
    checkEnrollment();
  }, [courseId, fetchEnrollmentForCourse, isAuthenticated, user]);

  useEffect(() => {
    if (error) {
      toast({
        title: 'Error',
        description: error,
        variant: 'destructive',
      });
    }
  }, [error, toast]);

  const handleEnroll = async () => {
    if (!isAuthenticated || !user) {
      toast({
        title: 'Authentication Required',
        description: 'Please sign in to enroll in courses.',
        variant: 'default',
      });
      return;
    }
    
    setIsLoading(true);
    try {
      // First check if already enrolled to avoid unnecessary API calls
      const checkEnrollment = await fetchEnrollmentForCourse(courseId);
      if (checkEnrollment) {
        console.log('Already enrolled, updating UI');
        setIsEnrolled(true);
        toast({
          title: 'Already Enrolled',
          description: 'You are already enrolled in this course.',
          variant: 'default',
        });
        setIsLoading(false);
        return;
      }
      
      // Proceed with enrollment
      const result = await enrollInCourse(courseId);
      if (result) {
        setIsEnrolled(true);
        toast({
          title: 'Success!',
          description: 'You are now enrolled in this course.',
          variant: 'default',
        });
      }
    } catch (err: any) {
      console.error('Error enrolling in course:', err);
      
      // Check if the error indicates the user is already enrolled
      if (err.message && err.message.toLowerCase().includes('already enrolled')) {
        console.log('Caught "already enrolled" error');
        setIsEnrolled(true);
        toast({
          title: 'Already Enrolled',
          description: 'You are already enrolled in this course.',
          variant: 'default',
        });
      } else {
        toast({
          title: 'Enrollment Failed',
          description: 'Could not enroll in this course. Please try again later.',
          variant: 'destructive',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <Button disabled className={className}>
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading...
      </Button>
    );
  }

  if (isEnrolled) {
    return (
      <Button disabled variant="outline" className={`bg-green-50 text-green-700 border-green-200 hover:bg-green-50 ${className}`}>
        <svg xmlns="http://www.w3.org/2000/svg" className="mr-2 h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
          <polyline points="22 4 12 14.01 9 11.01"></polyline>
        </svg>
        Enrolled
      </Button>
    );
  }

  return (
    <Button onClick={handleEnroll} className={className}>
      Enroll Now
    </Button>
  );
}

export default EnrollmentButton;