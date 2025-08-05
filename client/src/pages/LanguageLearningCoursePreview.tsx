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
  Globe,
  Languages,
  Target,
  MessageCircle,
  Volume2,
  FileText,
  Users,
  Clock,
  BookMarked,
  Headphones,
  Mic,
  PenTool,
  Award,
  TrendingUp,
  Calendar,
  Flag,
  Eye,
  Settings,
  BarChart3,
  Share,
  Copy,
  Trash2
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

const LanguageLearningCoursePreview = () => {
  const [match, params] = useRoute('/language-courses/:id');
  const [, navigate] = useLocation();
  const courseId = match ? parseInt(params.id) : null;

  // CRITICAL DEBUG: Check if this component is rendering  
  console.log('🟡 LANGUAGE LEARNING COURSE PREVIEW RENDERING', { match, params, courseId });
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const [joining, setJoining] = useState(false);
  const [enrollmentData, setEnrollmentData] = useState<EnrolledCourseWithProgress | null>(null);
  const [userStats, setUserStats] = useState<any>(null);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrolledUsers, setEnrolledUsers] = useState<any[]>([]);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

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
  const isCreator = Boolean(
    isAuthenticated && 
    currentCourse?.authorId && 
    user?.id && 
    String(currentCourse.authorId) === String(user.id)
  );

  console.log('🔍 CREATOR DETECTION DEBUG:', {
    currentCourse: currentCourse?.title,
    authorId: currentCourse?.authorId,
    userId: user?.id,
    isCreator,
    isAuthenticated,
    userObject: user
  });

  // Check enrollment status and fetch user data
  useEffect(() => {
    const checkEnrollmentAndFetchData = async () => {
      if (courseId && isAuthenticated && user) {
        try {
          // Check enrollment status
          const enrollmentResponse = await apiRequest('/api/enrollments');
          const userEnrollments = enrollmentResponse || [];
          const courseEnrollment = userEnrollments.find((e: any) => e.courseId === courseId);
          
          setIsEnrolled(!!courseEnrollment);
          setEnrollmentData(courseEnrollment);

          if (courseEnrollment) {
            // Fetch user stats for this course
            try {
              const statsResponse = await apiRequest(`/api/users/${user.id}/courses/${courseId}/stats`);
              setUserStats(statsResponse);
            } catch (error) {
              console.log('Stats not available yet');
            }

            // Fetch user achievements for this course
            try {
              const achievementsResponse = await apiRequest(`/api/users/${user.id}/courses/${courseId}/achievements`);
              setAchievements(achievementsResponse || []);
            } catch (error) {
              console.log('Achievements not available yet');
            }
          }
        } catch (error) {
          console.error('Error checking enrollment:', error);
        }
      }
    };

    if (courseId) {
      fetchCourseWithDetails(courseId);
      fetchLessonsForCourse(courseId);
      
      if (isAuthenticated) {
        fetchEnrolledCourses();
        checkEnrollmentAndFetchData();
      }
    }

    return () => {
      clearCurrentCourse();
    };
  }, [courseId, isAuthenticated, fetchCourseWithDetails, fetchLessonsForCourse, fetchEnrolledCourses, clearCurrentCourse]);

  // Fetch enrolled users if current user is the creator
  useEffect(() => {
    const fetchEnrolledUsers = async () => {
      if (isCreator && courseId !== null) {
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
        navigate(`/lessons/${currentLessons[0].id}`);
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
            title: "Welcome to your language journey!",
            description: "Your immersive learning experience begins now.",
          });

          // Refresh enrollments and course data
          fetchEnrolledCourses();
          fetchCourseWithDetails(courseId); // Refresh course to get updated enrollment count

          // Redirect to first lesson
          if (currentLessons && currentLessons.length > 0) {
            navigate(`/lessons/${currentLessons[0].id}`);
          }
        } else {
          throw new Error("Failed to enroll in course");
        }
      }
    } catch (err) {
      const error = err as Error;
      if (error.message && error.message.includes("already enrolled")) {
        toast({
          title: "You're already enrolled",
          description: "Continue your language learning journey!",
        });

        // Refresh enrollments and course data
        fetchEnrolledCourses();
        fetchCourseWithDetails(courseId);

        if (currentLessons && currentLessons.length > 0) {
          navigate(`/lessons/${currentLessons[0].id}`);
        }
      } else {
        toast({
          title: "Enrollment failed",
          description: "Please try again later.",
          variant: "destructive",
        });
      }
    } finally {
      setJoining(false);
    }
  };

  // Course action handlers
  const handlePublishCourse = async () => {
    if (!courseId || actionLoading) return;
    
    setActionLoading('publish');
    try {
      const response = await fetch(`/api/courses/${courseId}/publish`, {
        method: 'PATCH',
        credentials: 'include'
      });

      if (response.ok) {
        const result = await response.json();
        toast({
          title: "Success",
          description: result.message
        });
        
        // Refresh course data to get updated published status
        if (courseId !== null) {
          await fetchCourseWithDetails(courseId);
        }
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Failed to publish course');
      }
    } catch (error) {
      console.error('Error publishing course:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to publish course',
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleShareCourse = async () => {
    if (!courseId || actionLoading) return;
    
    setActionLoading('share');
    try {
      const response = await fetch(`/api/courses/${courseId}/share`, {
        method: 'POST',
        credentials: 'include'
      });

      if (response.ok) {
        const result = await response.json();
        
        // Copy to clipboard
        await navigator.clipboard.writeText(result.shareUrl);
        
        toast({
          title: "Success",
          description: "Share URL copied to clipboard!"
        });
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Failed to generate share URL');
      }
    } catch (error) {
      console.error('Error sharing course:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to share course',
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDuplicateCourse = async () => {
    if (!courseId || actionLoading) return;
    
    setActionLoading('duplicate');
    try {
      const response = await fetch(`/api/courses/${courseId}/duplicate`, {
        method: 'POST',
        credentials: 'include'
      });

      if (response.ok) {
        const result = await response.json();
        toast({
          title: "Success",
          description: "Course duplicated successfully! Redirecting to the new course..."
        });
        
        // Navigate to the new course
        setTimeout(() => {
          navigate(`/language-courses/${result.course.id}`);
        }, 1500);
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Failed to duplicate course');
      }
    } catch (error) {
      console.error('Error duplicating course:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to duplicate course',
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteCourse = async () => {
    if (!courseId || actionLoading) return;
    
    if (!confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      return;
    }
    
    setActionLoading('delete');
    try {
      const response = await fetch(`/api/courses/${courseId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Course deleted successfully!"
        });
        
        // Navigate back to dashboard
        navigate('/dashboard');
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete course');
      }
    } catch (error) {
      console.error('Error deleting course:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to delete course',
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  // Loading state UI
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
        <div className="max-w-6xl mx-auto p-4 sm:p-6">
          <div className="animate-pulse">
            <div className="h-12 bg-emerald-200 rounded-xl w-3/4 mb-6"></div>
            <div className="h-6 bg-teal-200 rounded-xl w-1/2 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <div className="h-[400px] bg-emerald-100 rounded-xl mb-6"></div>
              </div>
              <div className="h-[600px] bg-teal-100 rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state UI
  if (error || !currentCourse) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
        <div className="max-w-6xl mx-auto p-4 sm:p-6">
          <Card className="text-center p-8 border-border/50 shadow-md">
            <CardContent className="pt-6 flex flex-col items-center">
              <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
              <h1 className="text-2xl font-bold mb-2">Course Not Found</h1>
              <p className="text-muted-foreground mb-6">
                The language course you're looking for doesn't exist.
              </p>
              <Button asChild>
                <Link href="/explore">Explore Courses</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // STATE 1: Course Creator View
  if (isCreator) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
        <div className="max-w-6xl mx-auto p-4 sm:p-6 animate-in fade-in duration-500">
          
          {/* Creator Header */}
          <div className="mb-8 text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="p-3 bg-gradient-to-r from-purple-500 to-emerald-600 rounded-full">
                <Languages className="h-8 w-8 text-white" />
              </div>
              <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-300 px-4 py-2 text-sm">
                Course Creator Dashboard
              </Badge>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-emerald-600 bg-clip-text text-transparent">
              {currentCourse.title}
            </h1>
            
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-4">
              Manage your language learning course
            </p>

            {/* Course Status Indicator */}
            <div className="flex items-center justify-center gap-4 mb-6">
              <Badge 
                variant={currentCourse?.published ? "default" : "secondary"}
                className={currentCourse?.published ? "bg-green-100 text-green-800 border-green-300" : "bg-gray-100 text-gray-600 border-gray-300"}
              >
                {currentCourse?.published ? "📢 Published" : "📝 Draft"}
              </Badge>
              {currentCourse?.published && (
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
                  🌐 Visible on Explore Page
                </Badge>
              )}
            </div>

            {/* Creator Actions */}
            <div className="flex items-center justify-center gap-2 mb-6 flex-wrap">
              <Button asChild className="bg-purple-600 hover:bg-purple-700">
                <Link href={`/courses/${courseId}/edit`}>
                  <Settings className="h-4 w-4 mr-2" />
                  Edit Course
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href={`/courses/${courseId}/analytics`}>
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Analytics
                </Link>
              </Button>
              <Button 
                variant="outline"
                onClick={handlePublishCourse}
                disabled={actionLoading === 'publish'}
                className={currentCourse?.published ? "border-green-500 text-green-600" : "border-blue-500 text-blue-600"}
              >
                {actionLoading === 'publish' ? (
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"></div>
                ) : (
                  <Eye className="h-4 w-4 mr-2" />
                )}
                {currentCourse?.published ? 'Unpublish' : 'Publish'}
              </Button>
              <Button 
                variant="outline"
                onClick={handleShareCourse}
                disabled={actionLoading === 'share'}
              >
                {actionLoading === 'share' ? (
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"></div>
                ) : (
                  <Share className="h-4 w-4 mr-2" />
                )}
                Share
              </Button>
              <Button 
                variant="outline"
                onClick={handleDuplicateCourse}
                disabled={actionLoading === 'duplicate'}
              >
                {actionLoading === 'duplicate' ? (
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"></div>
                ) : (
                  <Copy className="h-4 w-4 mr-2" />
                )}
                Duplicate
              </Button>
              <Button 
                variant="outline"
                onClick={handleDeleteCourse}
                disabled={actionLoading === 'delete'}
                className="border-red-500 text-red-600 hover:bg-red-50"
              >
                {actionLoading === 'delete' ? (
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"></div>
                ) : (
                  <Trash2 className="h-4 w-4 mr-2" />
                )}
                Delete
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Course Stats */}
            <Card className="bg-white/80 backdrop-blur-sm border-purple-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-800">
                  <BarChart3 className="h-5 w-5" />
                  Course Statistics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Students</span>
                    <span className="font-bold text-purple-600">{enrolledUsers.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Lessons</span>
                    <span className="font-bold text-purple-600">{currentLessons.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Course Rating</span>
                    <span className="font-bold text-purple-600">4.8 ⭐</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Enrolled Students */}
            <Card className="lg:col-span-2 bg-white/80 backdrop-blur-sm border-purple-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-800">
                  <Users className="h-5 w-5" />
                  Enrolled Students ({enrolledUsers.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {enrolledUsers.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No students enrolled yet</p>
                  ) : (
                    enrolledUsers.map((enrollment, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-purple-100 text-purple-600">
                              {enrollment.user?.username?.[0]?.toUpperCase() || 'U'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{enrollment.user?.username || 'Anonymous'}</p>
                            <p className="text-sm text-gray-500">
                              Enrolled {new Date(enrollment.enrolledAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-purple-600">
                            {enrollment.progress || 0}% Complete
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // STATE 2: Enrolled User View  
  if (isJoined || isEnrolled) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
        <div className="max-w-6xl mx-auto p-4 sm:p-6 animate-in fade-in duration-500">
          
          {/* Enrolled User Header */}
          <div className="mb-8 text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="p-3 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full">
                <Languages className="h-8 w-8 text-white" />
              </div>
              <Badge variant="outline" className="bg-emerald-100 text-emerald-700 border-emerald-300 px-4 py-2 text-sm">
                Language Learning Experience
              </Badge>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              {currentCourse.title}
            </h1>
            
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-6">
              {currentCourse.description}
            </p>
          </div>

        {/* New 2-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left Column - Main Content (60%) */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Course At a Glance */}
            <Card className="bg-white/80 backdrop-blur-sm border-emerald-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-emerald-800">
                  <Eye className="h-5 w-5" />
                  Course At a Glance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-gray-700 leading-relaxed">
                    This <strong>{currentCourse.title}</strong> course offers a gentle but immersive journey through practical language. 
                    You'll explore everyday dialogues, real-life recordings, and comic stories to build confidence and fluency naturally — no rote memorization.
                  </p>
                  
                  {/* Sample lesson preview */}
                  {currentLessons.length > 0 && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                      <h4 className="font-medium text-emerald-800 mb-2">Preview from Lesson 1:</h4>
                      <div className="text-sm text-emerald-700 space-y-1">
                        <p>– Cześć! Jak się masz?</p>
                        <p>– Dobrze, dziękuję. A Ty?</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Lesson Preview */}
            <Card className="bg-white/80 backdrop-blur-sm border-cyan-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-cyan-800">
                  <BookMarked className="h-5 w-5" />
                  Course Curriculum
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {currentLessons.slice(0, 5).map((lesson, index) => (
                    <div key={lesson.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full text-white text-sm font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-800">{lesson.title}</h4>
                        <p className="text-sm text-gray-600">Interactive lesson with comprehensible input</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">15 min</span>
                      </div>
                    </div>
                  ))}
                  
                  {currentLessons.length > 5 && (
                    <div className="text-center p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg">
                      <p className="text-sm text-gray-600">
                        + {currentLessons.length - 5} more lessons to explore
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Sidebar (40%) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Enrollment Card */}
            <Card className="bg-white/90 backdrop-blur-sm border-emerald-200 shadow-lg sticky top-6">
              <CardContent className="p-6">
                
                {isEnrolled || isJoined ? (
                  /* ENROLLED USER DASHBOARD */
                  <div className="space-y-6">
                    {/* Welcome back header */}
                    <div className="text-center space-y-3">
                      <div className="p-4 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full mx-auto w-fit">
                        <Trophy className="h-8 w-8 text-white" />
                      </div>
                      <h3 className="font-semibold text-gray-800">Welcome back!</h3>
                      <p className="text-sm text-gray-600">Continue your language mastery journey</p>
                    </div>

                    {/* Progress Overview */}
                    <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg p-4 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-700">Course Progress</span>
                        <span className="text-lg font-bold text-emerald-600">{enrollmentData?.progress || completionPercentage || 0}%</span>
                      </div>
                      <Progress value={enrollmentData?.progress || completionPercentage || 0} className="h-3" />
                      <div className="flex justify-between text-xs text-gray-600">
                        <span>{userStats?.totalLessonsCompleted || 0} lessons completed</span>
                        <span>{currentLessons.length - (userStats?.totalLessonsCompleted || 0)} remaining</span>
                      </div>
                    </div>

                    {/* Study Stats */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white/60 backdrop-blur-sm border border-emerald-100 rounded-lg p-3 text-center">
                        <div className="flex items-center justify-center mb-2">
                          <Calendar className="h-4 w-4 text-emerald-600" />
                        </div>
                        <p className="text-xl font-bold text-emerald-600">{userStats?.currentStreak || 0}</p>
                        <p className="text-xs text-gray-600">Day Streak</p>
                      </div>
                      <div className="bg-white/60 backdrop-blur-sm border border-teal-100 rounded-lg p-3 text-center">
                        <div className="flex items-center justify-center mb-2">
                          <TrendingUp className="h-4 w-4 text-teal-600" />
                        </div>
                        <p className="text-xl font-bold text-teal-600">{userStats?.averageScore || 0}%</p>
                        <p className="text-xs text-gray-600">Avg Score</p>
                      </div>
                    </div>

                    {/* Achievements */}
                    {achievements.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                          <Award className="h-4 w-4 text-amber-500" />
                          Recent Achievements
                        </h4>
                        <div className="flex gap-2 overflow-x-auto">
                          {achievements.slice(0, 3).map((achievement, index) => (
                            <div key={index} className="flex-shrink-0 bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-lg p-3 min-w-[120px] text-center">
                              <div className="text-2xl mb-1">{achievement.badgeIcon || '🏆'}</div>
                              <p className="text-xs font-medium text-gray-700">{achievement.title}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="space-y-3">
                      <Button 
                        className="w-full py-6 text-lg bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 transition-all font-semibold" 
                        onClick={handleJoinCourse}
                      >
                        <PlayCircle className="mr-2 h-5 w-5" />
                        {(enrollmentData?.progress || completionPercentage) > 0 ? 'Continue Learning' : 'Start Learning'}
                      </Button>
                      
                      {/* Quick access tools for enrolled users */}
                      <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" size="sm" className="text-xs py-3">
                          <Brain className="h-3 w-3 mr-1" />
                          Review Words
                        </Button>
                        <Button variant="outline" size="sm" className="text-xs py-3">
                          <Flag className="h-3 w-3 mr-1" />
                          Practice Quiz
                        </Button>
                      </div>
                    </div>

                    {/* Rate & Review Section (Only for enrolled users) */}
                    <div className="border-t pt-4 space-y-3">
                      <h4 className="text-sm font-medium text-gray-700">Share Your Experience</h4>
                      <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" size="sm" className="text-xs">
                          <Star className="h-3 w-3 mr-1" />
                          Rate Course
                        </Button>
                        <Button variant="outline" size="sm" className="text-xs">
                          <MessageCircle className="h-3 w-3 mr-1" />
                          Feedback
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="p-4 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full mx-auto w-fit mb-3">
                        <Languages className="h-8 w-8 text-white" />
                      </div>
                      <h3 className="font-semibold text-gray-800 mb-2">Start Your Language Journey</h3>
                      <p className="text-sm text-gray-600">Join thousands of learners mastering this language</p>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Course Access</span>
                        <span className="font-semibold text-emerald-600">FREE</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Lifetime Access</span>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Mobile & Desktop</span>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      </div>
                    </div>
                    
                    <Button 
                      className="w-full py-6 text-lg bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 transition-all font-semibold" 
                      onClick={handleJoinCourse}
                      disabled={joining}
                    >
                      {joining ? (
                        <>
                          <div className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-white border-r-transparent"></div>
                          Enrolling...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-5 w-5" />
                          Enroll Now - Free
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Course Details - Dynamic */}
            <Card className="bg-white/80 backdrop-blur-sm border-teal-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-teal-800">
                  <BookOpen className="h-5 w-5" />
                  Course Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-100 rounded-lg">
                    <BookMarked className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{currentLessons.length} Lessons</p>
                    <p className="text-sm text-gray-600">Interactive content blocks</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-teal-100 rounded-lg">
                    <Clock className="h-4 w-4 text-teal-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">~{Math.round(currentLessons.length * 15)} Minutes</p>
                    <p className="text-sm text-gray-600">Total course duration</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-cyan-100 rounded-lg">
                    <Users className="h-4 w-4 text-cyan-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{currentCourse.enrollmentCount || 0} Students</p>
                    <p className="text-sm text-gray-600">Active learners enrolled</p>
                  </div>
                </div>
                
                {/* Quick access features */}
                <div className="border-t pt-4">
                  <h4 className="text-sm font-medium text-gray-800 mb-3">Quick Access</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" size="sm" className="text-xs">
                      <Volume2 className="h-3 w-3 mr-1" />
                      Audio
                    </Button>
                    <Button variant="outline" size="sm" className="text-xs">
                      <FileText className="h-3 w-3 mr-1" />
                      Reading
                    </Button>
                    <Button variant="outline" size="sm" className="text-xs">
                      <MessageCircle className="h-3 w-3 mr-1" />
                      Vocab
                    </Button>
                    <Button variant="outline" size="sm" className="text-xs">
                      <Trophy className="h-3 w-3 mr-1" />
                      Games
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
    );
  }

  // STATE 3: Non-enrolled User View (Default)
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-6xl mx-auto p-4 sm:p-6 animate-in fade-in duration-500">
        
        {/* Non-enrolled User Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full">
              <Languages className="h-8 w-8 text-white" />
            </div>
            <Badge variant="outline" className="bg-emerald-100 text-emerald-700 border-emerald-300 px-4 py-2 text-sm">
              Language Learning Experience
            </Badge>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            {currentCourse.title}
          </h1>
          
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-6">
            {currentCourse.description}
          </p>

          {/* Course Stats */}
          <div className="flex items-center justify-center gap-6 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span>4.8 rating</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>{currentCourse.enrollmentCount || 0} students</span>
            </div>
            <div className="flex items-center gap-1">
              <BookOpen className="h-4 w-4" />
              <span>{currentLessons.length} lessons</span>
            </div>
          </div>
        </div>

        {/* Non-enrolled User Content */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left Column - Course Preview */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Course At a Glance */}
            <Card className="bg-white/80 backdrop-blur-sm border-emerald-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-emerald-800">
                  <Eye className="h-5 w-5" />
                  Course At a Glance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-gray-700 leading-relaxed">
                    This <strong>{currentCourse.title}</strong> course offers a gentle but immersive journey through practical language. 
                    You'll explore everyday dialogues, real-life recordings, and comic stories to build confidence and fluency naturally — no rote memorization.
                  </p>
                  
                  {/* Sample lesson preview */}
                  {currentLessons.length > 0 && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                      <h4 className="font-medium text-emerald-800 mb-2">Preview from Lesson 1:</h4>
                      <div className="text-sm text-emerald-700 space-y-1">
                        <p>– Cześć! Jak się masz?</p>
                        <p>– Dobrze, dziękuję. A Ty?</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Course Curriculum Preview */}
            <Card className="bg-white/80 backdrop-blur-sm border-cyan-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-cyan-800">
                  <BookMarked className="h-5 w-5" />
                  Course Curriculum
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {currentLessons.slice(0, 5).map((lesson, index) => (
                    <div key={lesson.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full text-white text-sm font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-800">{lesson.title}</h4>
                        <p className="text-sm text-gray-600">Interactive lesson with comprehensible input</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Lock className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">15 min</span>
                      </div>
                    </div>
                  ))}
                  
                  {currentLessons.length > 5 && (
                    <div className="text-center p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg">
                      <p className="text-sm text-gray-600">
                        + {currentLessons.length - 5} more lessons to explore
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Enrollment */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Enrollment Card */}
            <Card className="bg-white/90 backdrop-blur-sm border-emerald-200 shadow-lg sticky top-6">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="p-4 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full mx-auto w-fit mb-3">
                      <Languages className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-800 mb-2">Start Your Language Journey</h3>
                    <p className="text-sm text-gray-600">Join thousands of learners mastering this language</p>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Course Access</span>
                      <span className="font-semibold text-emerald-600">FREE</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Lifetime Access</span>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Mobile & Desktop</span>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full py-6 text-lg bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 transition-all font-semibold" 
                    onClick={handleJoinCourse}
                    disabled={joining}
                  >
                    {joining ? (
                      <>
                        <div className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-white border-r-transparent"></div>
                        Enrolling...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-5 w-5" />
                        Enroll Now - Free
                      </>
                    )}
                  </Button>
                  
                  {!isAuthenticated && (
                    <p className="text-xs text-center text-gray-500">
                      Sign in required to enroll
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Course Details */}
            <Card className="bg-white/80 backdrop-blur-sm border-teal-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-teal-800">
                  <BookOpen className="h-5 w-5" />
                  Course Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-100 rounded-lg">
                    <BookMarked className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{currentLessons.length} Lessons</p>
                    <p className="text-sm text-gray-600">Interactive content blocks</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-teal-100 rounded-lg">
                    <Clock className="h-4 w-4 text-teal-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">~{Math.round(currentLessons.length * 15)} Minutes</p>
                    <p className="text-sm text-gray-600">Total course duration</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-cyan-100 rounded-lg">
                    <Users className="h-4 w-4 text-cyan-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{currentCourse.enrollmentCount || 0} Students</p>
                    <p className="text-sm text-gray-600">Active learners enrolled</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LanguageLearningCoursePreview;