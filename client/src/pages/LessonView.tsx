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
  const { isAuthenticated, user } = useAuthStore();
  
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
    // Fetch course data regardless of authentication
    if (courseId) {
      fetchCourseWithDetails(courseId);
      fetchLessonsForCourse(courseId);
      
      // Only fetch enrolled courses if authenticated
      if (isAuthenticated) {
        fetchEnrolledCourses();
      }
    }
  }, [courseId, isAuthenticated, fetchCourseWithDetails, fetchLessonsForCourse, fetchEnrolledCourses]);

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

  // Check if this is author's own course or user is enrolled
  const userOwnsCourse = currentCourse && currentCourse.authorId === user?.id;
  
  if (!isEnrolled && !userOwnsCourse) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardContent className="pt-6 flex flex-col items-center">
            <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Not Enrolled</h1>
            <p className="text-gray-600 mb-6">
              You need to enroll in this course to access the lesson content.
            </p>
            <Button asChild>
              <Link href={`/courses/${courseId}`}>Go to Course Page</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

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
        
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-medium">Your Progress</h3>
          {enrollment ? (
            <span className="text-sm text-gray-500">{enrollment.progress}% Complete</span>
          ) : (
            <span className="text-sm text-gray-500">Course Author View</span>
          )}
        </div>
        {enrollment ? (
          <Progress value={enrollment.progress} className="h-2" />
        ) : (
          <Progress value={100} className="h-2 bg-amber-200" />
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
                  if (enrollment) {
                    if (enrollment.completed) {
                      setLocation(`/courses/${courseId}`);
                    } else {
                      await completeEnrollment(enrollment.id);
                      toast({
                        title: "Course Completed!",
                        description: "Congratulations! You've completed this course and earned 100 currency.",
                      });
                      setLocation(`/courses/${courseId}`);
                    }
                  } else {
                    // For course authors
                    toast({
                      title: "Course Review Complete",
                      description: "As the course author, your progress is not tracked.",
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
