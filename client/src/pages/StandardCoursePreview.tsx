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
  Target,
  FileText,
  Users,
  Clock,
  BookMarked,
  Award,
  TrendingUp,
  Calendar,
  Laptop,
  Download,
  Bookmark,
  Monitor,
  Zap,
  Code,
  Database,
  Settings,
  ChevronRight,
  GraduationCap,
  Shield,
  Lightbulb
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

const StandardCoursePreview = () => {
  const [match, params] = useRoute('/standard-courses/:id');
  const [, navigate] = useLocation();
  const courseId = match ? parseInt(params.id) : null;
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const [joining, setJoining] = useState(false);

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
            title: "Successfully enrolled!",
            description: "Ready to start your learning journey.",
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
      if (error.message && error.message.includes("already enrolled")) {
        toast({
          title: "You're already enrolled",
          description: "Continue your learning!",
        });

        if (currentLessons && currentLessons.length > 0) {
          navigate(`/courses/${courseId}/lessons/${currentLessons[0].id}`);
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

  // Loading state UI
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50">
        <div className="max-w-6xl mx-auto p-4 sm:p-6">
          <div className="animate-pulse">
            <div className="h-12 bg-slate-200 rounded-xl w-3/4 mb-6"></div>
            <div className="h-6 bg-gray-200 rounded-xl w-1/2 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <div className="h-[400px] bg-slate-100 rounded-xl mb-6"></div>
              </div>
              <div className="h-[600px] bg-gray-100 rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state UI
  if (error || !currentCourse) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50">
        <div className="max-w-6xl mx-auto p-4 sm:p-6">
          <Card className="text-center p-8 border-border/50 shadow-md">
            <CardContent className="pt-6 flex flex-col items-center">
              <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
              <h1 className="text-2xl font-bold mb-2">Course Not Found</h1>
              <p className="text-muted-foreground mb-6">
                The course you're looking for doesn't exist.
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50">
      <div className="max-w-6xl mx-auto p-4 sm:p-6 animate-in fade-in duration-500">
        
        {/* Course Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-300 px-3 py-1">
              Professional Course
            </Badge>
            
            {currentCourse.rating > 0 && (
              <div className="flex items-center text-sm text-muted-foreground">
                <Star className="mr-1 h-4 w-4 fill-yellow-400 text-yellow-400" /> 
                <span>{currentCourse.rating.toFixed(1)} ({currentCourse.enrollmentCount} reviews)</span>
              </div>
            )}
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-slate-800">
            {currentCourse.title}
          </h1>
          
          <p className="text-lg text-slate-600 max-w-3xl mb-6">
            {currentCourse.description}
          </p>

          {/* Instructor Info */}
          <div className="flex items-center gap-4 mb-6">
            <Avatar className="h-12 w-12 border-2 border-slate-200">
              <AvatarFallback className="bg-slate-100">IN</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-slate-800">Expert Instructor</p>
              <p className="text-sm text-slate-600">Industry Professional</p>
            </div>
          </div>

          {/* Course Stats */}
          <div className="flex items-center gap-6 text-sm text-slate-600">
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>{currentCourse.enrollmentCount || 0} students</span>
            </div>
            <div className="flex items-center gap-1">
              <BookOpen className="h-4 w-4" />
              <span>{currentLessons.length} lessons</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>6-8 hours total</span>
            </div>
            <div className="flex items-center gap-1">
              <Globe className="h-4 w-4" />
              <span>English</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Course Image/Video */}
            <Card className="bg-white border-slate-200 shadow-lg overflow-hidden">
              <div className="aspect-video bg-gradient-to-br from-slate-100 to-gray-200 flex items-center justify-center">
                <div className="text-center">
                  <Monitor className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-slate-600">Course Preview</h3>
                  <p className="text-sm text-slate-500">High-quality video content</p>
                </div>
              </div>
            </Card>

            {/* Learning Objectives */}
            <Card className="bg-white border-slate-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-800">
                  <Target className="h-5 w-5" />
                  What You'll Learn
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-slate-800">Core Concepts</h4>
                      <p className="text-sm text-slate-600">Master fundamental principles and best practices</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-slate-800">Practical Skills</h4>
                      <p className="text-sm text-slate-600">Hands-on experience with real-world projects</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-slate-800">Industry Standards</h4>
                      <p className="text-sm text-slate-600">Learn current industry tools and methodologies</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-slate-800">Problem Solving</h4>
                      <p className="text-sm text-slate-600">Develop critical thinking and analytical skills</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Requirements */}
            <Card className="bg-white border-slate-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-800">
                  <Lightbulb className="h-5 w-5" />
                  Requirements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-slate-400 rounded-full mt-2"></div>
                    <p className="text-slate-600">Basic understanding of fundamental concepts</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-slate-400 rounded-full mt-2"></div>
                    <p className="text-slate-600">Computer with internet access</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-slate-400 rounded-full mt-2"></div>
                    <p className="text-slate-600">Willingness to learn and practice</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Course Content */}
            <Card className="bg-white border-slate-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-800">
                  <BookMarked className="h-5 w-5" />
                  Course Content
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {currentLessons.map((lesson, index) => (
                    <div key={lesson.id} className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                      <div className="flex items-center justify-center w-8 h-8 bg-blue-600 rounded-full text-white text-sm font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-slate-800">{lesson.title}</h4>
                        <p className="text-sm text-slate-600">Comprehensive lesson with practical examples</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-slate-400" />
                        <span className="text-sm text-slate-600">20 min</span>
                      </div>
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* Enrollment Card */}
            <Card className="bg-white border-slate-200 shadow-lg sticky top-6">
              <CardContent className="p-6">
                
                {isJoined ? (
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="p-4 bg-green-100 rounded-full mx-auto w-fit mb-3">
                        <CheckCircle2 className="h-8 w-8 text-green-600" />
                      </div>
                      <h3 className="font-semibold text-slate-800 mb-2">Enrolled Successfully</h3>
                      <p className="text-sm text-slate-600">Continue your learning progress</p>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-600">Progress</span>
                        <span className="text-sm font-medium text-blue-600">{Math.round(completionPercentage)}%</span>
                      </div>
                      <Progress value={completionPercentage} className="h-2" />
                    </div>
                    
                    <Button 
                      className="w-full py-6 text-lg bg-blue-600 hover:bg-blue-700 transition-all" 
                      onClick={handleJoinCourse}
                    >
                      <PlayCircle className="mr-2 h-5 w-5" />
                      {completionPercentage > 0 ? 'Continue Learning' : 'Start Course'}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="p-4 bg-blue-100 rounded-full mx-auto w-fit mb-3">
                        <GraduationCap className="h-8 w-8 text-blue-600" />
                      </div>
                      <h3 className="font-semibold text-slate-800 mb-2">Advance Your Skills</h3>
                      <p className="text-sm text-slate-600">Join this comprehensive course</p>
                    </div>
                    
                    <div className="space-y-3 p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Full Course Access</span>
                        <span className="font-semibold text-blue-600">FREE</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Certificate</span>
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Lifetime Access</span>
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Mobile Friendly</span>
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      </div>
                    </div>
                    
                    <Button 
                      className="w-full py-6 text-lg bg-blue-600 hover:bg-blue-700 transition-all font-semibold" 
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
                          <Zap className="mr-2 h-5 w-5" />
                          Enroll Now
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Course Features */}
            <Card className="bg-white border-slate-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-800">
                  <Award className="h-5 w-5" />
                  Course Features
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Laptop className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-slate-800">Online Learning</p>
                    <p className="text-sm text-slate-600">Learn at your own pace</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Download className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-sm font-medium text-slate-800">Downloadable Resources</p>
                    <p className="text-sm text-slate-600">Take materials offline</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Shield className="h-5 w-5 text-purple-600" />
                  <div>
                    <p className="text-sm font-medium text-slate-800">Certificate of Completion</p>
                    <p className="text-sm text-slate-600">Shareable credential</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-orange-600" />
                  <div>
                    <p className="text-sm font-medium text-slate-800">Community Access</p>
                    <p className="text-sm text-slate-600">Connect with peers</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tags */}
            <Card className="bg-white border-slate-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-800">
                  <Bookmark className="h-5 w-5" />
                  Topics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {currentCourse.tags?.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      #{tag}
                    </Badge>
                  )) || (
                    <>
                      <Badge variant="secondary" className="text-xs">#fundamentals</Badge>
                      <Badge variant="secondary" className="text-xs">#practical</Badge>
                      <Badge variant="secondary" className="text-xs">#professional</Badge>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StandardCoursePreview;