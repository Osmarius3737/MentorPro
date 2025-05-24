import { useState, useEffect } from 'react';
import { useRoute, Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  Breadcrumb,
  BreadcrumbItem, 
  BreadcrumbLink, 
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import LessonContent from '@/components/LessonContent';
import { useToast } from '@/hooks/use-toast';
import useCourseStore from '@/store/useCourseStore';
import useUserStore from '@/store/useUserStore';
import useAuthStore from '@/store/useAuthStore';
import { 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle, 
  Circle, 
  Loader2, 
  AlertCircle 
} from 'lucide-react';

const LessonView = () => {
  const [match, params] = useRoute('/courses/:courseId/lessons/:lessonId');
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated } = useAuthStore();
  
  const courseId = match ? parseInt(params.courseId) : null;
  const lessonId = match ? parseInt(params.lessonId) : null;
  
  const [updatingProgress, setUpdatingProgress] = useState(false);

  const { 
    currentCourse, 
    currentLessons,
    fetchCourseWithDetails,
    fetchLessonsForCourse
  } = useCourseStore();
  
  const {
    enrolledCourses,
    fetchEnrolledCourses,
    updateEnrollmentProgress,
    completeEnrollment,
    isLoading
  } = useUserStore();

  useEffect(() => {
    // Allow viewing lesson content even if not authenticated
    if (courseId) {
      fetchCourseWithDetails(courseId);
      fetchLessonsForCourse(courseId);
      
      // Only fetch enrolled courses if authenticated
      if (isAuthenticated) {
        fetchEnrolledCourses();
      }
    }
  }, [courseId, isAuthenticated, fetchCourseWithDetails, fetchLessonsForCourse, fetchEnrolledCourses, toast, setLocation]);

  // Check if user is enrolled
  const enrollment = enrolledCourses.find(
    enrollment => enrollment.courseId === courseId
  );

  const isEnrolled = !!enrollment;

  // Get current lesson index
  const currentLessonIndex = currentLessons.findIndex(
    lesson => lesson.id === lessonId
  );

  // Get previous and next lessons
  const prevLesson = currentLessonIndex > 0 
    ? currentLessons[currentLessonIndex - 1] 
    : null;
    
  const nextLesson = currentLessonIndex < currentLessons.length - 1 
    ? currentLessons[currentLessonIndex + 1] 
    : null;

  // Handle lesson completion
  const handleLessonComplete = async () => {
    if (!enrollment || !courseId) return;
    
    setUpdatingProgress(true);
    
    try {
      const lessonsCompleted = currentLessonIndex + 1;
      const totalLessons = currentLessons.length;
      const newProgress = Math.round((lessonsCompleted / totalLessons) * 100);
      
      await updateEnrollmentProgress(enrollment.id, newProgress);
      
      // If all lessons are completed, mark the course as completed
      if (newProgress === 100) {
        await completeEnrollment(enrollment.id);
        
        toast({
          title: "Course Completed!",
          description: "Congratulations! You've completed this course and earned 100 currency.",
        });
      }
      
      if (nextLesson) {
        // Navigate to next lesson
        setLocation(`/courses/${courseId}/lessons/${nextLesson.id}`);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update progress.",
        variant: "destructive",
      });
    } finally {
      setUpdatingProgress(false);
    }
  };

  if (isLoading || !currentCourse || currentLessons.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  // Allow preview access even if not enrolled
  // We'll render a notice for non-enrolled users but still show content

  const currentLesson = currentLessons[currentLessonIndex];
  
  if (!currentLesson) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardContent className="pt-6 flex flex-col items-center">
            <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Lesson Not Found</h1>
            <p className="text-gray-600 mb-6">
              The lesson you're looking for doesn't exist or has been removed.
            </p>
            <Button asChild>
              <Link href={`/courses/${courseId}`}>Return to Course</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb and Progress */}
      <div className="mb-6">
        <Breadcrumb className="mb-4">
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={`/courses/${courseId}`}>
                {currentCourse.title}
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink>
              {currentLesson.title}
            </BreadcrumbLink>
          </BreadcrumbItem>
        </Breadcrumb>
        
        {!isEnrolled && (
          <Card className="mb-4 border-amber-200 bg-amber-50">
            <CardContent className="py-3 px-4 flex items-center text-amber-800">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                <line x1="12" y1="9" x2="12" y2="13"></line>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
              <div>
                <span className="font-medium">Preview Mode:</span> Enroll in this course to track progress and unlock all features.
                <Button variant="link" className="text-amber-900 px-1 py-0 h-auto" asChild>
                  <Link href={`/courses/${courseId}`}>Enroll Now</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
        
        {isEnrolled && (
          <>
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-medium">Your Progress</h3>
              <span className="text-sm text-gray-500">{enrollment.progress}% Complete</span>
            </div>
            <Progress value={enrollment.progress} className="h-2" />
          </>
        )}
      </div>
      
      {/* Lesson Navigation */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Sidebar with lesson list */}
        <div className="md:col-span-1 order-2 md:order-1">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Lessons</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                {currentLessons.map((lesson, index) => (
                  <div key={lesson.id}>
                    <Link href={`/courses/${courseId}/lessons/${lesson.id}`}>
                      <div 
                        className={`flex items-center p-2 rounded-md ${
                          lesson.id === lessonId 
                            ? 'bg-primary-50 text-primary font-medium' 
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <div className="mr-2">
                          {index < currentLessonIndex ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : lesson.id === lessonId ? (
                            <Circle className="h-4 w-4 text-primary fill-primary-100" />
                          ) : (
                            <Circle className="h-4 w-4 text-gray-300" />
                          )}
                        </div>
                        <span className="text-sm truncate">{lesson.title}</span>
                      </div>
                    </Link>
                    {index < currentLessons.length - 1 && <Separator className="my-1" />}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Main lesson content */}
        <div className="md:col-span-3 order-1 md:order-2">
          <Card>
            <CardHeader>
              <CardTitle>{currentLesson.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <LessonContent lessonId={currentLesson.id} onComplete={handleLessonComplete} />
            </CardContent>
          </Card>
          
          {/* Lesson navigation buttons */}
          <div className="flex justify-between mt-6">
            {prevLesson ? (
              <Button variant="outline" asChild>
                <Link href={`/courses/${courseId}/lessons/${prevLesson.id}`}>
                  <ChevronLeft className="mr-2 h-4 w-4" />
                  Previous Lesson
                </Link>
              </Button>
            ) : (
              <div></div>
            )}
            
            {nextLesson ? (
              <Button asChild>
                <Link href={`/courses/${courseId}/lessons/${nextLesson.id}`}>
                  Next Lesson
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <Button 
                onClick={async () => {
                  if (!isEnrolled) {
                    // If not enrolled, go back to course page to enroll
                    setLocation(`/courses/${courseId}`);
                    return;
                  }
                  
                  if (enrollment?.completed) {
                    setLocation(`/courses/${courseId}`);
                  } else if (enrollment) {
                    await completeEnrollment(enrollment.id);
                    toast({
                      title: "Course Completed!",
                      description: "Congratulations! You've completed this course and earned 100 currency.",
                    });
                    setLocation(`/courses/${courseId}`);
                  }
                }}
                disabled={updatingProgress}
              >
                {updatingProgress ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : !isEnrolled ? (
                  <>
                    Back to Course
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </>
                ) : (
                  <>
                    Finish Course
                    <CheckCircle className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonView;
