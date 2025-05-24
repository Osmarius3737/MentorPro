import { useEffect } from 'react';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { CheckCircle2, PlayCircle, Clock, Award } from 'lucide-react';
import useEnrollmentStore from '@/store/useEnrollmentStore';
import useAuthStore from '@/store/useAuthStore';

interface EnrollmentProgressProps {
  courseId: number;
  lessonCount: number;
  firstLessonId?: number;
  nextLessonId?: number;
  className?: string;
}

const EnrollmentProgress = ({
  courseId,
  lessonCount,
  firstLessonId,
  nextLessonId,
  className = ''
}: EnrollmentProgressProps) => {
  const { isAuthenticated } = useAuthStore();
  const { 
    currentEnrollment, 
    fetchEnrollmentForCourse, 
    calculateCourseProgress 
  } = useEnrollmentStore();

  useEffect(() => {
    if (isAuthenticated && courseId) {
      fetchEnrollmentForCourse(courseId);
    }
  }, [isAuthenticated, courseId, fetchEnrollmentForCourse]);

  // If user is not authenticated or not enrolled, don't show anything
  if (!isAuthenticated || !currentEnrollment) {
    return null;
  }

  const { progress, completed } = currentEnrollment;
  const completedLessons = Math.round((progress / 100) * lessonCount);
  const remainingLessons = lessonCount - completedLessons;

  return (
    <Card className={`overflow-hidden ${className}`}>
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 h-2"></div>
      <CardHeader className="bg-gradient-to-r from-primary/5 to-accent/5 pb-3">
        <CardTitle className="text-lg flex items-center">
          <Clock className="h-5 w-5 mr-2 text-primary/80" />
          Your Learning Progress
        </CardTitle>
      </CardHeader>
      
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="font-medium">Course Completion</span>
            <span className="text-sm font-medium text-primary">{progress}%</span>
          </div>
          
          <Progress 
            value={progress} 
            className="h-2.5 bg-primary/10" 
          />
          
          <div className="flex justify-between mt-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">
                {completedLessons}
              </div>
              <div className="text-sm text-muted-foreground">Lessons Completed</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold">{lessonCount}</div>
              <div className="text-sm text-muted-foreground">Total Lessons</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-accent">
                {remainingLessons}
              </div>
              <div className="text-sm text-muted-foreground">Remaining</div>
            </div>
          </div>
          
          {completed ? (
            <div className="text-center bg-green-50 p-4 rounded-lg border border-green-100 text-green-700 font-medium mt-4">
              <CheckCircle2 className="h-6 w-6 mx-auto mb-2" />
              Course Completed! Well done!
            </div>
          ) : (
            <Button 
              className="w-full mt-4 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md" 
              asChild
            >
              <Link href={
                progress > 0 && nextLessonId
                  ? `/courses/${courseId}/lessons/${nextLessonId}`
                  : `/courses/${courseId}/lessons/${firstLessonId}`
              }>
                <PlayCircle className="mr-2 h-5 w-5" />
                {progress > 0 ? 'Continue Learning' : 'Start Learning'}
              </Link>
            </Button>
          )}
          
          {!completed && progress >= 90 && (
            <div className="mt-4 p-3 bg-accent/10 rounded-lg border border-accent/20 text-sm">
              <div className="flex items-center text-accent font-medium mb-1">
                <Award className="h-4 w-4 mr-1" /> Almost there!
              </div>
              <p className="text-muted-foreground">
                You're nearly finished! Complete the remaining lessons to earn your certificate and course rewards.
              </p>
            </div>
          )}
          
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full mt-2"
            onClick={() => calculateCourseProgress(courseId)}
          >
            Refresh Progress
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default EnrollmentProgress;