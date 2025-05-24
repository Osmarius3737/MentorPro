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
    <div className="animate-in fade-in duration-500">
      {/* Modern Hero Banner with Course Info */}
      <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-background border-b border-border/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Breadcrumb className="mb-4">
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={`/courses/${courseId}`} className="text-primary hover:text-primary/80">
                  {currentCourse.title}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink className="font-medium">
                {currentLesson.title}
              </BreadcrumbLink>
            </BreadcrumbItem>
          </Breadcrumb>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold mb-1">{currentLesson.title}</h1>
              <p className="text-muted-foreground">
                Lesson {currentLessonIndex + 1} of {currentLessons.length}
              </p>
            </div>
            
            {isEnrolled && (
              <div className="bg-background rounded-full px-4 py-2 border border-border/60 shadow-sm flex items-center space-x-2">
                <div className="flex flex-col flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-medium">Course Progress</span>
                    <span className="text-xs text-muted-foreground">{enrollment.progress}%</span>
                  </div>
                  <Progress value={enrollment.progress} className="h-2" />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!isAuthenticated && (
          <div className="mb-6 bg-gradient-to-r from-amber-50 to-amber-100/50 border border-amber-200/50 rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 flex items-center text-amber-800">
              <div className="flex-shrink-0 bg-amber-100 rounded-full p-2 mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                  <line x1="12" y1="9" x2="12" y2="13"></line>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-amber-900 mb-1">Preview Mode</h3>
                <p className="text-sm">
                  You're viewing this lesson in preview mode. Sign in to track your progress and earn completion rewards.
                </p>
              </div>
              <Button className="ml-auto" size="sm" asChild>
                <Link href="/login">Sign In</Link>
              </Button>
            </div>
          </div>
        )}
        
        {isAuthenticated && !isEnrolled && (
          <div className="mb-6 bg-gradient-to-r from-blue-50 to-blue-100/50 border border-blue-200/50 rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 flex items-center text-blue-800">
              <div className="flex-shrink-0 bg-blue-100 rounded-full p-2 mr-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"></path>
                  <circle cx="8.5" cy="7" r="4"></circle>
                  <line x1="20" y1="8" x2="20" y2="14"></line>
                  <line x1="23" y1="11" x2="17" y2="11"></line>
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-blue-900 mb-1">Join This Course</h3>
                <p className="text-sm">
                  Enroll in this course to track your progress, earn rewards, and unlock all features.
                </p>
              </div>
              <Button className="ml-auto" size="sm" asChild>
                <Link href={`/courses/${courseId}`}>Enroll Now</Link>
              </Button>
            </div>
          </div>
        )}
        
        {/* Lesson Navigation - Modern Layout */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Sidebar with lesson list - Floating UI style */}
          <div className="md:col-span-1 order-2 md:order-1">
            <div className="sticky top-6">
              <div className="bg-card rounded-xl overflow-hidden border border-border/50 shadow-sm">
                <div className="p-4 border-b border-border/30 bg-muted/30">
                  <h3 className="font-semibold">Course Content</h3>
                </div>
                <div className="p-3">
                  <div className="space-y-0.5">
                    {currentLessons.map((lesson, index) => (
                      <Link 
                        key={lesson.id} 
                        href={`/courses/${courseId}/lessons/${lesson.id}`}
                        className="block"
                      >
                        <div 
                          className={`flex items-center rounded-lg py-2 px-3 transition-colors ${
                            lesson.id === lessonId 
                              ? 'bg-primary/10 text-primary font-medium' 
                              : 'hover:bg-muted/50'
                          }`}
                        >
                          <div className="mr-3 flex-shrink-0">
                            {index < currentLessonIndex ? (
                              <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              </div>
                            ) : lesson.id === lessonId ? (
                              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                                <Circle className="h-4 w-4 text-primary fill-primary/10" />
                              </div>
                            ) : (
                              <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                                <span className="text-xs font-medium text-muted-foreground">{index + 1}</span>
                              </div>
                            )}
                          </div>
                          <span className="text-sm truncate">{lesson.title}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Main lesson content - Modern Card UI */}
          <div className="md:col-span-3 order-1 md:order-2">
            <div className="bg-card rounded-xl overflow-hidden border border-border/50 shadow-sm">
              <div className="p-6">
                <LessonContent lessonId={currentLesson.id} onComplete={handleLessonComplete} />
              </div>
            </div>
            
            {/* Enhanced lesson navigation buttons */}
            <div className="flex justify-between mt-8">
              {prevLesson ? (
                <Button 
                  variant="outline" 
                  asChild
                  className="group transition-all duration-300 hover:border-primary/50"
                >
                  <Link href={`/courses/${courseId}/lessons/${prevLesson.id}`} className="flex items-center">
                    <ChevronLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform duration-300" />
                    <div>
                      <div className="text-xs text-muted-foreground">Previous</div>
                      <div className="text-sm truncate max-w-[150px]">{prevLesson.title}</div>
                    </div>
                  </Link>
                </Button>
              ) : (
                <div></div>
              )}
              
              {nextLesson ? (
                <Button 
                  asChild
                  className="group transition-all duration-300"
                >
                  <Link href={`/courses/${courseId}/lessons/${nextLesson.id}`} className="flex items-center">
                    <div className="text-right">
                      <div className="text-xs text-primary-foreground/80">Next</div>
                      <div className="text-sm truncate max-w-[150px]">{nextLesson.title}</div>
                    </div>
                    <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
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
                  className="group transition-all duration-300"
                >
                  {updatingProgress ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : !isEnrolled ? (
                    <>
                      <div className="text-right">
                        <div className="text-xs text-primary-foreground/80">Back to</div>
                        <div className="text-sm">Course Overview</div>
                      </div>
                      <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                    </>
                  ) : (
                    <>
                      <div className="text-right">
                        <div className="text-xs text-primary-foreground/80">Complete</div>
                        <div className="text-sm">Finish Course</div>
                      </div>
                      <CheckCircle className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonView;
