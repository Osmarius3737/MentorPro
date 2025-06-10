import { useEffect, useState } from 'react';
import { useRoute, Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import useCourseStore from '@/store/useCourseStore';
import useUserStore from '@/store/useUserStore';
import { useAuth } from '@/components/AuthProvider';
import CoursePathPreview from '@/components/CoursePathPreview';
import LessonPreviewModal from '@/components/LessonPreviewModal';
import { 
  Clock, 
  BookOpen, 
  User, 
  Star, 
  Calendar, 
  ChevronRight,
  AlertCircle,
  Brain,
  Globe,
  Languages,
  Target,
  Sparkles
} from 'lucide-react';
import { CourseNotesFlashcards } from '@/components/CourseNotesFlashcards';

const CourseDetail = () => {
  const [match, params] = useRoute('/courses/:id');
  const courseId = match ? parseInt(params.id) : null;
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const [enrolling, setEnrolling] = useState(false);

  const { 
    currentCourse, 
    currentLessons, 
    fetchCourseWithDetails, 
    fetchLessonsForCourse,
    isLoading,
    error,
    clearCurrentCourse
  } = useCourseStore();

  const { 
    enrolledCourses, 
    fetchEnrolledCourses, 
    enrollInCourse 
  } = useUserStore();

  // Check if user is enrolled
  const isEnrolled = enrolledCourses.some(
    enrollment => enrollment.courseId === courseId
  );

  // Get enrollment details if enrolled
  const enrollmentDetails = enrolledCourses.find(
    enrollment => enrollment.courseId === courseId
  );

  useEffect(() => {
    if (courseId) {
      fetchCourseWithDetails(courseId);
      fetchLessonsForCourse(courseId);

      if (isAuthenticated) {
        fetchEnrolledCourses();
      }
    }

    return () => {
      clearCurrentCourse();
    };
  }, [courseId, isAuthenticated, fetchCourseWithDetails, fetchLessonsForCourse, fetchEnrolledCourses, clearCurrentCourse]);

  const handleEnroll = async () => {
    console.log('Debug: Authentication state:', { isAuthenticated, user });
    
    if (!isAuthenticated || !user) {
      toast({
        title: "Authentication Required",
        description: "Please log in or register to enroll in this course.",
        variant: "destructive",
      });
      return;
    }

    if (!currentCourse) return;

    if (user && user.currency < (currentCourse?.price || 0)) {
      toast({
        title: "Insufficient Currency",
        description: `You need ${currentCourse.price || 0} currency to enroll in this course. You currently have ${user.currency}.`,
        variant: "destructive",
      });
      return;
    }

    setEnrolling(true);

    try {
      const success = await enrollInCourse(courseId!);
      if (success) {
        toast({
          title: "Enrollment Successful",
          description: `You have successfully enrolled in ${currentCourse.title}`,
        });
      }
    } catch (error) {
      toast({
        title: "Enrollment Failed",
        description: "There was an error enrolling in this course. Please try again.",
        variant: "destructive",
      });
    } finally {
      setEnrolling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse">
          <div className="h-10 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-6 bg-gray-200 rounded w-1/2 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="col-span-2">
              <div className="h-64 bg-gray-200 rounded mb-6"></div>
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
            <div>
              <div className="h-96 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardContent className="pt-6 flex flex-col items-center">
            <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Oops! Course Not Found</h1>
            <p className="text-gray-600 mb-6">
              We couldn't find the course you're looking for.
            </p>
            <Button asChild>
              <Link href="/explore">Return to Course Discovery</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!currentCourse && !isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardContent className="pt-6 flex flex-col items-center">
            <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Oops! Course Not Found</h1>
            <p className="text-gray-600 mb-6">
              We couldn't find the course you're looking for.
            </p>
            <Button asChild>
              <Link href="/explore">Return to Course Discovery</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Language learning theme detection
  const isLanguageCourse = currentCourse?.lessonTheme === 'language-learning';

  return (
    <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 ${
      isLanguageCourse ? 'bg-gradient-to-br from-emerald-50 via-white to-cyan-50 min-h-screen' : ''
    }`}>
      {/* Language Learning Header Banner */}
      {isLanguageCourse && (
        <div className="mb-8 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center gap-3 mb-3">
            <Globe className="h-8 w-8" />
            <div>
              <h2 className="text-xl font-bold">Interactive Language Learning Course</h2>
              <p className="text-emerald-100">Powered by comprehensible input methodology</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 bg-white/20 px-3 py-1.5 rounded-full text-sm">
              <Languages className="h-4 w-4" />
              Interactive Reading
            </div>
            <div className="flex items-center gap-2 bg-white/20 px-3 py-1.5 rounded-full text-sm">
              <Brain className="h-4 w-4" />
              Vocabulary Tracking
            </div>
            <div className="flex items-center gap-2 bg-white/20 px-3 py-1.5 rounded-full text-sm">
              <Target className="h-4 w-4" />
              Comprehension Quizzes
            </div>
            <div className="flex items-center gap-2 bg-white/20 px-3 py-1.5 rounded-full text-sm">
              <Sparkles className="h-4 w-4" />
              AI-Generated Content
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="col-span-2">
          <div className="mb-8">
            <h1 className={`text-3xl font-bold mb-2 ${
              isLanguageCourse ? 'text-emerald-800' : ''
            }`}>{currentCourse?.title || 'Course Title'}</h1>
            <div className="flex flex-wrap gap-4 mb-4">
              <div className="flex items-center text-sm text-neutral-500">
                <User className="mr-1 h-4 w-4" />
                <span>{currentCourse?.author?.displayName || 'Unknown Author'}</span>
              </div>
              <div className="flex items-center text-sm text-neutral-500">
                <Clock className="mr-1 h-4 w-4" />
                <span>{currentCourse?.estimatedTime || 'Self-paced'}</span>
              </div>
              <div className="flex items-center text-sm text-neutral-500">
                <BookOpen className="mr-1 h-4 w-4" />
                <span>{currentCourse?.lessonCount || 0} lessons</span>
              </div>
              <div className="flex items-center text-sm text-neutral-500">
                <Calendar className="mr-1 h-4 w-4" />
                <span>Created {new Date(currentCourse?.createdAt || new Date()).toLocaleDateString()}</span>
              </div>
              <Badge variant="outline" className="bg-primary-50 text-primary-700">
                {currentCourse?.category?.name || 'General'}
              </Badge>
              {(currentCourse?.rating || 0) > 0 && (
                <Badge variant="outline" className="bg-accent-50 text-accent-700 flex items-center">
                  <Star className="mr-1 h-3 w-3 fill-accent-500" /> {(currentCourse?.rating || 0).toFixed(1)}
                </Badge>
              )}
            </div>

            {isEnrolled && enrollmentDetails && (
              <Card className="mb-6">
                <CardContent className="pt-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-medium">Your Progress</h3>
                    <span className="text-sm text-gray-500">{enrollmentDetails.progress}% Complete</span>
                  </div>
                  <Progress value={enrollmentDetails.progress} className="h-2" />

                  {enrollmentDetails.completed ? (
                    <div className="mt-4 text-center bg-green-50 p-2 rounded text-green-700 text-sm font-medium">
                      Course Completed! Well done!
                    </div>
                  ) : currentLessons.length > 0 ? (
                    <Button 
                      className="w-full mt-4" 
                      asChild
                    >
                      <Link href={
                        currentLessons[0].content?.type === 'lesson' && currentLessons[0].content?.lessonText
                          ? `/lessons/${currentLessons[0].id}`
                          : `/courses/${courseId}/lessons/${currentLessons[0].id}`
                      }>
                        {enrollmentDetails.progress > 0 ? 'Continue Learning' : 'Start Learning'}
                      </Link>
                    </Button>
                  ) : null}
                </CardContent>
              </Card>
            )}

            {currentCourse?.thumbnail && (
              <div className="aspect-video rounded-lg overflow-hidden mb-6">
                <img 
                  src={currentCourse.thumbnail} 
                  alt={currentCourse?.title || 'Course thumbnail'} 
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <Card className="mb-8">
              <CardHeader>
                <CardTitle>About This Course</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-line">{currentCourse?.description || 'No description available.'}</p>
              </CardContent>
            </Card>

            {/* Debug Info and Controls */}
            {isAuthenticated && user && courseId && (
              <Card className="mb-6 bg-gray-50">
                <CardContent className="p-4">
                  <div className="text-sm space-y-2">
                    <div><strong>Debug Info:</strong></div>
                    <div>Enrolled: {isEnrolled ? 'YES' : 'NO'}</div>
                    <div>Course ID: {courseId}</div>
                    <div>User ID: {user.id}</div>
                    <div>Total Enrollments: {enrolledCourses.length}</div>
                    
                    {isEnrolled && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          const { leaveCourse } = useUserStore.getState();
                          leaveCourse(courseId);
                          toast({
                            title: "Left course",
                            description: "You have unenrolled from this course.",
                          });
                        }}
                      >
                        Leave Course (Debug)
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Study Materials Section - Only visible when enrolled */}
            {isEnrolled && isAuthenticated && user && courseId && (
              <div className="mb-8 border-2 border-green-200 bg-green-50 rounded-lg p-6">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold flex items-center text-green-800 mb-2">
                    <Brain className="mr-2 h-5 w-5" />
                    Study Materials
                    <Badge variant="secondary" className="ml-2">Enrolled Feature</Badge>
                  </h3>
                  <p className="text-green-700 text-sm">Create personal notes and flashcards for this course</p>
                </div>
                <CourseNotesFlashcards 
                  courseId={courseId} 
                  userId={user.id}
                  courseTitle={currentCourse?.title}
                />
              </div>
            )}

            <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-0 shadow-lg">
              <CardHeader className="text-center pb-6">
                <CardTitle className="text-2xl font-bold text-gray-800 mb-2">Course Content</CardTitle>
                <p className="text-gray-600">
                  {currentLessons.length} lesson{currentLessons.length !== 1 ? 's' : ''} • Tap circles to navigate
                </p>
              </CardHeader>
              <CardContent className="px-8 pb-8">
                {isLoading ? (
                  <div className="text-center py-6">
                    <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
                    <p className="text-neutral-500">Loading lessons...</p>
                  </div>
                ) : currentLessons.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📚</div>
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">
                      No lessons yet
                    </h3>
                    <p className="text-gray-500">
                      Lessons will appear here once they're added to this course.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8 justify-items-center py-4">
                      {currentLessons.map((lesson, index) => {
                        const status = index === 0 ? 'inProgress' : index < Math.floor(currentLessons.length * 0.3) ? 'completed' : 'locked';
                        return (
                          <div key={lesson.id} className="flex flex-col items-center space-y-3 group">
                            <div className="relative">
                              {/* Outer ring for visual depth */}
                              <div className={`absolute inset-0 w-20 h-20 rounded-full border-4 ${
                                status === 'locked' 
                                  ? 'border-gray-200' 
                                  : status === 'inProgress'
                                  ? 'border-blue-200'
                                  : 'border-green-200'
                              }`}></div>
                              
                              {/* Main lesson circle */}
                              <button
                                className={`relative w-16 h-16 top-0.5 left-0.5 rounded-full flex items-center justify-center font-bold text-xl transform transition-all duration-200 border-b-4 ${
                                  status === 'locked' 
                                    ? 'bg-gray-300 text-gray-500 border-gray-400 cursor-not-allowed shadow-sm'
                                    : status === 'inProgress'
                                    ? 'bg-blue-500 text-white border-blue-700 shadow-lg hover:bg-blue-600 hover:scale-105 active:scale-95 cursor-pointer'
                                    : 'bg-green-500 text-white border-green-700 shadow-lg hover:bg-green-600 hover:scale-105 active:scale-95 cursor-pointer'
                                }`}
                                onClick={() => {
                                  if (status !== 'locked' && (isEnrolled || index === 0)) {
                                    // Check if this is a lesson course with comprehensible input
                                    const isLessonCourse = lesson.content?.type === 'lesson' && lesson.content?.lessonText;
                                    if (isLessonCourse) {
                                      window.location.href = `/lessons/${lesson.id}`;
                                    } else {
                                      window.location.href = `/courses/${courseId}/lessons/${lesson.id}`;
                                    }
                                  }
                                }}
                                disabled={status === 'locked' && !isEnrolled && index !== 0}
                                aria-label={`Lesson ${index + 1} - ${status}`}
                              >
                                {status === 'completed' ? (
                                  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                ) : (
                                  <span className="relative z-10">{index + 1}</span>
                                )}
                              </button>
                              
                              {/* Progress indicator for current lesson */}
                              {status === 'inProgress' && (
                                <div className="absolute -top-1 -right-1 w-5 h-5 bg-orange-400 rounded-full border-2 border-white shadow-md">
                                  <div className="w-full h-full bg-orange-500 rounded-full"></div>
                                </div>
                              )}
                            </div>
                            
                            <div className="text-center">
                              <span className="text-sm font-medium text-gray-800 block max-w-20 truncate">
                                {lesson.title}
                              </span>
                              <span className={`text-xs font-medium ${
                                status === 'locked' ? 'text-gray-400' : 
                                status === 'inProgress' ? 'text-blue-600' : 'text-green-600'
                              }`}>
                                {status === 'locked' ? 'Locked' : status === 'inProgress' ? 'Current' : 'Complete'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-8 flex justify-center space-x-8 text-sm">
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded-full bg-green-500"></div>
                        <span className="text-gray-600">Completed</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded-full bg-yellow-400 animate-pulse"></div>
                        <span className="text-gray-600">In Progress</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded-full bg-gray-300"></div>
                        <span className="text-gray-600">Locked</span>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Sidebar */}
        <div>
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>
                {(currentCourse?.price || 0) > 0 ? (
                  <div className="flex items-center">
                    <span className="text-2xl font-bold mr-2">{currentCourse.price}</span>
                    <Star className="h-5 w-5 text-accent-500" />
                  </div>
                ) : (
                  <span className="text-2xl font-bold text-secondary-600">Free</span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center">
                  <Avatar className="h-10 w-10 mr-3">
                    <AvatarImage src={currentCourse?.author?.avatar} />
                    <AvatarFallback>{(currentCourse?.author?.displayName || 'U')[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{currentCourse?.author?.displayName || 'Unknown Author'}</div>
                    <div className="text-sm text-neutral-500">Course Instructor</div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-md">
                  <h4 className="font-medium mb-2">This course includes:</h4>
                  <ul className="space-y-2">
                    <li className="flex items-center text-sm">
                      <BookOpen className="h-4 w-4 mr-2 text-neutral-500" />
                      {currentCourse?.lessonCount || 0} lessons
                    </li>
                    <li className="flex items-center text-sm">
                      <Clock className="h-4 w-4 mr-2 text-neutral-500" />
                      {currentCourse?.estimatedTime || 'Self-paced learning'}
                    </li>
                    <li className="flex items-center text-sm">
                      <User className="h-4 w-4 mr-2 text-neutral-500" />
                      {currentCourse?.enrollmentCount || 0} students enrolled
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              {isEnrolled ? (
                <Button className="w-full" asChild>
                  <Link href={`/courses/${courseId}/lessons/${currentLessons[0]?.id}`}>
                    {enrollmentDetails && enrollmentDetails.progress > 0 
                      ? 'Continue Learning' 
                      : 'Start Learning'}
                  </Link>
                </Button>
              ) : (
                <Button 
                  className="w-full" 
                  onClick={handleEnroll}
                  disabled={enrolling}
                >
                  {enrolling ? 'Enrolling...' : 'Enroll Now'}
                </Button>
              )}

              {/* Edit course button - only visible to the course author */}
              {user && user.id === currentCourse?.authorId && (
                <Button 
                  variant="outline" 
                  className="w-full"
                  asChild
                >
                  <Link href={`/courses/${courseId}/edit`}>
                    Edit Course
                  </Link>
                </Button>
              )}
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;