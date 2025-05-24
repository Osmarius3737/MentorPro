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

  useEffect(() => {
    async function checkEnrollment() {
      if (isAuthenticated && user) {
        setIsLoading(true);
        try {
          const enrollment = await fetchEnrollmentForCourse(courseId);
          
          // If the API returns a 400 with "already enrolled" message, consider the user enrolled
          setIsEnrolled(!!enrollment);
          
          // Additionally check if the current error message indicates already enrolled
          const state = useEnrollmentStore.getState();
          if (state.error && state.error.includes("already enrolled")) {
            setIsEnrolled(true);
            // Clear the error since we're handling it
            state.setError(null);
          }
          
          // Force a check after any enrollment operations
          if (currentEnrollment && currentEnrollment.courseId === parseInt(courseId.toString())) {
            setIsEnrolled(true);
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
      // Pass the user ID directly to ensure it's available
      const result = await enrollInCourse(courseId);
      if (result) {
        setIsEnrolled(true);
        toast({
          title: 'Success!',
          description: 'You are now enrolled in this course.',
          variant: 'default',
        });
      }
    } catch (err) {
      console.error('Error enrolling in course:', err);
      toast({
        title: 'Enrollment Failed',
        description: 'Could not enroll in this course. Please try again later.',
        variant: 'destructive',
      });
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