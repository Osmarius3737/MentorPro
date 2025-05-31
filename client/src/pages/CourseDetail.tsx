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
        fetchEnrolledCourses();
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="col-span-2">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">{currentCourse?.title || 'Course Title'}</h1>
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
                      <Link href={`/courses/${courseId}/lessons/${currentLessons[0].id}`}>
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
            
            <Card>
              <CardHeader>
                <CardTitle>Course Content</CardTitle>
                <p className="text-sm text-neutral-500">
                  {currentLessons.length} lesson{currentLessons.length !== 1 ? 's' : ''} in this course
                </p>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-6">
                    <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
                    <p className="text-neutral-500">Loading lessons...</p>
                  </div>
                ) : currentLessons.length === 0 ? (
                  <div className="text-center py-8">
                    <BookOpen className="h-12 w-12 text-neutral-300 mx-auto mb-3" />
                    <p className="text-neutral-500 font-medium">No lessons available yet</p>
                    <p className="text-neutral-400 text-sm">The instructor is still working on the course content.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {currentLessons.map((lesson, index) => (
                      <div key={lesson.id}>
                        <div className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-md transition-colors">
                          <div className="flex items-center">
                            <div className="w-8 h-8 rounded-full bg-primary-100 text-primary text-sm font-medium flex items-center justify-center mr-3">
                              {index + 1}
                            </div>
                            <div>
                              <div className="font-medium">{lesson.title}</div>
                              {lesson.estimatedTime && (
                                <div className="text-sm text-neutral-500">
                                  <Clock className="inline h-3 w-3 mr-1" />
                                  {lesson.estimatedTime}
                                </div>
                              )}
                            </div>
                          </div>
                          {isEnrolled ? (
                            <Button variant="ghost" size="sm" asChild>
                              <Link href={`/courses/${courseId}/lessons/${lesson.id}`}>
                                <ChevronRight className="h-4 w-4" />
                              </Link>
                            </Button>
                          ) : (
                            <Badge variant="outline">
                              {index === 0 ? 'Free Preview' : 'Locked'}
                            </Badge>
                          )}
                        </div>
                        {index < currentLessons.length - 1 && <Separator />}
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
