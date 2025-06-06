import { useState, useEffect } from 'react';
import { useRoute, Link, useLocation } from 'wouter';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import LessonContent from '@/components/LessonContent';
import { ChatWidget } from '@/components/ChatWidget';
import useCourseStore from '@/store/useCourseStore';
import useUserStore from '@/store/useUserStore';
import { useAuth } from '@/components/AuthProvider';
import { 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle, 
  Circle, 
  Clock, 
  Bookmark,
  BookOpen,
  User,
  Heart,
  MessageCircle,
  Share2,
  AlertCircle,
  Loader2, 
  MoreHorizontal,
  LayoutList,
  RotateCcw,
  ThumbsUp,
  Award,
  Zap,
  ArrowLeft,
  Play,
  PenTool
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const LessonView = () => {
  const [match, params] = useRoute('/courses/:courseId/lessons/:lessonId');
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, user } = useAuth();
  const [activeTab, setActiveTab] = useState('lesson');
  const [showFullScreen, setShowFullScreen] = useState(false);

  const courseId = match ? parseInt(params.courseId) : null;
  const lessonId = match ? parseInt(params.lessonId) : null;

  const [updatingProgress, setUpdatingProgress] = useState(false);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  // Chat functionality
  const sendChatMessage = async (message: string) => {
    const messagesContainer = document.getElementById('chat-messages');
    if (!messagesContainer) return;

    // Add user message
    const userMessageDiv = document.createElement('div');
    userMessageDiv.className = 'flex justify-end';
    userMessageDiv.innerHTML = `
      <div class="bg-blue-600 text-white rounded-lg px-3 py-2 max-w-[80%]">
        <div class="flex items-start space-x-2">
          <div>
            <p class="text-sm">${message}</p>
            <p class="text-xs text-blue-200 mt-1">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
          </div>
          <span class="text-lg">👤</span>
        </div>
      </div>
    `;
    messagesContainer.appendChild(userMessageDiv);

    // Add loading indicator
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'flex justify-start';
    loadingDiv.id = 'loading-message';
    loadingDiv.innerHTML = `
      <div class="bg-gray-100 rounded-lg px-3 py-2 max-w-[80%]">
        <div class="flex items-start space-x-2">
          <span class="text-lg">🧠</span>
          <div class="flex space-x-1">
            <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
            <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
            <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
          </div>
        </div>
      </div>
    `;
    messagesContainer.appendChild(loadingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    try {
      const response = await fetch('/api/chat/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          context: {
            courseId: Number(courseId),
            lessonId: Number(lessonId)
          }
        }),
      });

      const data = await response.json();
      
      // Remove loading indicator
      const loading = document.getElementById('loading-message');
      if (loading) loading.remove();

      // Add AI response
      const aiMessageDiv = document.createElement('div');
      aiMessageDiv.className = 'flex justify-start';
      aiMessageDiv.innerHTML = `
        <div class="bg-gray-100 rounded-lg px-3 py-2 max-w-[80%]">
          <div class="flex items-start space-x-2">
            <span class="text-lg">🧠</span>
            <div>
              <p class="text-sm">${data.response || 'Sorry, I encountered an error. Please try again.'}</p>
              <p class="text-xs text-gray-500 mt-1">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
            </div>
          </div>
        </div>
      `;
      messagesContainer.appendChild(aiMessageDiv);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    } catch (error) {
      console.error('Chat error:', error);
      
      // Remove loading indicator
      const loading = document.getElementById('loading-message');
      if (loading) loading.remove();

      // Add error message
      const errorDiv = document.createElement('div');
      errorDiv.className = 'flex justify-start';
      errorDiv.innerHTML = `
        <div class="bg-red-100 border border-red-300 rounded-lg px-3 py-2 max-w-[80%]">
          <div class="flex items-start space-x-2">
            <span class="text-lg">❌</span>
            <div>
              <p class="text-sm text-red-700">Sorry, I'm having trouble connecting right now. Please try again.</p>
              <p class="text-xs text-red-500 mt-1">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
            </div>
          </div>
        </div>
      `;
      messagesContainer.appendChild(errorDiv);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
  };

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
    if (courseId) {
      fetchCourseWithDetails(courseId);
      fetchLessonsForCourse(courseId);

      if (isAuthenticated && user) {
        fetchEnrolledCourses();
      }
    }
  }, [courseId, isAuthenticated, user, fetchCourseWithDetails, fetchLessonsForCourse, fetchEnrolledCourses]);

  // Check if user is enrolled
  const enrollment = user && courseId ? 
    enrolledCourses.find(enrollment => enrollment.courseId === courseId) : null;
  const isEnrolled = !!enrollment;

  // Get lesson positioning
  const currentLessonIndex = currentLessons.findIndex(lesson => lesson.id === lessonId);
  const prevLesson = currentLessonIndex > 0 ? currentLessons[currentLessonIndex - 1] : null;
  const nextLesson = currentLessonIndex < currentLessons.length - 1 ? currentLessons[currentLessonIndex + 1] : null;

  // Handle lesson completion
  const handleLessonComplete = async () => {
    if (!enrollment || !courseId) return;

    setUpdatingProgress(true);

    try {
      const lessonsCompleted = currentLessonIndex + 1;
      const totalLessons = currentLessons.length;
      const newProgress = Math.round((lessonsCompleted / totalLessons) * 100);

      await updateEnrollmentProgress(enrollment.id, newProgress);

      if (newProgress === 100) {
        await completeEnrollment(enrollment.id);
        toast({
          title: "Course Completed! 🎓",
          description: "Congratulations! You've completed this course and earned 100 currency.",
        });
      }

      if (nextLesson) {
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
      <div className="flex flex-col justify-center items-center min-h-[60vh]">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full bg-indigo-100 animate-ping opacity-40"></div>
          <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-indigo-50">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
          </div>
        </div>
        <p className="mt-4 text-slate-500 font-medium">Loading lesson...</p>
      </div>
    );
  }

  const currentLesson = currentLessons[currentLessonIndex];

  if (!currentLesson) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <Card className="p-10 flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mb-6">
            <AlertCircle className="h-10 w-10 text-red-400" />
          </div>
          <h1 className="text-2xl font-bold mb-3">Lesson Not Found</h1>
          <p className="text-slate-500 max-w-md mb-8">
            The lesson you're looking for doesn't exist or has been removed.
          </p>
          <Button asChild size="lg" className="px-8">
            <Link href={`/courses/${courseId}`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Course
            </Link>
          </Button>
        </Card>
      </div>
    );
  }

  // Calculate estimated reading time (checking for the nested content structure)
  const estimatedReadingTime = Math.max(5, Math.ceil(
    ((currentLesson.content?.blocks?.[0]?.content?.text?.length || 0) / 1000)
  ));

  return (
    <div className={`animate-in fade-in duration-500 ${showFullScreen ? 'bg-slate-100' : ''}`}>
      {/* Modern floating header bar with blur effect - Only shown in normal mode */}
      {!showFullScreen && (
        <div className="sticky top-0 z-10 backdrop-blur-md bg-white/80 border-b border-slate-200/70 transition-all duration-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  asChild 
                  className="rounded-full h-8 w-8 p-0"
                >
                  <Link href={`/courses/${courseId}`}>
                    <ArrowLeft className="h-4 w-4" />
                  </Link>
                </Button>

                <div className="hidden md:block">
                  <p className="text-sm font-medium truncate max-w-[200px]">{currentCourse.title}</p>
                  <div className="flex items-center text-xs text-slate-500">
                    <span>Lesson {currentLessonIndex + 1}/{currentLessons.length}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isEnrolled && (
                  <div className="hidden sm:flex items-center gap-2 bg-slate-50 rounded-full px-3 py-1.5 border border-slate-200">
                    <div className="flex-1 min-w-[120px] max-w-[150px]">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs text-slate-700 font-medium">Progress</span>
                        <span className="text-xs text-slate-500">{enrollment.progress}%</span>
                      </div>
                      <Progress value={enrollment.progress} className="h-1.5" />
                    </div>
                  </div>
                )}

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className={`rounded-full h-8 w-8 p-0 ${liked ? 'text-red-500 bg-red-50' : ''}`}
                        onClick={() => setLiked(!liked)}
                      >
                        <Heart className={`h-4 w-4 ${liked ? 'fill-red-500' : ''}`} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{liked ? 'Unlike' : 'Like'} this lesson</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className={`rounded-full h-8 w-8 p-0 ${bookmarked ? 'text-indigo-500 bg-indigo-50' : ''}`}
                        onClick={() => setBookmarked(!bookmarked)}
                      >
                        <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-indigo-500' : ''}`} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{bookmarked ? 'Remove bookmark' : 'Bookmark'} this lesson</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="rounded-full h-8 w-8 p-0"
                        onClick={() => setShowFullScreen(!showFullScreen)}
                      >
                        {showFullScreen ? (
                          <RotateCcw className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{showFullScreen ? 'Exit' : 'Enter'} focus mode</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Mode */}
      {showFullScreen ? (
        <div className="max-w-3xl mx-auto px-6 py-12">
          <div className="flex items-center justify-between mb-6">
            <Button 
              variant="outline" 
              size="sm" 
              className="rounded-full"
              onClick={() => setShowFullScreen(false)}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Exit Focus Mode
            </Button>

            <div className="flex items-center gap-2">
              {prevLesson && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  asChild
                  className="h-8 px-2"
                >
                  <Link href={`/courses/${courseId}/lessons/${prevLesson.id}`}>
                    <ChevronLeft className="h-4 w-4" />
                    <span className="sr-only">Previous</span>
                  </Link>
                </Button>
              )}

              <div className="text-sm font-medium">
                {currentLessonIndex + 1} / {currentLessons.length}
              </div>

              {nextLesson && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  asChild
                  className="h-8 px-2"
                >
                  <Link href={`/courses/${courseId}/lessons/${nextLesson.id}`}>
                    <ChevronRight className="h-4 w-4" />
                    <span className="sr-only">Next</span>
                  </Link>
                </Button>
              )}
            </div>
          </div>

          <div className="mb-10">
            <h1 className="text-3xl font-bold mb-3">{currentLesson.title}</h1>
            <div className="flex items-center text-slate-500 text-sm gap-4">
              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                <span>{estimatedReadingTime} min read</span>
              </div>
              {isEnrolled && (
                <div className="flex items-center">
                  <BookOpen className="h-4 w-4 mr-1" />
                  <span>Lesson {currentLessonIndex + 1} of {currentLessons.length}</span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
            <LessonContent lessonId={currentLesson.id} onComplete={handleLessonComplete} />
          </div>

          {/* Navigation for full-screen mode */}
          <div className="flex justify-between mt-10">
            {prevLesson ? (
              <Button 
                variant="outline" 
                asChild
                className="group"
              >
                <Link href={`/courses/${courseId}/lessons/${prevLesson.id}`} className="flex items-center">
                  <ChevronLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform duration-300" />
                  <div>
                    <div className="text-xs text-slate-500">Previous</div>
                    <div className="text-sm font-medium truncate max-w-[150px]">{prevLesson.title}</div>
                  </div>
                </Link>
              </Button>
            ) : (
              <div></div>
            )}

            {nextLesson ? (
              <Button 
                asChild
                className="group"
              >
                <Link href={`/courses/${courseId}/lessons/${nextLesson.id}`} className="flex items-center">
                  <div className="text-right">
                    <div className="text-xs text-white/80">Next</div>
                    <div className="text-sm font-medium truncate max-w-[150px]">{nextLesson.title}</div>
                  </div>
                  <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                </Link>
              </Button>
            ) : (
              <Button 
                onClick={async () => {
                  if (!isEnrolled) {
                    setLocation(`/courses/${courseId}`);
                    return;
                  }

                  if (enrollment?.completed) {
                    setLocation(`/courses/${courseId}`);
                  } else if (enrollment) {
                    await completeEnrollment(enrollment.id);
                    toast({
                      title: "Course Completed! 🎓",
                      description: "Congratulations! You've completed this course and earned 100 currency.",
                    });
                    setLocation(`/courses/${courseId}`);
                  }
                }}
                disabled={updatingProgress}
              >
                {updatingProgress ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <div className="text-right">
                      <div className="text-xs text-white/80">Complete</div>
                      <div className="text-sm font-medium">Finish Course</div>
                    </div>
                    <CheckCircle className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      ) : (
        // Normal mode with sidebar
        <>
          {/* Hero section with rich details */}
          <div className="bg-gradient-to-r from-slate-50 to-indigo-50/30 border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="flex flex-col md:flex-row gap-6 items-start">
                {/* Lesson image placeholder */}
                <div className="w-full md:w-64 lg:w-72 aspect-video bg-gradient-to-tr from-indigo-400/80 to-indigo-600/80 rounded-2xl flex items-center justify-center overflow-hidden flex-shrink-0 shadow-md relative group">
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors duration-300"></div>
                  <div className="relative z-10 flex flex-col items-center justify-center text-white p-4">
                    <PenTool className="h-10 w-10 mb-2 text-white/90" />
                    <h3 className="font-semibold text-center">{currentCourse.title}</h3>
                    <div className="text-xs text-white/80 mt-1">Module {currentLessonIndex + 1}</div>
                  </div>
                </div>

                {/* Lesson details */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-indigo-100 hover:bg-indigo-200 text-indigo-800 border-none">
                      {currentCourse.categoryId ? `Category ${currentCourse.categoryId}` : 'Learning'}
                    </Badge>

                    <Badge className="bg-slate-100 hover:bg-slate-200 text-slate-800 border-none">
                      {estimatedReadingTime} min read
                    </Badge>

                    {isEnrolled && enrollment.progress >= 50 && (
                      <Badge className="bg-green-100 hover:bg-green-200 text-green-800 border-none">
                        In Progress
                      </Badge>
                    )}
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-bold mb-2">{currentLesson.title}</h1>

                  <p className="text-slate-600 mb-4 line-clamp-2">
                    {currentLesson.content?.blocks?.[0]?.content?.text?.substring(0, 150) || 'Learn essential concepts and apply them in practice through interactive lessons and quizzes.'}...
                  </p>

                  <div className="flex items-center gap-4 text-sm text-slate-500">
                    <div className="flex items-center">
                      <Avatar className="h-6 w-6 mr-2">
                        <AvatarImage src="https://github.com/shadcn.png" />
                        <AvatarFallback>{user?.firstName?.charAt(0) || 'U'}</AvatarFallback>
                      </Avatar>
                      <span>Created by {user?.firstName || 'Instructor'}</span>
                    </div>

                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      <span>Updated {formatDistanceToNow(new Date(currentCourse.updatedAt || new Date()), { addSuffix: true })}</span>
                    </div>
                  </div>

                  {isEnrolled && (
                    <div className="mt-5 bg-white rounded-xl border border-slate-200 p-3 max-w-md shadow-sm">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <div className="bg-indigo-100 rounded-full p-1">
                            <Zap className="h-4 w-4 text-indigo-600" />
                          </div>
                          <span className="text-sm font-medium text-slate-800">Course Progress</span>
                        </div>
                        <span className="text-sm text-slate-600 font-medium">{enrollment.progress}%</span>
                      </div>
                      <Progress value={enrollment.progress} className="h-2" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
              <TabsList className="bg-slate-100/50 p-1 border border-slate-200 rounded-lg">
                <TabsTrigger value="lesson" className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-md">
                  <BookOpen className="h-4 w-4 mr-2" />
                  Lesson Content
                </TabsTrigger>
                <TabsTrigger value="structure" className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-md">
                  <LayoutList className="h-4 w-4 mr-2" />
                  Course Structure
                </TabsTrigger>
              </TabsList>

              <TabsContent value="lesson" className="mt-6">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                  {/* Sidebar for related info - Only in lesson tab */}
                  <div className="lg:col-span-1 order-2 lg:order-1">
                    {/* Author card */}
                    <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6 shadow-sm">
                      <div className="flex items-center gap-3 mb-4">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src="https://github.com/shadcn.png" />
                          <AvatarFallback>{user?.firstName?.charAt(0) || 'U'}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{user?.firstName || 'Instructor'}</p>
                          <p className="text-xs text-slate-500">Educational Expert</p>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-4">
                        Passionate about teaching and helping students master complex concepts through simple explanations.
                      </p>
                      <Button variant="outline" size="sm" className="w-full" asChild>
                        <Link href="/profile">
                          <User className="h-3.5 w-3.5 mr-2" />
                          View Profile
                        </Link>
                      </Button>
                    </div>

                    {/* Course resources */}
                    <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6 shadow-sm">
                      <h3 className="font-medium mb-3 flex items-center">
                        <Award className="h-4 w-4 mr-2 text-indigo-500" />
                        Course Resources
                      </h3>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-center gap-2 text-slate-700 hover:text-indigo-600 transition-colors">
                          <div className="h-8 w-8 bg-slate-100 rounded-md flex items-center justify-center">
                            <BookOpen className="h-4 w-4 text-slate-600" />
                          </div>
                          <span>Course Notes</span>
                        </li>
                        <li className="flex items-center gap-2 text-slate-700 hover:text-indigo-600 transition-colors">
                          <div className="h-8 w-8 bg-slate-100 rounded-md flex items-center justify-center">
                            <Play className="h-4 w-4 text-slate-600" />
                          </div>
                          <span>Video Tutorials</span>
                        </li>
                        <li className="flex items-center gap-2 text-slate-700 hover:text-indigo-600 transition-colors">
                          <div className="h-8 w-8 bg-slate-100 rounded-md flex items-center justify-center">
                            <PenTool className="h-4 w-4 text-slate-600" />
                          </div>
                          <span>Practice Exercises</span>
                        </li>
                      </ul>
                    </div>

                    {/* Action buttons */}
                    <div className="space-y-2">
                      <Button variant="outline" size="sm" className="w-full justify-start">
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Discussion Forum
                      </Button>
                      <Button variant="outline" size="sm" className="w-full justify-start">
                        <Share2 className="h-4 w-4 mr-2" />
                        Share Lesson
                      </Button>
                      <Button variant="outline" size="sm" className="w-full justify-start">
                        <ThumbsUp className="h-4 w-4 mr-2" />
                        Give Feedback
                      </Button>
                    </div>
                  </div>

                  {/* Main lesson content */}
                  <div className="lg:col-span-3 order-1 lg:order-2">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
                      <div className="px-6 py-8">
                        <LessonContent lessonId={currentLesson.id} onComplete={handleLessonComplete} />
                      </div>
                    </div>

                    {/* Enhanced lesson navigation buttons */}
                    <div className="flex justify-between mt-10">
                      {prevLesson ? (
                        <Button 
                          variant="outline" 
                          asChild
                          className="group transition-all duration-300 hover:border-indigo-200"
                        >
                          <Link href={`/courses/${courseId}/lessons/${prevLesson.id}`} className="flex items-center">
                            <ChevronLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform duration-300" />
                            <div>
                              <div className="text-xs text-slate-500">Previous</div>
                              <div className="text-sm font-medium truncate max-w-[150px]">{prevLesson.title}</div>
                            </div>
                          </Link>
                        </Button>
                      ) : (
                        <div></div>
                      )}

                      {nextLesson ? (
                        <Button 
                          asChild
                          className="group transition-all duration-300 bg-indigo-500 hover:bg-indigo-600"
                        >
                          <Link href={`/courses/${courseId}/lessons/${nextLesson.id}`} className="flex items-center">
                            <div className="text-right">
                              <div className="text-xs text-white/80">Next Lesson</div>
                              <div className="text-sm font-medium truncate max-w-[150px]">{nextLesson.title}</div>
                            </div>
                            <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                          </Link>
                        </Button>
                      ) : (
                        <Button 
                          onClick={async () => {
                            if (!isEnrolled) {
                              setLocation(`/courses/${courseId}`);
                              return;
                            }

                            if (enrollment?.completed) {
                              setLocation(`/courses/${courseId}`);
                            } else if (enrollment) {
                              await completeEnrollment(enrollment.id);
                              toast({
                                title: "Course Completed! 🎓",
                                description: "Congratulations! You've completed this course and earned 100 currency.",
                              });
                              setLocation(`/courses/${courseId}`);
                            }
                          }}
                          disabled={updatingProgress}
                          className="group transition-all duration-300 bg-indigo-500 hover:bg-indigo-600"
                        >
                          {updatingProgress ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Processing...
                            </>
                          ) : !isEnrolled ? (
                            <>
                              <div className="text-right">
                                <div className="text-xs text-white/80">Back to</div>
                                <div className="text-sm font-medium">Course Overview</div>
                              </div>
                              <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                            </>
                          ) : (
                            <>
                              <div className="text-right">
                                <div className="text-xs text-white/80">Complete</div>
                                <div className="text-sm font-medium">Finish Course</div>
                              </div>
                              <CheckCircle className="ml-2 h-4 w-4" />
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="structure" className="mt-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                  <div className="md:col-span-3">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                      <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                        <h3 className="font-medium">Course Outline: {currentCourse.title}</h3>
                      </div>
                      <div className="p-5">
                        <div className="space-y-4">
                          {currentLessons.map((lesson, index) => (
                            <div 
                              key={lesson.id} 
                              className={`p-4 rounded-lg border ${
                                lesson.id === lessonId 
                                  ? 'bg-indigo-50 border-indigo-200' 
                                  : 'border-slate-200 hover:border-indigo-200 hover:bg-slate-50'
                              } transition-colors duration-200`}
                            >
                              <Link 
                                href={`/courses/${courseId}/lessons/${lesson.id}`}
                                className="flex items-start gap-3"
                              >
                                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                                  index < currentLessonIndex 
                                    ? 'bg-green-100 text-green-600' 
                                    : lesson.id === lessonId 
                                      ? 'bg-indigo-100 text-indigo-600'
                                      : 'bg-slate-100 text-slate-600'
                                }`}>
                                  {index < currentLessonIndex ? (
                                    <CheckCircle className="h-4 w-4" />
                                  ) : lesson.id === lessonId ? (
                                    <Play className="h-4 w-4" />
                                  ) : (
                                    <span className="text-xs font-medium">{index + 1}</span>
                                  )}
                                </div>
                                <div className="flex-1">
                                  <h4 className={`text-base font-medium ${
                                    lesson.id === lessonId ? 'text-indigo-700' : 'text-slate-800'
                                  }`}>
                                    {lesson.title}
                                  </h4>
                                  <p className="text-sm text-slate-500 mt-1">
                                    {`Part ${index + 1} of the course with practical examples and exercises.`}
                                  </p>
                                  <div className="flex items-center gap-4 mt-2">
                                    <div className="flex items-center text-xs text-slate-500">
                                      <Clock className="h-3 w-3 mr-1" />
                                      <span>{Math.max(5, Math.ceil((lesson.content?.blocks?.[0]?.content?.text?.length || 0) / 1000))} min</span>
                                    </div>
                                    {index < currentLessonIndex && (
                                      <div className="flex items-center text-xs text-green-600">
                                        <CheckCircle className="h-3 w-3 mr-1" />
                                        <span>Completed</span>
                                      </div>
                                    )}
                                    {lesson.id === lessonId && (
                                      <div className="flex items-center text-xs text-indigo-600">
                                        <BookOpen className="h-3 w-3 mr-1" />
                                        <span>Current</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                                {lesson.id !== lessonId && (
                                  <Button size="sm" variant="ghost" className="ml-2 px-2">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                )}
                              </Link>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-1">
                    <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6 shadow-sm">
                      <h3 className="font-medium mb-4">Course Progress</h3>
                      {isEnrolled ? (
                        <div className="space-y-4">
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm text-slate-600">Completion</span>
                              <span className="text-sm font-medium">{enrollment.progress}%</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2.5">
                              <div 
                                className="bg-indigo-600 h-2.5 rounded-full" 
                                style={{ width: `${enrollment.progress}%` }}
                              ></div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-center">
                            <div className="bg-slate50 rounded-lg p-3">
                              <div className="text-2xl font-bold text-indigo-600">
                                {currentLessonIndex + 1}
                              </div>
                              <div className="text-xs text-slate-500">Current Lesson</div>
                            </div>
                            <div className="bg-slate-50 rounded-lg p-3">
                              <div className="text-2xl font-bold text-slate-700">
                                {currentLessons.length}
                              </div>
                              <div className="text-xs text-slate-500">Total Lessons</div>
                            </div>
                          </div>

                          {nextLesson && (
                            <div>
                              <div className="text-sm font-medium mb-2">Next Up:</div>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                asChild 
                                className="w-full justify-start text-left"
                              >
                                <Link href={`/courses/${courseId}/lessons/${nextLesson.id}`} className="flex items-center">
                                  <Play className="h-3.5 w-3.5 mr-2 text-indigo-600" />
                                  <span className="truncate">{nextLesson.title}</span>
                                </Link>
                              </Button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                            <BookOpen className="h-8 w-8 text-slate-400" />
                          </div>
                          <h4 className="text-sm font-medium mb-1">Not Enrolled</h4>
                          <p className="text-xs text-slate-500 mb-4">Enroll to track your progress</p>
                          <Button 
                            size="sm" 
                            asChild 
                            className="w-full"
                          >
                            <Link href={`/courses/${courseId}`}>
                              Enroll Now
                            </Link>
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </>
      )}

      {/* Interactive Chat System */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => {
            const chatPanel = document.getElementById('chat-panel');
            if (chatPanel) {
              chatPanel.style.display = chatPanel.style.display === 'none' ? 'block' : 'none';
            }
          }}
          className="w-16 h-16 bg-blue-600 hover:bg-blue-700 rounded-full shadow-lg flex items-center justify-center text-white transition-all duration-200 hover:scale-105"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
        </button>

        <div
          id="chat-panel"
          className="absolute bottom-20 right-0 w-96 h-[500px] bg-white rounded-lg shadow-2xl border border-gray-200 flex flex-col"
          style={{ display: 'none' }}
        >
          <div className="flex items-center justify-between p-4 bg-blue-600 text-white rounded-t-lg">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                🧠
              </div>
              <h3 className="font-semibold">Dr. Lyra - AI Tutor</h3>
            </div>
            <button
              onClick={() => {
                const chatPanel = document.getElementById('chat-panel');
                if (chatPanel) chatPanel.style.display = 'none';
              }}
              className="text-white hover:text-gray-200"
            >
              ✕
            </button>
          </div>

          <div id="chat-messages" className="flex-1 overflow-y-auto p-4 space-y-4">
            <div className="flex justify-start">
              <div className="bg-gray-100 rounded-lg px-3 py-2 max-w-[80%]">
                <div className="flex items-start space-x-2">
                  <span className="text-lg">🧠</span>
                  <div>
                    <p className="text-sm">Hi! I'm Dr. Lyra, your AI learning assistant. I'm here to help you understand this lesson better. Feel free to ask me any questions!</p>
                    <p className="text-xs text-gray-500 mt-1">Just now</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-gray-200">
            <div className="flex space-x-2">
              <input
                id="chat-input"
                type="text"
                placeholder="Ask me anything about this lesson..."
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    const input = e.target as HTMLInputElement;
                    if (input.value.trim()) {
                      sendChatMessage(input.value);
                      input.value = '';
                    }
                  }
                }}
              />
              <button
                onClick={() => {
                  const input = document.getElementById('chat-input') as HTMLInputElement;
                  if (input.value.trim()) {
                    sendChatMessage(input.value);
                    input.value = '';
                  }
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 transition-colors"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonView;