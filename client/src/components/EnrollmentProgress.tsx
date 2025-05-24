import { useState, useEffect } from 'react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import useEnrollmentStore from '@/store/useEnrollmentStore';
import { useAuth } from '@/components/AuthProvider';
import { CheckCircle, AlertCircle } from 'lucide-react';

interface EnrollmentProgressProps {
  courseId: number;
  className?: string;
  showCompletionStatus?: boolean;
}

export function EnrollmentProgress({ 
  courseId, 
  className = '',
  showCompletionStatus = true
}: EnrollmentProgressProps) {
  const { user, isAuthenticated } = useAuth();
  const [progress, setProgress] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [loading, setLoading] = useState(true);

  const { 
    fetchEnrollmentForCourse, 
    calculateCourseProgress,
    currentEnrollment
  } = useEnrollmentStore();

  useEffect(() => {
    async function loadEnrollmentStatus() {
      if (!isAuthenticated || !user) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        // First check if user is enrolled
        const enrollment = await fetchEnrollmentForCourse(courseId);
        
        if (!enrollment) {
          setProgress(0);
          setIsCompleted(false);
          setLoading(false);
          return;
        }

        // If enrollment exists, set progress
        setProgress(enrollment.progress);
        setIsCompleted(enrollment.completed);
        
        // If progress is low, calculate it based on completed lessons
        if (enrollment.progress < 10) {
          const calculatedProgress = await calculateCourseProgress(courseId);
          setProgress(calculatedProgress);
        }
      } catch (error) {
        console.error("Error loading enrollment progress:", error);
      } finally {
        setLoading(false);
      }
    }

    loadEnrollmentStatus();
  }, [courseId, fetchEnrollmentForCourse, calculateCourseProgress, isAuthenticated, user]);

  // Also update when currentEnrollment changes
  useEffect(() => {
    if (currentEnrollment && currentEnrollment.courseId === courseId) {
      setProgress(currentEnrollment.progress);
      setIsCompleted(currentEnrollment.completed);
    }
  }, [currentEnrollment, courseId]);

  if (loading) {
    return (
      <div className={`flex flex-col space-y-2 ${className}`}>
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Loading progress...</span>
          <span className="text-sm font-medium">-</span>
        </div>
        <Progress value={0} className="h-2" />
      </div>
    );
  }

  if (!isAuthenticated || !currentEnrollment) {
    return null;
  }

  return (
    <div className={`flex flex-col space-y-2 ${className}`}>
      <div className="flex justify-between items-center">
        <span className="text-sm text-muted-foreground">Your progress</span>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{progress}%</span>
          {showCompletionStatus && isCompleted && (
            <Badge variant="default" className="bg-green-600 hover:bg-green-700">
              <CheckCircle className="h-3 w-3 mr-1" /> Completed
            </Badge>
          )}
          {showCompletionStatus && progress > 0 && !isCompleted && (
            <Badge variant="outline">
              <AlertCircle className="h-3 w-3 mr-1" /> In Progress
            </Badge>
          )}
        </div>
      </div>
      <Progress value={progress} className="h-2" />
    </div>
  );
}

export default EnrollmentProgress;