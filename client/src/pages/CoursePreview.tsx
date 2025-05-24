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
  );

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
    } catch (error) {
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

  // Find the first uncompleted lesson
  const firstUncompletedLesson = currentLessons.find(lesson => {
    const lessonProgress = progressDetails?.lessonProgress?.find(
      progress => progress.lessonId === lesson.id
    );
    return !lessonProgress?.completed;
  }) || currentLessons[0];

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 animate-in fade-in duration-500">
      {/* Course header with category and badge */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 px-3 py-1">
            {currentCourse.category?.name || "Course"}
          </Badge>
          
          {currentCourse.rating > 0 && (
            <div className="flex items-center text-sm text-muted-foreground">
              <Star className="mr-1 h-4 w-4 fill-yellow-400 text-yellow-400" /> 
              <span>{currentCourse.rating.toFixed(1)}</span>
            </div>
          )}
          
          <div className="flex items-center text-sm text-muted-foreground">
            <User className="mr-1 h-4 w-4" />
            <span>{currentCourse.enrollmentCount} learners</span>
          </div>
        </div>
        
        {/* Course title */}
        <h1 className="text-3xl md:text-4xl font-bold mb-3">{currentCourse.title}</h1>
        
        {/* Author information */}
        <div className="flex items-center mb-6">
          <Avatar className="h-8 w-8 mr-2 border-2 border-background">
            <AvatarImage src={currentCourse.author?.avatar} />
            <AvatarFallback>{currentCourse.author?.displayName?.[0] || 'U'}</AvatarFallback>
          </Avatar>
          <span className="text-sm text-muted-foreground">Created by <span className="font-medium text-foreground">{currentCourse.author?.displayName || 'Unknown'}</span></span>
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
      
      {/* Progress and join button */}
      <Card className="mb-8 border-border/40 shadow-sm overflow-hidden bg-white">
        <CardContent className="p-6">
          {isJoined ? (
            <>
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-medium">Your Progress</h3>
                  <span className="text-sm text-muted-foreground">{Math.round(completionPercentage)}% Complete</span>
                </div>
                <Progress value={completionPercentage} className="h-2" />
              </div>
              
              <Button 
                className="w-full py-6 text-lg bg-primary hover:bg-primary/90 transition-all" 
                onClick={handleJoinCourse}
              >
                <PlayCircle className="mr-2 h-5 w-5" />
                {completionPercentage > 0 ? 'Continue Learning' : 'Start Learning'}
              </Button>
            </>
          ) : (
            <Button 
              className="w-full py-6 text-lg bg-primary hover:bg-primary/90 transition-all" 
              onClick={handleJoinCourse}
              disabled={joining}
            >
              {joining ? (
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
          )}
        </CardContent>
      </Card>
      
      {/* Lesson list */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Course Content</h2>
        <div className="space-y-3">
          {currentLessons.map((lesson, index) => {
            // Check if lesson is completed (if user is joined)
            const lessonProgress = progressDetails?.lessonProgress?.find(
              progress => progress.lessonId === lesson.id
            );
            const isCompleted = lessonProgress?.completed || false;
            
            return (
              <Card 
                key={lesson.id} 
                className={`border-border/40 shadow-sm overflow-hidden transition-all hover:shadow-md ${
                  isCompleted ? 'bg-green-50/50' : 'bg-white'
                }`}
              >
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 mr-3">
                      {isCompleted ? (
                        <CheckCircle2 className="h-6 w-6 text-green-500" />
                      ) : (
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary font-medium text-xs">
                          {index + 1}
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-medium">{lesson.title}</h3>
                      <p className="text-sm text-muted-foreground truncate">
                        {lesson.content ? 
                          (lesson.content.length > 50 ? `${lesson.content.substring(0, 50)}...` : lesson.content) : 
                          "Start this lesson to see content"
                        }
                      </p>
                    </div>
                  </div>
                  
                  <Button 
                    asChild
                    variant={isJoined ? "ghost" : "outline"} 
                    size="sm" 
                    className="ml-2 flex-shrink-0"
                  >
                    <Link href={`/courses/${courseId}/lessons/${lesson.id}`}>
                      {isJoined ? (
                        <ArrowRight className="h-4 w-4" />
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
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
    </div>
  );
        title: "Authentication Required",
        description: "Please log in or register to enroll in this course.",
        variant: "destructive",
      });
      return;
    }
    
    if (!currentCourse) return;
    
    if (user && user.currency < currentCourse.price) {
      toast({
        title: "Insufficient Currency",
        description: `You need ${currentCourse.price} currency to enroll in this course. You currently have ${user.currency}.`,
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

  const toggleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    toast({
      title: isBookmarked ? "Removed from Bookmarks" : "Added to Bookmarks",
      description: isBookmarked 
        ? "Course has been removed from your bookmarks." 
        : "Course has been added to your bookmarks for later.",
    });
  };

  const shareContent = () => {
    if (navigator.share) {
      navigator.share({
        title: currentCourse?.title || 'Check out this course',
        text: currentCourse?.description || 'I found this interesting course',
        url: window.location.href
      })
      .catch(error => {
        toast({
          title: "Sharing Failed",
          description: "There was an error sharing this course.",
          variant: "destructive",
        });
      });
    } else {
      // Fallback to copying to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link Copied",
        description: "Course link has been copied to clipboard.",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse">
          <div className="h-10 bg-primary/10 rounded-xl w-3/4 mb-4"></div>
          <div className="h-6 bg-primary/10 rounded-xl w-1/2 mb-8"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="col-span-1 lg:col-span-2">
              <div className="h-[400px] bg-primary/10 rounded-xl mb-6 overflow-hidden"></div>
              <div className="h-32 bg-primary/10 rounded-xl"></div>
            </div>
            <div>
              <div className="h-[500px] bg-primary/10 rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !currentCourse) {
    return (
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card className="border-border/50 shadow-lg">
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
    <>
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1 z-50">
        <div 
          className="h-full bg-gradient-to-r from-primary/80 to-accent/80" 
          style={{ width: `${scrollProgress}%` }}
        ></div>
      </div>

      {/* Course Header */}
      <div 
        ref={headerRef}
        className="relative w-full bg-gradient-to-br from-primary/5 to-accent/5 backdrop-blur-sm"
      >
        {/* Decorative blurred circles in the background */}
        <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-primary/10 blur-3xl opacity-30 mix-blend-multiply"></div>
        <div className="absolute -bottom-40 -right-40 w-80 h-80 rounded-full bg-accent/10 blur-3xl opacity-30 mix-blend-multiply"></div>
        
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              {/* Category and stats row */}
              <div className="flex flex-wrap gap-3 items-center">
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 backdrop-blur-sm px-3 py-1.5">
                  {currentCourse.category.name}
                </Badge>
                
                <div className="flex items-center text-sm text-muted-foreground">
                  <User className="mr-1 h-4 w-4" />
                  <span>{currentCourse.enrollmentCount} enrolled</span>
                </div>
                
                {currentCourse.rating > 0 && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Star className="mr-1 h-4 w-4 fill-yellow-400 text-yellow-400" /> 
                    <span>{currentCourse.rating.toFixed(1)}</span>
                  </div>
                )}
              </div>
              
              {/* Course title */}
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
                {currentCourse.title}
              </h1>
              
              {/* Course short description */}
              <p className="text-lg text-muted-foreground leading-relaxed">
                {currentCourse.description.length > 150 
                  ? `${currentCourse.description.substring(0, 150)}...` 
                  : currentCourse.description
                }
              </p>
              
              {/* Author information */}
              <div className="flex items-center">
                <Avatar className="h-10 w-10 mr-3 border-2 border-background">
                  <AvatarImage src={currentCourse.author.avatar} />
                  <AvatarFallback>{currentCourse.author.displayName[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium">{currentCourse.author.displayName}</div>
                  <div className="text-sm text-muted-foreground">Course Instructor</div>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3">
                {/* New Enrollment Button Component */}
                {isEnrolled ? (
                  <Button 
                    size="lg" 
                    className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md group" 
                    asChild
                  >
                    <Link href={`/courses/${courseId}/lessons/${currentLessons[0]?.id}`}>
                      <PlayCircle className="mr-2 h-5 w-5 group-hover:animate-pulse" />
                      {enrollmentDetails && enrollmentDetails.progress > 0 
                        ? 'Continue Learning' 
                        : 'Start Learning'}
                    </Link>
                  </Button>
                ) : (
                  <EnrollmentButton 
                    courseId={courseId!} 
                    className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md group size-lg"
                  />
                )}
                
                {/* Edit course button - only visible to the course author */}
                {user && user.id === currentCourse.authorId && (
                  <Button 
                    variant="outline" 
                    size="lg"
                    className="border-primary/20 text-primary hover:bg-primary/5"
                    asChild
                  >
                    <Link href={`/courses/${courseId}/edit`}>
                      Edit Course
                    </Link>
                  </Button>
                )}
                
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className={isBookmarked ? "text-primary" : "text-muted-foreground"}
                  onClick={toggleBookmark}
                >
                  <Heart className={isBookmarked ? "fill-primary" : ""} />
                </Button>
                
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={shareContent}
                >
                  <Share2 />
                </Button>
              </div>
            </div>
            
            {/* Course Thumbnail */}
            {currentCourse.thumbnail && (
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"></div>
                <div className="aspect-video rounded-xl overflow-hidden shadow-xl ring-1 ring-black/5 transform group-hover:scale-[1.02] transition-transform duration-300">
                  <img 
                    src={currentCourse.thumbnail} 
                    alt={currentCourse.title} 
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {/* Play button overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="bg-background/80 backdrop-blur-sm p-4 rounded-full">
                    <PlayCircle className="h-12 w-12 text-primary" />
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Key stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
            <div className="bg-background/50 backdrop-blur-sm rounded-lg p-4 shadow-sm border border-border/50">
              <div className="flex items-center mb-2">
                <Clock className="h-5 w-5 text-primary mr-2" />
                <h3 className="font-medium">Duration</h3>
              </div>
              <p className="text-muted-foreground">{currentCourse.estimatedTime || 'Self-paced'}</p>
            </div>
            
            <div className="bg-background/50 backdrop-blur-sm rounded-lg p-4 shadow-sm border border-border/50">
              <div className="flex items-center mb-2">
                <BookOpen className="h-5 w-5 text-primary mr-2" />
                <h3 className="font-medium">Lessons</h3>
              </div>
              <p className="text-muted-foreground">{currentLessons.length} total lessons</p>
            </div>
            
            <div className="bg-background/50 backdrop-blur-sm rounded-lg p-4 shadow-sm border border-border/50">
              <div className="flex items-center mb-2">
                <BarChart4 className="h-5 w-5 text-primary mr-2" />
                <h3 className="font-medium">Level</h3>
              </div>
              <p className="text-muted-foreground">All Levels</p>
            </div>
            
            <div className="bg-background/50 backdrop-blur-sm rounded-lg p-4 shadow-sm border border-border/50">
              <div className="flex items-center mb-2">
                <Star className="h-5 w-5 text-primary mr-2" />
                <h3 className="font-medium">Price</h3>
              </div>
              <p className="text-muted-foreground">
                {currentCourse.price > 0 ? (
                  <span className="flex items-center">
                    {currentCourse.price} <Star className="h-3 w-3 text-yellow-500 ml-1" />
                  </span>
                ) : (
                  <span>Free</span>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Course Details */}
          <div className="col-span-1 lg:col-span-2">
            {/* Tabs for different sections */}
            <Card className="mb-8 border-border/50 shadow-md">
              <CardHeader className="pb-0">
                <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid grid-cols-3 w-full">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
                    <TabsTrigger value="instructor">Instructor</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="overview" className="pt-6">
                    <div className="prose max-w-none">
                      <h3 className="text-xl font-semibold mb-4">About This Course</h3>
                      <p className="whitespace-pre-line text-muted-foreground leading-relaxed">
                        {currentCourse.description}
                      </p>
                      
                      <h3 className="text-xl font-semibold mt-8 mb-4">What You'll Learn</h3>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {currentLessons.slice(0, 6).map((lesson, index) => (
                          <li key={index} className="flex items-start">
                            <CheckCircle2 className="h-5 w-5 text-primary mr-2 flex-shrink-0 mt-0.5" />
                            <span className="text-muted-foreground">{lesson.title}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="curriculum" className="pt-6">
                    <div className="space-y-4">
                      <h3 className="text-xl font-semibold mb-4">Course Content</h3>
                      <div className="text-sm text-muted-foreground mb-4">
                        {currentLessons.length} lessons • {currentCourse.estimatedTime || 'Self-paced'}
                      </div>
                      
                      {currentLessons.length === 0 ? (
                        <div className="text-center py-6">
                          <p className="text-muted-foreground">No lessons available yet.</p>
                        </div>
                      ) : (
                        <div className="space-y-3 mt-4">
                          {currentLessons.map((lesson, index) => (
                            <div key={lesson.id} className="group">
                              <div className="flex justify-between items-center p-4 bg-background/50 hover:bg-primary/5 rounded-lg transition-colors border border-border/50 shadow-sm">
                                <div className="flex items-center">
                                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mr-3 text-primary">
                                    {index + 1}
                                  </div>
                                  <div>
                                    <div className="font-medium group-hover:text-primary transition-colors">{lesson.title}</div>
                                    <div className="text-sm text-muted-foreground mt-1">Lesson {index + 1}</div>
                                  </div>
                                </div>
                                
                                <div>
                                  {isEnrolled ? (
                                    <Button variant="ghost" size="sm" className="group-hover:text-primary" asChild>
                                      <Link href={`/courses/${courseId}/lessons/${lesson.id}`}>
                                        <PlayCircle className="h-5 w-5 mr-1" /> Watch
                                      </Link>
                                    </Button>
                                  ) : (
                                    <Button variant="ghost" size="sm" className="group-hover:text-primary" asChild>
                                      <Link href={`/courses/${courseId}/lessons/${lesson.id}`}>
                                        <PlayCircle className="h-5 w-5 mr-1" /> Preview
                                      </Link>
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="instructor" className="pt-6">
                    <div className="flex flex-col md:flex-row gap-6 items-start">
                      <Avatar className="h-24 w-24 border-4 border-background shadow-md">
                        <AvatarImage src={currentCourse.author.avatar} />
                        <AvatarFallback className="text-3xl">{currentCourse.author.displayName[0]}</AvatarFallback>
                      </Avatar>
                      
                      <div className="space-y-3">
                        <h3 className="text-xl font-semibold">{currentCourse.author.displayName}</h3>
                        <div className="text-muted-foreground">Course Instructor</div>
                        
                        <div className="flex gap-2">
                          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                            {currentLessons.length} courses
                          </Badge>
                          <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20">
                            {currentCourse.enrollmentCount} students
                          </Badge>
                        </div>
                        
                        <p className="text-muted-foreground leading-relaxed mt-2">
                          Expert instructor with a passion for teaching and helping students master new skills.
                          Join thousands of satisfied learners who have taken courses with {currentCourse.author.displayName}.
                        </p>
                        
                        <div className="flex gap-2 mt-4">
                          <Button variant="outline" size="sm" className="border-primary/20 text-primary hover:bg-primary/5">
                            <MessageCircle className="h-4 w-4 mr-2" /> Contact
                          </Button>
                          <Button variant="outline" size="sm" className="border-primary/20 text-primary hover:bg-primary/5">
                            View Profile
                          </Button>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardHeader>
            </Card>
            
            {/* Student Progress (if enrolled) */}
            {isEnrolled && courseId && (
              <Card className="mb-8 border-border/50 shadow-md overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-primary/5 to-accent/5 pb-3">
                  <CardTitle className="flex items-center">
                    <BarChart4 className="h-5 w-5 mr-2 text-primary" />
                    Your Learning Progress
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {/* Use the EnrollmentProgress component */}
                    <EnrollmentProgress 
                      courseId={courseId} 
                      showCompletionStatus={true}
                      showLessonCount={true}
                    />
                    
                    <div className="flex justify-between mt-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-primary">
                          {enrollmentDetails ? Math.round((enrollmentDetails.progress / 100) * currentLessons.length) : 0}
                        </div>
                        <div className="text-sm text-muted-foreground">Lessons Completed</div>
                      </div>
                      
                      <div className="text-center">
                        <div className="text-3xl font-bold">{currentLessons.length}</div>
                        <div className="text-sm text-muted-foreground">Total Lessons</div>
                      </div>
                      
                      <div className="text-center">
                        <div className="text-3xl font-bold text-accent">
                          {enrollmentDetails ? 
                            currentLessons.length - Math.round((enrollmentDetails.progress / 100) * currentLessons.length) :
                            currentLessons.length
                          }
                        </div>
                        <div className="text-sm text-muted-foreground">Remaining</div>
                      </div>
                    </div>
                    
                    {enrollmentDetails && enrollmentDetails.completed ? (
                      <div className="text-center bg-green-50 p-4 rounded-lg border border-green-100 text-green-700 font-medium mt-4">
                        <CheckCircle2 className="h-6 w-6 mx-auto mb-2" />
                        Course Completed! Well done!
                      </div>
                    ) : (
                      <Button 
                        className="w-full mt-4 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md" 
                        asChild
                      >
                        <Link href={`/courses/${courseId}/lessons/${currentLessons[0]?.id}`}>
                          <PlayCircle className="mr-2 h-5 w-5" />
                          {enrollmentDetails && enrollmentDetails.progress > 0 ? 'Continue Learning' : 'Start Learning'}
                        </Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
            
            {/* Related Courses (placeholder) */}
            <Card className="border-border/50 shadow-md">
              <CardHeader>
                <CardTitle>You Might Also Like</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[1, 2].map((item) => (
                    <div key={item} className="flex gap-3 group cursor-pointer">
                      <div className="w-20 h-20 rounded-md bg-primary/10 flex-shrink-0 overflow-hidden">
                        <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20"></div>
                      </div>
                      <div>
                        <h4 className="font-medium group-hover:text-primary transition-colors line-clamp-1">
                          Related Course Title
                        </h4>
                        <div className="text-sm text-muted-foreground mt-1">15 lessons</div>
                        <div className="flex items-center text-sm text-muted-foreground mt-1">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 mr-1" />
                          <span>4.8</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-6 space-y-6">
              {/* Enrollment Card */}
              <Card className="border-border/50 shadow-md overflow-hidden">
                <div className="bg-gradient-to-r from-primary/10 to-accent/10 h-2"></div>
                <CardHeader>
                  <CardTitle>
                    {currentCourse.price > 0 ? (
                      <div className="flex items-center">
                        <span className="text-3xl font-bold mr-2">{currentCourse.price}</span>
                        <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                      </div>
                    ) : (
                      <span className="text-3xl font-bold text-green-600">Free</span>
                    )}
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="space-y-5">
                  <div className="bg-accent/5 p-4 rounded-lg border border-border/50">
                    <h4 className="font-medium mb-2 flex items-center">
                      <CheckCircle2 className="h-4 w-4 text-accent mr-2" />
                      This course includes:
                    </h4>
                    <ul className="space-y-2">
                      <li className="flex items-center text-sm text-muted-foreground">
                        <BookOpen className="h-4 w-4 mr-2 text-primary/70" />
                        {currentLessons.length} comprehensive lessons
                      </li>
                      <li className="flex items-center text-sm text-muted-foreground">
                        <Clock className="h-4 w-4 mr-2 text-primary/70" />
                        {currentCourse.estimatedTime || 'Self-paced learning'}
                      </li>
                      <li className="flex items-center text-sm text-muted-foreground">
                        <Award className="h-4 w-4 mr-2 text-primary/70" />
                        Certificate of completion
                      </li>
                      <li className="flex items-center text-sm text-muted-foreground">
                        <User className="h-4 w-4 mr-2 text-primary/70" />
                        {currentCourse.enrollmentCount} students enrolled
                      </li>
                    </ul>
                  </div>
                </CardContent>
                
                <CardFooter className="flex flex-col gap-3">
                  {isEnrolled ? (
                    <Button 
                      className="w-full bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md" 
                      asChild
                    >
                      <Link href={`/courses/${courseId}/lessons/${currentLessons[0]?.id}`}>
                        <PlayCircle className="mr-2 h-5 w-5" />
                        {enrollmentDetails && enrollmentDetails.progress > 0 
                          ? 'Continue Learning' 
                          : 'Start Learning'}
                      </Link>
                    </Button>
                  ) : (
                    <Button 
                      className="w-full bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md" 
                      onClick={handleEnroll}
                      disabled={enrolling}
                    >
                      <Award className="mr-2 h-5 w-5" />
                      {enrolling ? 'Enrolling...' : 'Enroll Now'}
                    </Button>
                  )}
                  
                  <div className="text-center text-sm text-muted-foreground">
                    30-day satisfaction guarantee
                  </div>
                </CardFooter>
              </Card>
              
              {/* Gift Card */}
              <Card className="border-border/50 shadow-md">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Share this course</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Know someone who would benefit from this course? Share it with them or gift it.
                  </p>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      className="flex-1 border-primary/20 text-primary hover:bg-primary/5"
                      onClick={shareContent}
                    >
                      <Share2 className="h-4 w-4 mr-2" />
                      Share
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-1 border-accent/20 text-accent hover:bg-accent/5"
                    >
                      <Gift className="h-4 w-4 mr-2" />
                      Gift
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <div className="bg-gradient-to-br from-primary/5 to-accent/5 backdrop-blur-sm mt-12">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">Ready to start learning?</h2>
            <p className="text-muted-foreground mb-6">
              Join thousands of students already enrolled in this course
            </p>
            {isEnrolled ? (
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md"
                asChild
              >
                <Link href={`/courses/${courseId}/lessons/${currentLessons[0]?.id}`}>
                  <PlayCircle className="mr-2 h-5 w-5" />
                  {enrollmentDetails && enrollmentDetails.progress > 0 
                    ? 'Continue Learning' 
                    : 'Start Learning'}
                </Link>
              </Button>
            ) : (
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md"
                onClick={handleEnroll}
                disabled={enrolling}
              >
                <Award className="mr-2 h-5 w-5" />
                {enrolling ? 'Enrolling...' : 'Enroll Now'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default CoursePreview;

// We need this component for the Gift icon
function Gift(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 12 20 22 4 22 4 12"></polyline>
      <rect x="2" y="7" width="20" height="5"></rect>
      <line x1="12" y1="22" x2="12" y2="7"></line>
      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path>
      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path>
    </svg>
  );
}