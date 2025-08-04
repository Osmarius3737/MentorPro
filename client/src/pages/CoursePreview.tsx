import { useEffect, useState } from 'react';
import { useRoute, Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import useCourseStore from '@/store/useCourseStore';
import useUserStore from '@/store/useUserStore';
import { useAuth } from '@/components/AuthProvider';
import { apiRequest } from '@/lib/queryClient';
import ThemeRenderer from '@/components/themes/ThemeRenderer';
import { CourseNotesFlashcards } from '@/components/CourseNotesFlashcards';
import { 
  BookOpen, 
  User as UserIcon, 
  Star, 
  AlertCircle,
  PlayCircle,
  CheckCircle2,
  Lock,
  Trophy,
  ArrowRight,
  Sparkles,
  Palette,
  Brain,
  Globe
} from 'lucide-react';

// Type definition for lesson progress
interface LessonProgressType {
  lessonId: number;
  completed: boolean;
}

// Enhanced type for enrolled course details
interface EnrolledCourseWithProgress {
  courseId: number;
  progress: number;
  completed: boolean;
  lessonProgress?: LessonProgressType[];
}

const CoursePreview = () => {
  const [match, params] = useRoute('/courses/:id');
  const [, navigate] = useLocation();
  const courseId = match ? parseInt(params.id) : null;

  // CRITICAL DEBUG: Log when this component is instantiated
  console.log('🟢 COURSE PREVIEW COMPONENT INSTANTIATED', { match, params, courseId, url: window.location.href });
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const [joining, setJoining] = useState(false);
  const [enrolledUsers, setEnrolledUsers] = useState<any[]>([]);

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
    fetchEnrolledCourses 
  } = useUserStore();

  // Check if user is already in the course
  const isJoined = enrolledCourses.some(
    enrollment => enrollment.courseId === courseId
  );

  // Get enrollment progress details if joined
  const progressDetails = enrolledCourses.find(
    enrollment => enrollment.courseId === courseId
  ) as EnrolledCourseWithProgress | undefined;

  // Course completion percentage
  const completionPercentage = progressDetails?.progress || 0;

  // Check if current user is the course creator
  // Convert both to strings to avoid type comparison issues
  // Only return true if both values exist and match
  const isCreator = Boolean(
    currentCourse?.authorId && 
    user?.id && 
    String(currentCourse.authorId) === String(user.id)
  );

  // Check if this is a language learning course
  const isLanguageCourse = currentCourse?.lessonTheme === 'language-learning';

  // Debug logging for creator detection
  console.log('Creator detection debug:', {
    currentCourse: currentCourse,
    courseAuthorId: currentCourse?.authorId,
    userId: user?.id,
    isCreator,
    authorIdType: typeof currentCourse?.authorId,
    userIdType: typeof user?.id,
    courseId: courseId,
    authorIdString: String(currentCourse?.authorId),
    userIdString: String(user?.id),
    stringComparison: String(currentCourse?.authorId) === String(user?.id),
    isAuthenticated: isAuthenticated
  });

  // Always show debug in console for troubleshooting
  useEffect(() => {
    if (currentCourse && courseId) {
      console.log('🔍 COURSE PREVIEW DEBUG:', {
        courseId,
        courseName: currentCourse.title,
        authorId: currentCourse.authorId,
        userId: user?.id,
        isAuthenticated,
        isCreator,
        isLanguageCourse
      });
    }
  }, [currentCourse, user, isAuthenticated, isCreator, isLanguageCourse, courseId]);

  // Fetch enrolled users if current user is the creator
  useEffect(() => {
    const fetchEnrolledUsers = async () => {
      if (isCreator && courseId) {
        try {
          const response = await fetch(`/api/enrollments/course/${courseId}/users`, {
            credentials: 'include',
          });
          if (response.ok) {
            const enrollments = await response.json();
            setEnrolledUsers(enrollments);
          }
        } catch (error) {
          console.error('Error fetching enrolled users:', error);
        }
      }
    };

    fetchEnrolledUsers();
  }, [isCreator, courseId]);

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

  // Simplified join course function that replaces enrollment
  const handleJoinCourse = async () => {
    if (!isAuthenticated) {
      toast({
        title: "Sign in required",
        description: "Please sign in to join this course.",
        variant: "default",
      });
      return;
    }

    if (isJoined) {
      // If already joined, go to first lesson
      if (currentLessons && currentLessons.length > 0) {
        navigate(`/courses/${courseId}/lessons/${currentLessons[0].id}`);
      }
      return;
    }

    try {
      setJoining(true);

      // Use the user store enrollment method
      if (user && courseId) {
        const { enrollInCourse } = useUserStore.getState();
        const success = await enrollInCourse(courseId);

        if (success) {
          toast({
            title: "You've joined the course!",
            description: "Ready to start learning? Let's go!",
          });

          // Refresh enrollments
          fetchEnrolledCourses();

          // Redirect to first lesson
          if (currentLessons && currentLessons.length > 0) {
            navigate(`/courses/${courseId}/lessons/${currentLessons[0].id}`);
          }
        } else {
          throw new Error("Failed to enroll in course");
        }
      }
    } catch (err) {
      const error = err as Error;
      // Check if error is "already enrolled"
      if (error.message && error.message.includes("already enrolled")) {
        toast({
          title: "You're already in this course",
          description: "Let's continue learning!",
        });

        // Redirect to first lesson
        if (currentLessons && currentLessons.length > 0) {
          navigate(`/courses/${courseId}/lessons/${currentLessons[0].id}`);
        }
      } else {
        toast({
          title: "Couldn't join course",
          description: "Please try again later.",
          variant: "destructive",
        });
      }
    } finally {
      setJoining(false);
    }
  };

  // CRITICAL DEBUG BOX - ALWAYS VISIBLE BEFORE ANY EARLY RETURNS
  const debugBoxAlwaysVisible = (
    <div className="max-w-4xl mx-auto p-4 sm:p-6">
      <div className="fixed top-0 left-0 w-full h-32 bg-red-600 text-white z-50 flex items-center justify-center text-4xl font-bold">
        ⚠️ COURSE PREVIEW COMPONENT IS RENDERING ⚠️
      </div>
      <Card className="mb-4 border-4 border-red-500 bg-red-50 mt-32">
        <CardContent className="p-4">
          <h3 className="text-lg font-bold text-red-800 mb-2">🚨 CRITICAL DEBUG INFO 🚨</h3>
          <div className="text-sm space-y-1">
            <div><strong>Course ID:</strong> {courseId || 'NOT SET'}</div>
            <div><strong>User ID:</strong> {user?.id || 'NOT SET'}</div>
            <div><strong>Is Authenticated:</strong> {isAuthenticated ? '✅ YES' : '❌ NO'}</div>
            <div><strong>Is Loading:</strong> {isLoading ? '⏳ YES' : '✅ NO'}</div>
            <div><strong>Course Loaded:</strong> {currentCourse ? '✅ YES' : '❌ NO'}</div>
            <div><strong>Has Error:</strong> {error ? '❌ YES' : '✅ NO'}</div>
            <div><strong>Is Creator:</strong> {isCreator ? '✅ YES' : '❌ NO'}</div>
            <div><strong>Is Language Course:</strong> {isLanguageCourse ? '✅ YES' : '❌ NO'}</div>
            <div><strong>Author ID:</strong> {currentCourse?.authorId || 'NOT SET'}</div>
            <div><strong>String Match:</strong> {currentCourse && user ? 
              `"${currentCourse.authorId}" === "${user.id}" = ${String(currentCourse.authorId) === String(user.id) ? '✅' : '❌'}` 
              : 'Cannot compare'}
            </div>
            <div><strong>Boolean Check Result:</strong> {Boolean(currentCourse?.authorId && user?.id && String(currentCourse.authorId) === String(user.id)) ? '✅ CREATOR' : '❌ NOT CREATOR'}</div>
            <div><strong>Course Author Exists:</strong> {currentCourse?.authorId ? '✅ YES' : '❌ NO'}</div>
            <div><strong>User ID Exists:</strong> {user?.id ? '✅ YES' : '❌ NO'}</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  // Loading state UI
  if (isLoading) {
    return (
      <>
        {debugBoxAlwaysVisible}
        <div className="max-w-4xl mx-auto p-4 sm:p-6">
          <div className="animate-pulse">
            <div className="h-10 bg-primary/10 rounded-xl w-3/4 mb-6"></div>
            <div className="h-6 bg-primary/10 rounded-xl w-1/2 mb-8"></div>
            <div className="grid grid-cols-1 gap-6">
              <div className="h-[300px] bg-primary/10 rounded-xl mb-6"></div>
              <div className="h-20 bg-primary/10 rounded-xl mb-4"></div>
              <div className="h-20 bg-primary/10 rounded-xl"></div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Error state UI
  if (error || !currentCourse) {
    return (
      <>
        {debugBoxAlwaysVisible}
        <div className="max-w-4xl mx-auto p-4 sm:p-6">
          <Card className="text-center p-8 border-border/50 shadow-md">
            <CardContent className="pt-6 flex flex-col items-center">
              <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
              <h1 className="text-2xl font-bold mb-2">Oops! Course Not Found</h1>
              <p className="text-muted-foreground mb-6">
                We couldn't find the course you're looking for.
              </p>
              <Button asChild>
                <Link href="/explore">Back to Courses</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      {debugBoxAlwaysVisible}
      <div className="max-w-4xl mx-auto p-4 sm:p-6 animate-in fade-in duration-500">
      {/* Course header with category and badge */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 px-3 py-1">
            {currentCourse.categoryId ? `Category ${currentCourse.categoryId}` : "Course"}
          </Badge>

          {currentCourse.rating > 0 && (
            <div className="flex items-center text-sm text-muted-foreground">
              <Star className="mr-1 h-4 w-4 fill-yellow-400 text-yellow-400" /> 
              <span>{currentCourse.rating.toFixed(1)}</span>
            </div>
          )}

          <div className="flex items-center text-sm text-muted-foreground">
            <UserIcon className="mr-1 h-4 w-4" />
            <span>{currentCourse.enrollmentCount} learners</span>
          </div>
        </div>

        {/* Course title */}
        <h1 className="text-3xl md:text-4xl font-bold mb-3">{currentCourse.title}</h1>

        {/* Author information */}
        <div className="flex items-center mb-6">
          <Avatar className="h-8 w-8 mr-2 border-2 border-background">
            <AvatarFallback>U</AvatarFallback>
          </Avatar>
          <span className="text-sm text-muted-foreground">Created by <span className="font-medium text-foreground">Instructor</span></span>
        </div>
      </div>

      {/* Course image */}
      {currentCourse.thumbnail && (
        <div className="mb-8 aspect-video rounded-2xl overflow-hidden shadow-lg border border-border/40">
          <img 
            src={currentCourse.thumbnail} 
            alt={currentCourse.title} 
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Course description */}
      <Card className="mb-8 bg-white border-border/40 shadow-sm overflow-hidden">
        <CardContent className="p-6">
          <h2 className="text-xl font-semibold mb-3">About This Course</h2>
          <p className="text-muted-foreground">{currentCourse.description}</p>

          {/* Course stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
            <div className="flex items-center">
              <BookOpen className="h-5 w-5 text-primary mr-2" />
              <div>
                <div className="text-sm font-medium">{currentLessons.length} Lessons</div>
                <div className="text-xs text-muted-foreground">Complete curriculum</div>
              </div>
            </div>

            <div className="flex items-center">
              <Trophy className="h-5 w-5 text-primary mr-2" />
              <div>
                <div className="text-sm font-medium">All Levels</div>
                <div className="text-xs text-muted-foreground">Beginner friendly</div>
              </div>
            </div>

            <div className="flex items-center">
              <Star className="h-5 w-5 text-primary mr-2" />
              <div>
                <div className="text-sm font-medium">
                  {currentCourse.price > 0 ? `${currentCourse.price} Points` : 'Free'}
                </div>
                <div className="text-xs text-muted-foreground">Full access</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enrolled Users Section for Course Creators */}
      {isCreator && (
        <Card className="mb-8 border-border/40 shadow-sm overflow-hidden bg-white">
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold mb-3 flex items-center">
              <UserIcon className="h-5 w-5 text-primary mr-2" />
              Enrolled Students ({enrolledUsers.length})
            </h2>
            
            {enrolledUsers.length > 0 ? (
              <div className="space-y-3">
                {enrolledUsers.map((enrollment) => (
                  <div key={enrollment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <Avatar className="h-8 w-8 mr-3">
                        <AvatarFallback>
                          {enrollment.userId.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium text-sm">User ID: {enrollment.userId}</div>
                        <div className="text-xs text-muted-foreground">
                          Enrolled: {new Date(enrollment.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="text-sm font-medium">{enrollment.progress}% complete</div>
                        <div className="text-xs text-muted-foreground">
                          {enrollment.completed ? (
                            <span className="text-green-600 flex items-center">
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Completed
                            </span>
                          ) : (
                            <span className="text-yellow-600 flex items-center">
                              <PlayCircle className="h-3 w-3 mr-1" />
                              In Progress
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <UserIcon className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No students enrolled yet</p>
                <p className="text-sm">Share your course to get your first students!</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Action buttons section */}
      <Card className="mb-8 border-border/40 shadow-sm overflow-hidden bg-white">
        <CardContent className="p-6">
          {/* Debug: Show enrollment status - ALWAYS VISIBLE */}
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-sm">
            <strong>🔍 DEBUG INFO (Always Visible):</strong><br/>
            Authenticated: {isAuthenticated ? '✅ YES' : '❌ NO'}<br/>
            User Loading: {!user && isAuthenticated ? 'LOADING...' : 'LOADED'}<br/>
            Enrolled: {isJoined ? '✅ YES' : '❌ NO'}<br/>
            Course ID: {courseId || 'NOT SET'}<br/>
            User ID: {user?.id || 'NOT SET'} (type: {typeof user?.id})<br/>
            Course Author ID: {currentCourse?.authorId || 'NOT SET'} (type: {typeof currentCourse?.authorId})<br/>
            Course Loaded: {currentCourse ? '✅ YES' : '❌ NO'}<br/>
            Total Enrollments: {enrolledCourses?.length || 0}<br/>
            <strong>Is Creator: {isCreator ? '✅ YES' : '❌ NO'}</strong><br/>
            <strong>Language Course: {isLanguageCourse ? '✅ YES' : '❌ NO'}</strong><br/>
            Course Theme: {currentCourse?.lessonTheme || 'Not set'}<br/>
            <strong>String Comparison: {currentCourse && user ? 
              `"${currentCourse.authorId}" === "${user.id}" = ${String(currentCourse.authorId) === String(user.id) ? '✅' : '❌'}` 
              : 'Cannot compare - missing data'}
            </strong>
          </div>
          
          {/* THREE CLEAR STATES FOR COURSE PREVIEW */}
          
          {/* STATE 1: COURSE CREATOR VIEW */}
          {isAuthenticated && isCreator ? (
            <div className="space-y-4">
              {isLanguageCourse ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                  <h3 className="font-semibold text-emerald-900 mb-2 flex items-center">
                    <Star className="h-4 w-4 mr-2" />
                    Language Course Creator
                  </h3>
                  <p className="text-emerald-700 text-sm mb-3">
                    You created this language learning course. Manage lessons and track learner progress.
                  </p>
                  <div className="flex gap-2 text-xs text-emerald-600 mt-2">
                    <Badge variant="secondary" className="bg-emerald-100 text-emerald-800">
                      <Brain className="h-3 w-3 mr-1" />
                      Language Learning
                    </Badge>
                    <Badge variant="secondary" className="bg-cyan-100 text-cyan-800">
                      <Globe className="h-3 w-3 mr-1" />
                      Interactive Content
                    </Badge>
                  </div>
                </div>
              ) : (
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <h3 className="font-semibold text-purple-900 mb-2 flex items-center">
                    <Star className="h-4 w-4 mr-2" />
                    Course Creator Dashboard
                  </h3>
                  <p className="text-purple-700 text-sm mb-3">
                    You are the creator of this course. Manage content and track student progress.
                  </p>
                </div>
              )}
              
              <div className="flex gap-3">
                <Button 
                  className={`flex-1 py-4 ${isLanguageCourse ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-primary hover:bg-primary/90'}`}
                  onClick={() => navigate(`/courses/${courseId}/edit`)}
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  {isLanguageCourse ? 'Edit Language Course' : 'Edit Course'}
                </Button>
                <Button 
                  variant="outline"
                  className="flex-1 py-4" 
                  onClick={() => {
                    toast({
                      title: "Analytics coming soon",
                      description: `${isLanguageCourse ? 'Language learning' : 'Course'} analytics and insights will be available soon.`,
                    });
                  }}
                >
                  <Brain className="mr-2 h-4 w-4" />
                  View Analytics
                </Button>
              </div>
            </div>
          
          ) : isAuthenticated && isJoined ? (
            <div className="space-y-4">
              {/* STATE 2: ENROLLED STUDENT VIEW */}
              {isLanguageCourse ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                  <h3 className="font-semibold text-emerald-900 mb-2 flex items-center">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Language Learning Progress
                  </h3>
                  <p className="text-emerald-700 text-sm mb-3">
                    Continue your language learning journey with interactive lessons and personalized content.
                  </p>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-emerald-800">Your Progress</span>
                    <span className="text-sm text-emerald-600">{Math.round(completionPercentage)}% Complete</span>
                  </div>
                  <Progress value={completionPercentage} className="h-2 bg-emerald-100" />
                </div>
              ) : (
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-medium">Your Progress</h3>
                    <span className="text-sm text-muted-foreground">{Math.round(completionPercentage)}% Complete</span>
                  </div>
                  <Progress value={completionPercentage} className="h-2" />
                </div>
              )}

              <Button 
                className={`w-full py-6 text-lg transition-all ${
                  isLanguageCourse 
                    ? 'bg-emerald-600 hover:bg-emerald-700' 
                    : 'bg-primary hover:bg-primary/90'
                }`}
                onClick={handleJoinCourse}
              >
                <PlayCircle className="mr-2 h-5 w-5" />
                {completionPercentage > 0 ? 
                  (isLanguageCourse ? 'Continue Language Learning' : 'Continue Learning') : 
                  (isLanguageCourse ? 'Start Language Learning' : 'Start Learning')
                }
              </Button>
              
              {/* Debug: Leave course to test enrollment */}
              <div className="flex gap-2 mt-2">
                <Button 
                  variant="outline"
                  className="flex-1" 
                  onClick={() => {
                    if (user && courseId) {
                      const { leaveCourse } = useUserStore.getState();
                      leaveCourse(courseId);
                      toast({
                        title: "Left course",
                        description: "You can now test enrollment again.",
                      });
                    }
                  }}
                >
                  Leave This Course
                </Button>
                <Button 
                  variant="outline"
                  className="flex-1" 
                  onClick={() => {
                    // Clear all enrollments to test fresh enrollment
                    const userStore = useUserStore.getState();
                    userStore.enrolledCourses.length = 0;
                    toast({
                      title: "Cleared all enrollments",
                      description: "Refresh the page to see enrollment buttons.",
                    });
                  }}
                >
                  Clear All Enrollments
                </Button>
              </div>
            </div>
          
          ) : (
            <div className="space-y-4">
              {/* STATE 3: NOT ENROLLED (AUTHENTICATED OR UNAUTHENTICATED) */}
              {!isAuthenticated ? (
                <div className={`rounded-lg p-4 ${
                  isLanguageCourse 
                    ? 'bg-cyan-50 border border-cyan-200' 
                    : 'bg-yellow-50 border border-yellow-200'
                }`}>
                  <h3 className={`font-semibold mb-2 ${
                    isLanguageCourse ? 'text-cyan-900' : 'text-yellow-900'
                  }`}>
                    {isLanguageCourse ? 'Sign in to start your language journey' : 'Sign in to enroll'}
                  </h3>
                  <p className={`text-sm mb-3 ${
                    isLanguageCourse ? 'text-cyan-700' : 'text-yellow-700'
                  }`}>
                    {isLanguageCourse 
                      ? 'Please sign in to access interactive language lessons and track your progress.'
                      : 'Please sign in to join this course and access all lessons.'
                    }
                  </p>
                  {isLanguageCourse && (
                    <div className="flex gap-2 text-xs text-cyan-600 mt-2">
                      <Badge variant="secondary" className="bg-cyan-100 text-cyan-800">
                        <Globe className="h-3 w-3 mr-1" />
                        Language Learning
                      </Badge>
                      <Badge variant="secondary" className="bg-emerald-100 text-emerald-800">
                        <Brain className="h-3 w-3 mr-1" />
                        Interactive Content
                      </Badge>
                    </div>
                  )}
                </div>
              ) : (
                <div className={`rounded-lg p-4 ${
                  isLanguageCourse 
                    ? 'bg-emerald-50 border border-emerald-200' 
                    : 'bg-blue-50 border border-blue-200'
                }`}>
                  <h3 className={`font-semibold mb-2 ${
                    isLanguageCourse ? 'text-emerald-900' : 'text-blue-900'
                  }`}>
                    {isLanguageCourse ? 'Ready to learn a new language?' : 'Ready to start learning?'}
                  </h3>
                  <p className={`text-sm mb-3 ${
                    isLanguageCourse ? 'text-emerald-700' : 'text-blue-700'
                  }`}>
                    {isLanguageCourse 
                      ? 'Join this course to access interactive language lessons, practice materials, and track your progress.'
                      : 'Join this course to access all lessons and create personal study materials.'
                    }
                  </p>
                  {isLanguageCourse && (
                    <div className="flex gap-2 text-xs text-emerald-600 mt-2">
                      <Badge variant="secondary" className="bg-emerald-100 text-emerald-800">
                        <Globe className="h-3 w-3 mr-1" />
                        Language Learning
                      </Badge>
                      <Badge variant="secondary" className="bg-cyan-100 text-cyan-800">
                        <Brain className="h-3 w-3 mr-1" />
                        AI-Powered Content
                      </Badge>
                    </div>
                  )}
                </div>
              )}
              
              {!isAuthenticated ? (
                <Button 
                  className={`w-full py-6 text-lg transition-all font-semibold ${
                    isLanguageCourse 
                      ? 'bg-cyan-600 hover:bg-cyan-700' 
                      : 'bg-primary hover:bg-primary/90'
                  }`}
                  onClick={() => navigate('/auth/login')}
                >
                  <UserIcon className="mr-2 h-5 w-5" />
                  {isLanguageCourse ? 'Sign In to Start Learning' : 'Sign In to Enroll'}
                </Button>
              ) : (
                <Button 
                  className={`w-full py-6 text-lg transition-all font-semibold ${
                    isLanguageCourse 
                      ? 'bg-emerald-600 hover:bg-emerald-700' 
                      : 'bg-green-600 hover:bg-green-700'
                  }`}
                  onClick={handleJoinCourse}
                  disabled={joining}
                >
                  {joining ? (
                    <>
                      <div className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-white border-r-transparent"></div>
                      {isLanguageCourse ? 'Joining Language Course...' : 'Enrolling in Course...'}
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-5 w-5" />
                      {isLanguageCourse ? 'Start Language Learning - FREE' : 'Enroll in Course - FREE'}
                    </>
                  )}
                </Button>
              )}
              
              <Button 
                variant="outline"
                className="w-full" 
                onClick={() => {
                  const nextCourseId = courseId === 1 ? 3 : 1;
                  navigate(`/courses/${nextCourseId}`);
                }}
              >
                🔧 Visit Different Course (Test)
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Lesson list with Theme Visualization */}
      <div className="mb-20 md:mb-8">
        {/* Theme Settings Link - only visible when enrolled */}
        {isJoined && (
          <div className="flex justify-end mb-4">
            <Button 
              variant="outline" 
              size="sm" 
              asChild
              className="flex items-center text-xs"
            >
              <Link href="/theme-settings">
                <Palette className="h-3.5 w-3.5 mr-1" />
                Change Visualization
              </Link>
            </Button>
          </div>
        )}

        <h2 className="text-xl font-semibold mb-4">Course Content</h2>

        {isJoined ? (
          <>
            <div className="theme-container mb-8" data-course-theme={currentCourse.lessonTheme}>
              <ThemeRenderer 
                course={currentCourse}
                lessons={currentLessons}
                currentLessonId={undefined}
                userProgress={{
                  completedLessons: progressDetails?.lessonProgress?.filter(p => p.completed).map(p => p.lessonId) || [],
                  currentLessonId: undefined
                }}
                unlockAllLessons={String(currentCourse.authorId) === String(user?.id)}
              />
            </div>
            
            {/* Study Materials Section */}
            <div className="mt-8 border-2 border-green-200 bg-green-50 rounded-lg p-6">
              <div className="mb-4">
                <h3 className="text-lg font-semibold flex items-center text-green-800 mb-2">
                  <Brain className="mr-2 h-5 w-5" />
                  Study Materials
                  <Badge variant="secondary" className="ml-2">Enrolled Feature</Badge>
                </h3>
                <p className="text-green-700 text-sm">Create personal notes and flashcards for this course</p>
              </div>
              <CourseNotesFlashcards 
                courseId={courseId!} 
                userId={user?.id!}
                courseTitle={currentCourse.title}
              />
            </div>
          </>
        ) : (
          <div className="space-y-3">
            {currentLessons.map((lesson, index) => {
              return (
                <Card 
                  key={lesson.id} 
                  className="border-border/40 shadow-sm overflow-hidden transition-all hover:shadow-md bg-white"
                >
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 mr-3">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary font-medium text-xs">
                          {index + 1}
                        </div>
                      </div>
                      <div>
                        <h3 className="font-medium">{lesson.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          Join course to unlock content
                        </p>
                      </div>
                    </div>

                    <Button 
                      asChild
                      variant="outline" 
                      size="sm" 
                      className="ml-2 flex-shrink-0"
                    >
                      <Link href={`#`} onClick={(e) => { e.preventDefault(); handleJoinCourse(); }}>
                        <Lock className="h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Start button - bottom fixed on mobile */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-background border-t border-border z-10">
        <Button 
          className="w-full py-6 text-lg bg-primary hover:bg-primary/90" 
          onClick={handleJoinCourse}
          disabled={joining}
        >
          {isJoined ? (
            <>
              <PlayCircle className="mr-2 h-5 w-5" />
              {completionPercentage > 0 ? 'Continue Learning' : 'Start Learning'}
            </>
          ) : joining ? (
            <>
              <div className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-white border-r-transparent"></div>
              Joining...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-5 w-5" />
              Join Course
            </>
          )}
        </Button>
      </div>

      {/* Personal Study Materials - Only show if user is enrolled */}
      {isJoined && isAuthenticated && user && courseId && (
        <div className="mt-8">
          <CourseNotesFlashcards courseId={courseId} userId={user.id} />
        </div>
      )}
      </div>
    </>
  );
}

export default CoursePreview;