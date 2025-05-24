import { useEffect, useState } from 'react';
import { useRoute, Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import useCourseStore from '@/store/useCourseStore';
import useUserStore from '@/store/useUserStore';
import { useAuth } from '@/components/AuthProvider';
import { apiRequest } from '@/lib/queryClient';
import { useTheme } from '@/theme/ThemeContext';
import ThemeSwitcher from '@/components/ThemeSwitcher';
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
  Sparkles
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
      
      // Use the API directly instead of the enrollment store
      if (user) {
        await apiRequest('POST', '/api/enrollments', {
          userId: user.id,
          courseId
        });
        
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

  // Loading state UI
  if (isLoading) {
    return (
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
    );
  }

  // Error state UI
  if (error || !currentCourse) {
    return (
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
    );
  }

  const { currentTheme } = useTheme();
  
  // Apply theme-specific styles
  const themeStyles = {
    page: {
      background: currentTheme.id === 'galaxy' 
        ? `linear-gradient(to bottom, ${currentTheme.colors.primary.background}, ${currentTheme.colors.secondary.background})` 
        : currentTheme.colors.primary.background,
      color: currentTheme.colors.primary.foreground
    },
    card: {
      background: currentTheme.colors.secondary.background,
      border: `1px solid ${currentTheme.colors.secondary.border}`,
      color: currentTheme.colors.secondary.foreground,
      boxShadow: currentTheme.id === 'galaxy' ? `0 0 15px ${currentTheme.colors.primary.glow || 'transparent'}` : undefined
    },
    accent: {
      background: currentTheme.colors.accent.background,
      color: currentTheme.colors.accent.foreground,
      border: `1px solid ${currentTheme.colors.accent.border}`
    },
    animation: currentTheme.animation === 'float' 
      ? 'animate-float' 
      : currentTheme.animation === 'pulse' 
        ? 'animate-pulse' 
        : ''
  };

  return (
    <div 
      className="max-w-4xl mx-auto p-4 sm:p-6 animate-in fade-in duration-500"
      style={themeStyles.page}
    >
      {/* Course header with category and badge */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <Badge 
              variant="outline" 
              className="px-3 py-1"
              style={{
                background: themeStyles.accent.background,
                color: themeStyles.accent.color,
                borderColor: themeStyles.accent.border
              }}
            >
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
          
          {/* Theme switcher */}
          <ThemeSwitcher />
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
      <div 
        className={`mb-8 overflow-hidden rounded-xl shadow-sm ${themeStyles.animation}`}
        style={themeStyles.card}
      >
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-3">About This Course</h2>
          <p style={{ color: `${themeStyles.card.color}99` }}>{currentCourse.description}</p>
          
          {/* Course stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
            <div className="flex items-center">
              <div className={`rounded-full p-2 mr-2 ${currentTheme.id === 'pixel' ? 'border-2 border-dashed' : ''}`} 
                style={{ background: themeStyles.accent.background + '40' }}>
                <BookOpen className="h-5 w-5" style={{ color: themeStyles.accent.color }} />
              </div>
              <div>
                <div className="text-sm font-medium">{currentLessons.length} Lessons</div>
                <div className="text-xs" style={{ color: `${themeStyles.card.color}80` }}>Complete curriculum</div>
              </div>
            </div>
            
            <div className="flex items-center">
              <div className={`rounded-full p-2 mr-2 ${currentTheme.id === 'pixel' ? 'border-2 border-dashed' : ''}`} 
                style={{ background: themeStyles.accent.background + '40' }}>
                <Trophy className="h-5 w-5" style={{ color: themeStyles.accent.color }} />
              </div>
              <div>
                <div className="text-sm font-medium">All Levels</div>
                <div className="text-xs" style={{ color: `${themeStyles.card.color}80` }}>Beginner friendly</div>
              </div>
            </div>
            
            <div className="flex items-center">
              <div className={`rounded-full p-2 mr-2 ${currentTheme.id === 'pixel' ? 'border-2 border-dashed' : ''}`} 
                style={{ background: themeStyles.accent.background + '40' }}>
                <Star className="h-5 w-5" style={{ color: themeStyles.accent.color }} />
              </div>
              <div>
                <div className="text-sm font-medium">
                  {currentCourse.price > 0 ? `${currentCourse.price} Points` : 'Free'}
                </div>
                <div className="text-xs" style={{ color: `${themeStyles.card.color}80` }}>Full access</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Progress and join button */}
      <div
        className={`mb-8 rounded-xl shadow-sm overflow-hidden ${themeStyles.animation}`}
        style={themeStyles.card}
      >
        <div className="p-6">
          {isJoined ? (
            <>
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-medium">Your Progress</h3>
                  <span className="text-sm" style={{ color: `${themeStyles.card.color}80` }}>
                    {Math.round(completionPercentage)}% Complete
                  </span>
                </div>
                <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden" 
                  style={{ background: `${themeStyles.accent.background}40` }}>
                  <div 
                    className="h-full rounded-full" 
                    style={{ 
                      width: `${completionPercentage}%`,
                      background: themeStyles.accent.color,
                      boxShadow: currentTheme.id === 'galaxy' ? `0 0 10px ${themeStyles.accent.color}` : 'none'
                    }}
                  ></div>
                </div>
              </div>
              
              <Button 
                className="w-full py-6 text-lg transition-all" 
                onClick={handleJoinCourse}
                style={{ 
                  background: themeStyles.accent.background,
                  color: themeStyles.accent.color,
                  border: currentTheme.id === 'pixel' ? `2px solid ${themeStyles.accent.border}` : 'none',
                  boxShadow: currentTheme.id === 'galaxy' ? `0 0 15px ${themeStyles.accent.color}50` : 'none'
                }}
              >
                <PlayCircle className="mr-2 h-5 w-5" />
                {completionPercentage > 0 ? 'Continue Learning' : 'Start Learning'}
              </Button>
            </>
          ) : (
            <Button 
              className="w-full py-6 text-lg transition-all" 
              onClick={handleJoinCourse}
              disabled={joining}
              style={{ 
                background: themeStyles.accent.background,
                color: themeStyles.accent.color,
                border: currentTheme.id === 'pixel' ? `2px solid ${themeStyles.accent.border}` : 'none',
                boxShadow: currentTheme.id === 'galaxy' ? `0 0 15px ${themeStyles.accent.color}50` : 'none',
                opacity: joining ? 0.7 : 1
              }}
            >
              {joining ? (
                <>
                  <div className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-r-transparent"
                    style={{ borderColor: `${themeStyles.accent.color} transparent ${themeStyles.accent.color} ${themeStyles.accent.color}` }}>
                  </div>
                  Joining...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" />
                  Join Course
                </>
              )}
            </Button>
          )}
        </div>
      </div>
      
      {/* Lesson list */}
      <div className="mb-20 md:mb-8">
        <h2 className="text-xl font-semibold mb-4">Course Content</h2>
        <div className={`space-y-3 ${currentTheme.layout === 'spiral' ? 'transform rotate-1' : ''}`}>
          {currentLessons.map((lesson, index) => {
            // Get lesson progress from user data if available
            const isCompleted = progressDetails?.lessonProgress?.some(
              lp => lp.lessonId === lesson.id && lp.completed
            ) || false;
            
            const isLocked = !isJoined && index > 0;
            
            // Calculate different styling for alternate lessons if using a spiral layout
            const altStyle = currentTheme.layout === 'spiral' ? 
              index % 2 === 0 ? 'transform -rotate-1' : 'transform rotate-2' : '';
            
            return (
              <div
                key={lesson.id}
                className={`overflow-hidden rounded-xl shadow-sm ${altStyle} ${
                  isCompleted ? 'border-l-4' : ''
                } ${isLocked ? 'opacity-70' : ''} ${themeStyles.animation} transition-all hover:shadow-md`}
                style={{
                  ...themeStyles.card,
                  borderLeftColor: isCompleted ? themeStyles.accent.color : undefined,
                  opacity: isLocked ? currentTheme.stateOpacity.locked : 1
                }}
              >
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 mr-3">
                      {isCompleted ? (
                        <CheckCircle2 className="h-6 w-6" style={{ color: themeStyles.accent.color }} />
                      ) : (
                        <div 
                          className={`flex items-center justify-center rounded-full font-medium text-xs
                            ${currentTheme.circleSize === 'small' ? 'h-5 w-5' : 
                              currentTheme.circleSize === 'large' ? 'h-7 w-7' : 'h-6 w-6'}
                            ${currentTheme.borderThickness === 'thick' ? 'border-2' : 
                              currentTheme.borderThickness === 'thin' ? 'border' : 'border-0'}
                          `}
                          style={{ 
                            background: themeStyles.accent.background + '40',
                            borderColor: themeStyles.accent.border,
                            color: themeStyles.accent.color
                          }}
                        >
                          {index + 1}
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-medium">{lesson.title}</h3>
                      <p className="text-sm" style={{ color: `${themeStyles.card.color}80` }}>
                        {lesson.estimatedTime ? lesson.estimatedTime : 'Start this lesson to see content'}
                      </p>
                    </div>
                  </div>
                  
                  {!isLocked ? (
                    <Link to={`/lessons/${lesson.id}`}>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="ml-2 flex-shrink-0 gap-1"
                        style={{ 
                          color: themeStyles.accent.color,
                          borderColor: currentTheme.iconStyle === 'outlined' ? themeStyles.accent.border : 'transparent',
                          borderWidth: currentTheme.iconStyle === 'outlined' ? '1px' : '0',
                          borderStyle: 'solid'
                        }}
                      >
                        {isCompleted ? (
                          <>
                            <span className="text-xs">Next</span>
                            <ArrowRight className="h-4 w-4" />
                          </>
                        ) : (
                          <>
                            <span className="text-xs">Start</span>
                            <PlayCircle className="h-4 w-4" />
                          </>
                        )}
                      </Button>
                    </Link>
                  ) : (
                    <div className="flex items-center gap-1 mr-2">
                      <Lock className="h-4 w-4" style={{ color: `${themeStyles.card.color}80` }} />
                      <span className="text-xs" style={{ color: `${themeStyles.card.color}80` }}>
                        Locked
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Start button - bottom fixed on mobile */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 z-10"
        style={{ 
          background: themeStyles.page.background,
          borderTop: `1px solid ${themeStyles.card.border}`
        }}>
        <Button 
          className="w-full py-6 text-lg transition-all" 
          onClick={handleJoinCourse}
          disabled={joining}
          style={{ 
            background: themeStyles.accent.background,
            color: themeStyles.accent.color,
            border: currentTheme.id === 'pixel' ? `2px solid ${themeStyles.accent.border}` : 'none',
            boxShadow: currentTheme.id === 'galaxy' ? `0 0 15px ${themeStyles.accent.color}50` : 'none',
            opacity: joining ? 0.7 : 1
          }}
        >
          {isJoined ? (
            <>
              <PlayCircle className="mr-2 h-5 w-5" />
              {completionPercentage > 0 ? 'Continue Learning' : 'Start Learning'}
            </>
          ) : joining ? (
            <>
              <div 
                className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-r-transparent"
                style={{ borderColor: `${themeStyles.accent.color} transparent ${themeStyles.accent.color} ${themeStyles.accent.color}` }}
              ></div>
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
    </div>
  );
}

export default CoursePreview;