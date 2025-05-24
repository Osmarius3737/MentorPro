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
          setIsEnrolled(!!enrollment);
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
      <Button disabled variant="outline" className={className}>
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