import { useEffect, useState } from 'react';
import { useRoute, Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { 
  Card, 
  CardContent, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import useCourseStore from '@/store/useCourseStore';
import useUserStore from '@/store/useUserStore';
import useAuthStore from '@/store/useAuthStore';
import { 
  Clock, 
  BookOpen, 
  User, 
  Star, 
  Calendar, 
  ChevronRight,
  AlertCircle
} from 'lucide-react';

const CourseDetail = () => {
  const [match, params] = useRoute('/courses/:id');
  const courseId = match ? parseInt(params.id) : null;
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuthStore();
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
        // Initialize user data if authenticated
        useUserStore.getState().fetchCurrentUser().then(() => {
          fetchEnrolledCourses();
        });
      }
    }
    
    return () => {
      clearCurrentCourse();
    };
  }, [courseId, isAuthenticated, fetchCourseWithDetails, fetchLessonsForCourse, fetchEnrolledCourses, clearCurrentCourse]);

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please log in or register to enroll in this course.",
        variant: "destructive",
      });
      return;
    }
    
    if (!currentCourse) return;
    
    // Make sure we have the current user data
    const currentUser = await useUserStore.getState().fetchCurrentUser();
    
    if (!currentUser) {
      toast({
        title: "Authentication Error",
        description: "Unable to verify your user information. Please try logging in again.",
        variant: "destructive",
      });
      return;
    }
    
    if (currentUser.currency < currentCourse.price) {
      toast({
        title: "Insufficient Currency",
        description: `You need ${currentCourse.price} currency to enroll in this course. You currently have ${currentUser.currency}.`,
        variant: "destructive",
      });
      return;
    }
    
    setEnrolling(true);
    
    try {
      console.log("Attempting to enroll in course:", courseId);
      const success = await enrollInCourse(courseId!);
      
      if (success) {
        toast({
          title: "Enrollment Successful",
          description: `You have successfully enrolled in ${currentCourse.title}`,
        });
        
        // Refresh enrollments after successful enrollment
        await fetchEnrolledCourses();
      } else {
        // Check if there's an error message in the store
        const errorMsg = useUserStore.getState().error;
        toast({
          title: "Enrollment Failed",
          description: errorMsg || "There was an error enrolling in this course. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Enrollment error:", error);
      toast({
        title: "Enrollment Failed",
        description: error instanceof Error ? error.message : "There was an error enrolling in this course. Please try again.",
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

  if (error || !currentCourse) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardContent className="pt-6 flex flex-col items-center">
            <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Course</h1>
            <p className="text-gray-600 mb-6">
              There was an error loading the course details. Please try again later.
            </p>
            <Button asChild>
              <Link href="/explore">Return to Course Discovery</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="col-span-2">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">{currentCourse.title}</h1>
            <div className="flex flex-wrap gap-4 mb-4">
              <div className="flex items-center text-sm text-neutral-500">
                <User className="mr-1 h-4 w-4" />
                <span>{currentCourse.author.displayName}</span>
              </div>
              <div className="flex items-center text-sm text-neutral-500">
                <Clock className="mr-1 h-4 w-4" />
                <span>{currentCourse.estimatedTime || 'Self-paced'}</span>
              </div>
              <div className="flex items-center text-sm text-neutral-500">
                <BookOpen className="mr-1 h-4 w-4" />
                <span>{currentCourse.lessonCount} lessons</span>
              </div>
              <div className="flex items-center text-sm text-neutral-500">
                <Calendar className="mr-1 h-4 w-4" />
                <span>Created {new Date(currentCourse.createdAt).toLocaleDateString()}</span>
              </div>
              <Badge variant="outline" className="bg-primary-50 text-primary-700">
                {currentCourse.category.name}
              </Badge>
              {currentCourse.rating > 0 && (
                <Badge variant="outline" className="bg-accent-50 text-accent-700 flex items-center">
                  <Star className="mr-1 h-3 w-3 fill-accent-500" /> {currentCourse.rating.toFixed(1)}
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
                      <Link href={`/courses/${courseId}/lessons/${currentLessons[0].id}`}>
                        {enrollmentDetails.progress > 0 ? 'Continue Learning' : 'Start Learning'}
                      </Link>
                    </Button>
                  ) : null}
                </CardContent>
              </Card>
            )}
            
            {currentCourse.thumbnail && (
              <div className="aspect-video rounded-lg overflow-hidden mb-6">
                <img 
                  src={currentCourse.thumbnail} 
                  alt={currentCourse.title} 
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>About This Course</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-line">{currentCourse.description}</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Course Content</CardTitle>
              </CardHeader>
              <CardContent>
                {currentLessons.length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-neutral-500">No lessons available yet.</p>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-6 justify-center py-6">
                    {currentLessons.map((lesson, index) => (
                      <div key={lesson.id} className="relative flex flex-col items-center">
                        <div 
                          className={`relative w-24 h-24 rounded-full flex items-center justify-center 
                            ${isEnrolled 
                              ? 'bg-primary/10 hover:bg-primary/20 cursor-pointer' 
                              : index === 0 
                                ? 'bg-secondary/20 hover:bg-secondary/30 cursor-pointer' 
                                : 'bg-muted cursor-not-allowed'
                            } transition-all duration-200 group`}
                          onClick={() => {
                            if (isEnrolled || index === 0) {
                              window.location.href = `/courses/${courseId}/lessons/${lesson.id}`;
                            }
                          }}
                        >
                          {/* Lesson number with icon */}
                          <div className="text-center">
                            <div className="flex justify-center mb-1">
                              {/* Display default icon (can be replaced with lesson.icon in the future) */}
                              {lesson.icon ? (
                                <img src={lesson.icon} alt="" className="w-8 h-8" />
                              ) : (
                                <BookOpen className={`w-8 h-8 ${isEnrolled ? 'text-primary' : index === 0 ? 'text-secondary-foreground' : 'text-muted-foreground'}`} />
                              )}
                            </div>
                            <span className={`font-bold text-lg ${isEnrolled ? 'text-primary' : index === 0 ? 'text-secondary-foreground' : 'text-muted-foreground'}`}>
                              {index + 1}
                            </span>
                          </div>
                          
                          {/* Lock overlay for non-enrolled lessons */}
                          {!isEnrolled && index > 0 && (
                            <div className="absolute inset-0 bg-background/50 rounded-full flex items-center justify-center">
                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground">
                                <rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect>
                                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                              </svg>
                            </div>
                          )}
                          
                          {/* Hover effect - show arrow for accessible lessons */}
                          {(isEnrolled || index === 0) && (
                            <div className="absolute inset-0 rounded-full bg-primary/10 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-200">
                              <ChevronRight className={`h-6 w-6 ${isEnrolled ? 'text-primary' : 'text-secondary-foreground'}`} />
                            </div>
                          )}
                        </div>
                        
                        {/* Lesson title below the circle */}
                        <div className="mt-2 text-center max-w-[100px]">
                          <span className={`text-sm font-medium ${isEnrolled ? 'text-foreground' : index === 0 ? 'text-foreground' : 'text-muted-foreground'}`}>
                            {lesson.title.length > 20 ? `${lesson.title.substring(0, 20)}...` : lesson.title}
                          </span>
                        </div>
                        
                        {/* Connection line between circles */}
                        {index < currentLessons.length - 1 && (
                          <div className="absolute top-1/2 left-full w-10 h-0.5 bg-border -translate-y-1/2 hidden sm:block"></div>
                        )}
                      </div>
                    ))}
                  </div>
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
                {currentCourse.price > 0 ? (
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
                    <AvatarImage src={currentCourse.author.avatar} />
                    <AvatarFallback>{currentCourse.author.displayName[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{currentCourse.author.displayName}</div>
                    <div className="text-sm text-neutral-500">Course Instructor</div>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-md">
                  <h4 className="font-medium mb-2">This course includes:</h4>
                  <ul className="space-y-2">
                    <li className="flex items-center text-sm">
                      <BookOpen className="h-4 w-4 mr-2 text-neutral-500" />
                      {currentCourse.lessonCount} lessons
                    </li>
                    <li className="flex items-center text-sm">
                      <Clock className="h-4 w-4 mr-2 text-neutral-500" />
                      {currentCourse.estimatedTime || 'Self-paced learning'}
                    </li>
                    <li className="flex items-center text-sm">
                      <User className="h-4 w-4 mr-2 text-neutral-500" />
                      {currentCourse.enrollmentCount} students enrolled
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
              {user && user.id === currentCourse.authorId && (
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
