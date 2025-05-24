import { useState, useEffect } from 'react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import useEnrollmentStore from '@/store/useEnrollmentStore';
import useCourseStore from '@/store/useCourseStore';
import { useAuth } from '@/components/AuthProvider';
import { CheckCircle, AlertCircle } from 'lucide-react';

interface EnrollmentProgressProps {
  courseId: number;
  className?: string;
  showCompletionStatus?: boolean;
  showLessonCount?: boolean;
}

export function EnrollmentProgress({ 
  courseId, 
  className = '',
  showCompletionStatus = true,
  showLessonCount = false
}: EnrollmentProgressProps) {
  const { user, isAuthenticated } = useAuth();
  const [progress, setProgress] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lessonCount, setLessonCount] = useState(0);
  const [completedLessons, setCompletedLessons] = useState(0);

  const { 
    fetchEnrollmentForCourse, 
    calculateCourseProgress,
    currentEnrollment
  } = useEnrollmentStore();
  
  const { fetchLessonsForCourse } = useCourseStore();

  useEffect(() => {
    async function loadEnrollmentStatus() {
      if (!isAuthenticated || !user) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        // Get course lessons to calculate progress stats
        const lessons = await fetchLessonsForCourse(courseId);
        setLessonCount(lessons.length);
        
        // First check if user is enrolled
        const enrollment = await fetchEnrollmentForCourse(courseId);
        
        if (!enrollment) {
          setProgress(0);
          setIsCompleted(false);
          setCompletedLessons(0);
          setLoading(false);
          return;
        }

        // If enrollment exists, set progress
        setProgress(enrollment.progress);
        setIsCompleted(enrollment.completed);
        
        // Calculate completed lessons based on progress
        const completed = Math.round((enrollment.progress / 100) * lessons.length);
        setCompletedLessons(completed);
        
        // If progress is low, calculate it based on completed lessons
        if (enrollment.progress < 10) {
          const calculatedProgress = await calculateCourseProgress(courseId);
          setProgress(calculatedProgress);
          
          // Update completed lesson count with new progress
          const recalculatedCompleted = Math.round((calculatedProgress / 100) * lessons.length);
          setCompletedLessons(recalculatedCompleted);
        }
      } catch (error) {
        console.error("Error loading enrollment progress:", error);
      } finally {
        setLoading(false);
      }
    }

    loadEnrollmentStatus();
  }, [courseId, fetchEnrollmentForCourse, calculateCourseProgress, fetchLessonsForCourse, isAuthenticated, user]);

  // Also update when currentEnrollment changes
  useEffect(() => {
    if (currentEnrollment && currentEnrollment.courseId === courseId) {
      setProgress(currentEnrollment.progress);
      setIsCompleted(currentEnrollment.completed);
      
      // Update lesson counts if available
      if (lessonCount > 0) {
        const completed = Math.round((currentEnrollment.progress / 100) * lessonCount);
        setCompletedLessons(completed);
      }
    }
  }, [currentEnrollment, courseId, lessonCount]);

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
      
      {/* Show lesson count information when requested */}
      {showLessonCount && lessonCount > 0 && (
        <div className="flex justify-between text-xs text-muted-foreground mt-1">
          <span>{completedLessons} of {lessonCount} lessons completed</span>
          <span>{lessonCount - completedLessons} remaining</span>
        </div>
      )}
    </div>
  );
}

export default EnrollmentProgress;