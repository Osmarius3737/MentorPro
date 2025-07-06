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
  Flag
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
            title: "Welcome to your language journey!",
            description: "Your immersive learning experience begins now.",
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
          description: "Continue your language learning journey!",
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-6xl mx-auto p-4 sm:p-6 animate-in fade-in duration-500">
        
        {/* Language Learning Header */}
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Course Overview */}
            <Card className="bg-white/80 backdrop-blur-sm border-emerald-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-emerald-800">
                  <Globe className="h-5 w-5" />
                  What You'll Learn
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-emerald-100 rounded-lg">
                      <MessageCircle className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">Conversational Fluency</h4>
                      <p className="text-sm text-gray-600">Master everyday conversations with native-like confidence</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-teal-100 rounded-lg">
                      <Volume2 className="h-5 w-5 text-teal-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">Listening Skills</h4>
                      <p className="text-sm text-gray-600">Understand native speakers in real-world contexts</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-cyan-100 rounded-lg">
                      <PenTool className="h-5 w-5 text-cyan-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">Reading & Writing</h4>
                      <p className="text-sm text-gray-600">Develop literacy skills through comprehensible input</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Brain className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">Cultural Understanding</h4>
                      <p className="text-sm text-gray-600">Learn language through authentic cultural contexts</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Course Features */}
            <Card className="bg-white/80 backdrop-blur-sm border-teal-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-teal-800">
                  <Sparkles className="h-5 w-5" />
                  Learning Features
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-lg">
                    <div className="p-3 bg-emerald-500 rounded-full mx-auto w-fit mb-3">
                      <Headphones className="h-6 w-6 text-white" />
                    </div>
                    <h4 className="font-semibold text-gray-800 mb-2">Audio Immersion</h4>
                    <p className="text-sm text-gray-600">Native speaker recordings and pronunciation practice</p>
                  </div>
                  
                  <div className="text-center p-4 bg-gradient-to-br from-teal-50 to-cyan-50 rounded-lg">
                    <div className="p-3 bg-teal-500 rounded-full mx-auto w-fit mb-3">
                      <FileText className="h-6 w-6 text-white" />
                    </div>
                    <h4 className="font-semibold text-gray-800 mb-2">Interactive Content</h4>
                    <p className="text-sm text-gray-600">Comic strips, stories, and engaging visual content</p>
                  </div>
                  
                  <div className="text-center p-4 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg">
                    <div className="p-3 bg-cyan-500 rounded-full mx-auto w-fit mb-3">
                      <Trophy className="h-6 w-6 text-white" />
                    </div>
                    <h4 className="font-semibold text-gray-800 mb-2">Progress Tracking</h4>
                    <p className="text-sm text-gray-600">Monitor your fluency development over time</p>
                  </div>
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

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* Enrollment Card */}
            <Card className="bg-white/90 backdrop-blur-sm border-emerald-200 shadow-lg sticky top-6">
              <CardContent className="p-6">
                
                {isJoined ? (
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="p-4 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full mx-auto w-fit mb-3">
                        <CheckCircle2 className="h-8 w-8 text-white" />
                      </div>
                      <h3 className="font-semibold text-gray-800 mb-2">You're Enrolled!</h3>
                      <p className="text-sm text-gray-600">Continue your language journey</p>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Progress</span>
                        <span className="text-sm font-medium text-emerald-600">{Math.round(completionPercentage)}%</span>
                      </div>
                      <Progress value={completionPercentage} className="h-2" />
                    </div>
                    
                    <Button 
                      className="w-full py-6 text-lg bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 transition-all" 
                      onClick={handleJoinCourse}
                    >
                      <PlayCircle className="mr-2 h-5 w-5" />
                      {completionPercentage > 0 ? 'Continue Learning' : 'Start Learning'}
                    </Button>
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

            {/* Course Info */}
            <Card className="bg-white/80 backdrop-blur-sm border-teal-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-teal-800">
                  <Target className="h-5 w-5" />
                  Course Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Award className="h-5 w-5 text-emerald-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-800">Skill Level</p>
                    <p className="text-sm text-gray-600">Beginner to Advanced</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-teal-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-800">Duration</p>
                    <p className="text-sm text-gray-600">Self-paced learning</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Flag className="h-5 w-5 text-cyan-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-800">Language</p>
                    <p className="text-sm text-gray-600">English instruction</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-800">Method</p>
                    <p className="text-sm text-gray-600">Comprehensible Input</p>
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