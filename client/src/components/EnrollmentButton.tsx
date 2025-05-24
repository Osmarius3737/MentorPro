import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Award, PlayCircle } from 'lucide-react';
import { Link } from 'wouter';
import useEnrollmentStore from '@/store/useEnrollmentStore';
import useAuthStore from '@/store/useAuthStore';

interface EnrollmentButtonProps {
  courseId: number;
  price: number;
  onEnrollmentSuccess?: () => void;
  onEnrollmentError?: (message: string) => void;
  size?: 'default' | 'sm' | 'lg' | 'icon' | null;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link' | null;
  showProgress?: boolean;
  firstLessonId?: number;
}

const EnrollmentButton = ({ 
  courseId, 
  price, 
  onEnrollmentSuccess, 
  onEnrollmentError,
  size = 'default',
  variant = 'default',
  showProgress = false,
  firstLessonId
}: EnrollmentButtonProps) => {
  const { toast } = useToast();
  const { isAuthenticated, user } = useAuthStore();
  const { 
    currentEnrollment, 
    isLoading, 
    fetchEnrollmentForCourse,
    enrollInCourse 
  } = useEnrollmentStore();
  
  const [isEnrolling, setIsEnrolling] = useState(false);
  
  useEffect(() => {
    if (isAuthenticated && courseId) {
      fetchEnrollmentForCourse(courseId);
    }
  }, [isAuthenticated, courseId, fetchEnrollmentForCourse]);
  
  const handleEnrollment = async () => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please log in or register to enroll in this course.",
        variant: "destructive",
      });
      return;
    }
    
    if (user && user.currency < price) {
      toast({
        title: "Insufficient Currency",
        description: `You need ${price} currency to enroll in this course. You currently have ${user.currency}.`,
        variant: "destructive",
      });
      
      onEnrollmentError?.(`Insufficient currency. Need ${price}, have ${user.currency}`);
      return;
    }
    
    setIsEnrolling(true);
    
    try {
      const success = await enrollInCourse(courseId);
      
      if (success) {
        toast({
          title: "Enrollment Successful",
          description: "You have successfully enrolled in this course.",
        });
        
        onEnrollmentSuccess?.();
      } else {
        toast({
          title: "Enrollment Failed",
          description: "There was an error enrolling in this course. Please try again.",
          variant: "destructive",
        });
        
        onEnrollmentError?.("Enrollment failed. Please try again.");
      }
    } catch (error) {
      console.error("Error during enrollment:", error);
      
      toast({
        title: "Enrollment Failed",
        description: "There was an error enrolling in this course. Please try again.",
        variant: "destructive",
      });
      
      onEnrollmentError?.(error instanceof Error ? error.message : "Unknown error during enrollment");
    } finally {
      setIsEnrolling(false);
    }
  };
  
  if (!isAuthenticated) {
    return (
      <Button 
        size={size} 
        variant={variant}
        onClick={() => {
          toast({
            title: "Authentication Required",
            description: "Please log in or register to enroll in this course.",
          });
        }}
        className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md group"
      >
        <Award className="mr-2 h-5 w-5 group-hover:animate-pulse" />
        Enroll Now
      </Button>
    );
  }
  
  // Already enrolled
  if (currentEnrollment) {
    return (
      <Button 
        size={size} 
        variant={variant}
        asChild
        className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md group"
      >
        <Link href={firstLessonId ? `/courses/${courseId}/lessons/${firstLessonId}` : `/courses/${courseId}`}>
          <PlayCircle className="mr-2 h-5 w-5 group-hover:animate-pulse" />
          {currentEnrollment.progress > 0 ? 'Continue Learning' : 'Start Learning'}
          {showProgress && currentEnrollment.progress > 0 && ` (${currentEnrollment.progress}%)`}
        </Link>
      </Button>
    );
  }
  
  // Not enrolled yet
  return (
    <Button 
      size={size} 
      variant={variant}
      onClick={handleEnrollment}
      disabled={isEnrolling || isLoading}
      className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md group"
    >
      <Award className="mr-2 h-5 w-5 group-hover:animate-pulse" />
      {isEnrolling ? 'Enrolling...' : price > 0 ? `Enroll (${price} ⭐)` : 'Enroll Free'}
    </Button>
  );
};

export default EnrollmentButton;