import { useEffect, useState } from 'react';
import { useRoute, Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import useCourseStore from '@/store/useCourseStore';
import useUserStore from '@/store/useUserStore';
import { useAuth } from '@/components/AuthProvider';
import { apiRequest } from '@/lib/queryClient';
import { 
  BookOpen, 
  User as UserIcon, 
  Star, 
  PlayCircle,
  CheckCircle2,
  Lock,
  Trophy,
  ArrowRight,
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
  RotateCcw,
  Zap,
  Heart,
  Share2,
  Download,
  Settings,
  BarChart3,
  Flame,
  Gift,
  ThumbsUp,
  MessageSquare,
  Send,
  ChevronRight,
  Sparkles
} from 'lucide-react';

// Enhanced types for enrolled course features
interface LessonProgressType {
  lessonId: number;
  completed: boolean;
  score?: number;
  timeSpent?: number;
  lastAccessed?: string;
}

interface WordProgressType {
  wordId: number;
  text: string;
  status: 'learning' | 'known' | 'due' | 'new';
  nextReview?: string;
  easeFactor: number;
  repetitions: number;
}

interface AchievementType {
  id: number;
  type: string;
  title: string;
  description: string;
  badgeIcon: string;
  badgeColor: string;
  earnedAt: string;
  value?: number;
}

interface StudyStatsType {
  currentStreak: number;
  longestStreak: number;
  totalStudyDays: number;
  totalLessonsCompleted: number;
  totalQuizzesCompleted: number;
  averageScore: number;
  lastStudyDate: string;
}

interface ReviewItemType {
  id: number;
  type: 'word' | 'concept' | 'quiz';
  content: any;
  nextReview: string;
  difficulty: number;
}

interface CourseReviewType {
  id: number;
  userId: string;
  rating: number;
  review: string;
  authorName: string;
  authorAvatar?: string;
  createdAt: string;
  isRecommended: boolean;
}

interface EnrolledCourseWithProgress {
  courseId: number;
  progress: number;
  completed: boolean;
  lessonProgress?: LessonProgressType[];
  studyStats?: StudyStatsType;
  achievements?: AchievementType[];
  vocabularyProgress?: WordProgressType[];
  reviewItems?: ReviewItemType[];
  nextReviewCount?: number;
}

const EnrolledLanguageCoursePreview = () => {
  const [match, params] = useRoute('/enrolled-language-courses/:id');
  const [, navigate] = useLocation();
  const courseId = match ? parseInt(params.id) : null;

  // CRITICAL DEBUG: Check if this component is rendering
  console.log('🔴 ENROLLED LANGUAGE COURSE PREVIEW RENDERING', { match, params, courseId });
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  
  // State for various sections
  const [activeTab, setActiveTab] = useState('overview');
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [showFeedbackDialog, setShowFeedbackDialog] = useState(false);
  const [userReview, setUserReview] = useState({ rating: 5, review: '', isRecommended: true });
  const [feedback, setFeedback] = useState({ type: 'suggestion', subject: '', message: '' });
  const [courseReviews, setCourseReviews] = useState<CourseReviewType[]>([]);
  const [loading, setLoading] = useState(false);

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

  // Get enrollment progress details
  const progressDetails = enrolledCourses.find(
    enrollment => enrollment.courseId === courseId
  ) as EnrolledCourseWithProgress | undefined;

  // Mock data for demonstration (in real app, fetch from API)
  const studyStats: StudyStatsType = progressDetails?.studyStats || {
    currentStreak: 12,
    longestStreak: 28,
    totalStudyDays: 45,
    totalLessonsCompleted: 18,
    totalQuizzesCompleted: 24,
    averageScore: 87,
    lastStudyDate: new Date().toISOString(),
  };

  const achievements: AchievementType[] = progressDetails?.achievements || [
    { id: 1, type: 'streak', title: 'Week Warrior', description: '7 days in a row', badgeIcon: 'Flame', badgeColor: 'orange', earnedAt: '2025-01-01T00:00:00Z', value: 7 },
    { id: 2, type: 'lesson', title: 'Lesson Master', description: 'Completed 10 lessons', badgeIcon: 'BookOpen', badgeColor: 'blue', earnedAt: '2025-01-02T00:00:00Z', value: 10 },
    { id: 3, type: 'perfect', title: 'Perfect Score', description: 'Got 100% on a quiz', badgeIcon: 'Star', badgeColor: 'gold', earnedAt: '2025-01-03T00:00:00Z', value: 100 },
  ];

  const vocabularyStats = {
    knownWords: 245,
    learningWords: 38,
    dueForReview: 12,
    totalWords: 295,
  };

  const reviewItems: ReviewItemType[] = progressDetails?.reviewItems || [
    { id: 1, type: 'word', content: { text: 'bonjour', translation: 'hello' }, nextReview: '2025-01-04T10:00:00Z', difficulty: 2 },
    { id: 2, type: 'word', content: { text: 'merci', translation: 'thank you' }, nextReview: '2025-01-04T10:00:00Z', difficulty: 1 },
    { id: 3, type: 'concept', content: { concept: 'Past tense formation' }, nextReview: '2025-01-04T14:00:00Z', difficulty: 3 },
  ];

  useEffect(() => {
    if (courseId && isAuthenticated) {
      fetchCourseWithDetails(courseId);
      fetchLessonsForCourse(courseId);
      fetchEnrolledCourses();
      fetchCourseReviews();
    }
  }, [courseId, isAuthenticated]);

  const fetchCourseReviews = async () => {
    if (!courseId) return;
    try {
      const response = await apiRequest(`/api/courses/${courseId}/reviews`);
      setCourseReviews(response || []);
    } catch (error) {
      console.error('Failed to fetch course reviews:', error);
    }
  };

  const handleStartLesson = (lessonId: number) => {
    navigate(`/lessons/${lessonId}`);
  };

  const handleSubmitReview = async () => {
    if (!courseId || !user) return;
    setLoading(true);
    try {
      await apiRequest(`/api/courses/${courseId}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          userId: user.id,
          courseId,
          ...userReview
        })
      });
      toast({
        title: "Review submitted",
        description: "Thank you for your feedback!",
      });
      setShowReviewDialog(false);
      fetchCourseReviews();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit review",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitFeedback = async () => {
    if (!courseId || !user) return;
    setLoading(true);
    try {
      await apiRequest(`/api/courses/${courseId}/feedback`, {
        method: 'POST',
        body: JSON.stringify({
          userId: user.id,
          courseId,
          feedbackType: feedback.type,
          subject: feedback.subject,
          message: feedback.message
        })
      });
      toast({
        title: "Feedback sent",
        description: "Your message has been sent to the course author.",
      });
      setShowFeedbackDialog(false);
      setFeedback({ type: 'suggestion', subject: '', message: '' });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send feedback",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'bg-emerald-500';
    if (progress >= 60) return 'bg-teal-500';
    if (progress >= 40) return 'bg-cyan-500';
    return 'bg-slate-400';
  };

  const renderAchievementBadge = (achievement: AchievementType) => {
    const iconMap: { [key: string]: any } = {
      'Flame': Flame,
      'BookOpen': BookOpen,
      'Star': Star,
      'Trophy': Trophy,
      'Target': Target,
    };
    const IconComponent = iconMap[achievement.badgeIcon] || Trophy;
    
    return (
      <div key={achievement.id} className="flex items-center gap-2 p-3 bg-white rounded-lg border border-slate-200 hover:border-emerald-300 transition-colors">
        <div className={`p-2 rounded-full bg-${achievement.badgeColor}-100`}>
          <IconComponent className={`h-5 w-5 text-${achievement.badgeColor}-600`} />
        </div>
        <div>
          <p className="font-medium text-slate-900">{achievement.title}</p>
          <p className="text-sm text-slate-600">{achievement.description}</p>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading course...</p>
        </div>
      </div>
    );
  }

  if (!currentCourse) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="h-16 w-16 text-slate-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Course not found</h2>
          <p className="text-slate-600 mb-6">The course you're looking for doesn't exist or you don't have access to it.</p>
          <Link href="/dashboard">
            <Button>Return to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const completionPercentage = progressDetails?.progress || 0;
  const completedLessons = currentLessons?.filter(lesson => 
    progressDetails?.lessonProgress?.some(lp => lp.lessonId === lesson.id && lp.completed)
  ).length || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Header Section */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Course Info */}
            <div className="flex-1">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center">
                  <Languages className="h-10 w-10 text-white" />
                </div>
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-slate-900 mb-2">{currentCourse.title}</h1>
                  <p className="text-slate-600 mb-4">{currentCourse.description}</p>
                  <div className="flex items-center gap-4">
                    <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">
                      Language Learning
                    </Badge>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="text-sm font-medium">4.8</span>
                      <span className="text-sm text-slate-500">(127 reviews)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Progress Overview */}
              <Card className="border-emerald-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-emerald-600" />
                    Your Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-slate-700">Course Completion</span>
                        <span className="text-sm font-bold text-emerald-600">{completionPercentage}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-3">
                        <div 
                          className={`h-3 rounded-full transition-all duration-300 ${getProgressColor(completionPercentage)}`}
                          style={{ width: `${completionPercentage}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-emerald-600">{completedLessons}</div>
                        <div className="text-sm text-slate-600">Lessons Done</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-teal-600">{studyStats.currentStreak}</div>
                        <div className="text-sm text-slate-600">Day Streak</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-cyan-600">{vocabularyStats.knownWords}</div>
                        <div className="text-sm text-slate-600">Known Words</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-600">{studyStats.averageScore}%</div>
                        <div className="text-sm text-slate-600">Avg Score</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Action Buttons */}
            <div className="lg:w-80">
              <Card className="sticky top-4">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {reviewItems.length > 0 && (
                      <Button 
                        onClick={() => navigate('/spaced-repetition')} 
                        className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                      >
                        <RotateCcw className="h-4 w-4 mr-2" />
                        Review ({reviewItems.length} due)
                      </Button>
                    )}
                    
                    {currentLessons && currentLessons.length > 0 && (
                      <Button 
                        onClick={() => handleStartLesson(currentLessons[0].id)} 
                        className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
                      >
                        <PlayCircle className="h-4 w-4 mr-2" />
                        Continue Learning
                      </Button>
                    )}
                    
                    <Button 
                      variant="outline" 
                      onClick={() => navigate('/vocabulary-practice')}
                      className="w-full border-emerald-200 hover:bg-emerald-50"
                    >
                      <Brain className="h-4 w-4 mr-2" />
                      Vocabulary Practice
                    </Button>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Star className="h-4 w-4 mr-1" />
                            Rate
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Rate this Course</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <label className="text-sm font-medium">Rating</label>
                              <div className="flex gap-1 mt-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    onClick={() => setUserReview(prev => ({ ...prev, rating: star }))}
                                    className={`p-1 ${star <= userReview.rating ? 'text-yellow-400' : 'text-slate-300'}`}
                                  >
                                    <Star className="h-5 w-5 fill-current" />
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div>
                              <label className="text-sm font-medium">Review</label>
                              <Textarea
                                placeholder="Share your experience with this course..."
                                value={userReview.review}
                                onChange={(e) => setUserReview(prev => ({ ...prev, review: e.target.value }))}
                                className="mt-1"
                              />
                            </div>
                            <div className="flex gap-2">
                              <Button onClick={handleSubmitReview} disabled={loading}>
                                {loading ? 'Submitting...' : 'Submit Review'}
                              </Button>
                              <Button variant="outline" onClick={() => setShowReviewDialog(false)}>
                                Cancel
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Dialog open={showFeedbackDialog} onOpenChange={setShowFeedbackDialog}>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <MessageSquare className="h-4 w-4 mr-1" />
                            Feedback
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Send Feedback to Author</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <Select value={feedback.type} onValueChange={(value) => setFeedback(prev => ({ ...prev, type: value }))}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="suggestion">Suggestion</SelectItem>
                                <SelectItem value="bug_report">Bug Report</SelectItem>
                                <SelectItem value="content_request">Content Request</SelectItem>
                              </SelectContent>
                            </Select>
                            <input
                              type="text"
                              placeholder="Subject"
                              value={feedback.subject}
                              onChange={(e) => setFeedback(prev => ({ ...prev, subject: e.target.value }))}
                              className="w-full px-3 py-2 border border-slate-300 rounded-md"
                            />
                            <Textarea
                              placeholder="Your message to the course author..."
                              value={feedback.message}
                              onChange={(e) => setFeedback(prev => ({ ...prev, message: e.target.value }))}
                            />
                            <div className="flex gap-2">
                              <Button onClick={handleSubmitFeedback} disabled={loading}>
                                <Send className="h-4 w-4 mr-2" />
                                {loading ? 'Sending...' : 'Send Feedback'}
                              </Button>
                              <Button variant="outline" onClick={() => setShowFeedbackDialog(false)}>
                                Cancel
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content with Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 lg:w-auto lg:grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="lessons">Lessons</TabsTrigger>
            <TabsTrigger value="vocabulary">Vocabulary</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
            <TabsTrigger value="stats">Statistics</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Next Review Items */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <RotateCcw className="h-5 w-5 text-orange-500" />
                    Spaced Repetition Review
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {reviewItems.length > 0 ? (
                    <div className="space-y-3">
                      {reviewItems.slice(0, 3).map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
                          <div className="flex items-center gap-3">
                            {item.type === 'word' && <Volume2 className="h-4 w-4 text-orange-600" />}
                            {item.type === 'concept' && <Brain className="h-4 w-4 text-orange-600" />}
                            {item.type === 'quiz' && <FileText className="h-4 w-4 text-orange-600" />}
                            <div>
                              <p className="font-medium text-slate-900">
                                {item.type === 'word' ? item.content.text : 
                                 item.type === 'concept' ? item.content.concept : 'Quiz Question'}
                              </p>
                              {item.type === 'word' && (
                                <p className="text-sm text-slate-600">{item.content.translation}</p>
                              )}
                            </div>
                          </div>
                          <Button size="sm" variant="outline">
                            Review
                          </Button>
                        </div>
                      ))}
                      {reviewItems.length > 3 && (
                        <Button variant="outline" className="w-full">
                          <RotateCcw className="h-4 w-4 mr-2" />
                          Review All ({reviewItems.length} items)
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
                      <p className="text-slate-600">All caught up! No items due for review.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Daily Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Flame className="h-5 w-5 text-orange-500" />
                    Daily Statistics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Current Streak</span>
                      <div className="flex items-center gap-1">
                        <Flame className="h-4 w-4 text-orange-500" />
                        <span className="font-bold text-orange-600">{studyStats.currentStreak} days</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Longest Streak</span>
                      <span className="font-bold">{studyStats.longestStreak} days</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Total Study Days</span>
                      <span className="font-bold">{studyStats.totalStudyDays}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Average Score</span>
                      <span className="font-bold text-emerald-600">{studyStats.averageScore}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Lessons Tab */}
          <TabsContent value="lessons">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-emerald-600" />
                  Course Lessons ({completedLessons}/{currentLessons?.length || 0})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {currentLessons?.map((lesson, index) => {
                    const isCompleted = progressDetails?.lessonProgress?.some(lp => 
                      lp.lessonId === lesson.id && lp.completed
                    );
                    const lessonProgress = progressDetails?.lessonProgress?.find(lp => 
                      lp.lessonId === lesson.id
                    );
                    
                    return (
                      <div key={lesson.id} className="flex items-center gap-4 p-4 bg-white rounded-lg border border-slate-200 hover:border-emerald-300 transition-colors">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          isCompleted ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : <span className="text-sm font-medium">{index + 1}</span>}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium text-slate-900">{lesson.title}</h3>
                          {lessonProgress?.score && (
                            <p className="text-sm text-emerald-600">Score: {lessonProgress.score}%</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {lessonProgress?.timeSpent && (
                            <Badge variant="secondary" className="text-xs">
                              <Clock className="h-3 w-3 mr-1" />
                              {Math.round(lessonProgress.timeSpent / 60)}min
                            </Badge>
                          )}
                          <Button
                            onClick={() => handleStartLesson(lesson.id)}
                            size="sm"
                            variant={isCompleted ? "outline" : "default"}
                          >
                            {isCompleted ? (
                              <>
                                <Eye className="h-4 w-4 mr-2" />
                                Review
                              </>
                            ) : (
                              <>
                                <PlayCircle className="h-4 w-4 mr-2" />
                                Start
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Vocabulary Tab */}
          <TabsContent value="vocabulary">
            <div className="grid lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-emerald-600" />
                    Vocabulary Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="text-center p-4 bg-emerald-50 rounded-lg">
                      <div className="text-2xl font-bold text-emerald-600">{vocabularyStats.knownWords}</div>
                      <div className="text-sm text-emerald-700">Known</div>
                    </div>
                    <div className="text-center p-4 bg-yellow-50 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">{vocabularyStats.learningWords}</div>
                      <div className="text-sm text-yellow-700">Learning</div>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600">{vocabularyStats.dueForReview}</div>
                      <div className="text-sm text-orange-700">Due for Review</div>
                    </div>
                    <div className="text-center p-4 bg-slate-50 rounded-lg">
                      <div className="text-2xl font-bold text-slate-600">{vocabularyStats.totalWords}</div>
                      <div className="text-sm text-slate-700">Total</div>
                    </div>
                  </div>
                  
                  <Button className="w-full" onClick={() => navigate('/vocabulary-practice')}>
                    <Brain className="h-4 w-4 mr-2" />
                    Practice Vocabulary
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full justify-start">
                      <Volume2 className="h-4 w-4 mr-2" />
                      Pronunciation Practice
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <PenTool className="h-4 w-4 mr-2" />
                      Writing Exercise
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <Headphones className="h-4 w-4 mr-2" />
                      Listening Practice
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <Mic className="h-4 w-4 mr-2" />
                      Speaking Practice
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Achievements Tab */}
          <TabsContent value="achievements">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-yellow-500" />
                  Your Achievements ({achievements.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {achievements.map(renderAchievementBadge)}
                </div>
                {achievements.length === 0 && (
                  <div className="text-center py-12">
                    <Trophy className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-600">Complete lessons and activities to earn achievements!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Statistics Tab */}
          <TabsContent value="stats">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-emerald-600" />
                    Learning Statistics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Lessons Completed</span>
                        <span className="text-sm font-bold">{studyStats.totalLessonsCompleted}</span>
                      </div>
                      <Progress value={(studyStats.totalLessonsCompleted / (currentLessons?.length || 1)) * 100} className="h-2" />
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Quizzes Completed</span>
                        <span className="text-sm font-bold">{studyStats.totalQuizzesCompleted}</span>
                      </div>
                      <Progress value={studyStats.totalQuizzesCompleted * 4} className="h-2" />
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Average Score</span>
                        <span className="text-sm font-bold">{studyStats.averageScore}%</span>
                      </div>
                      <Progress value={studyStats.averageScore} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-emerald-600" />
                    Activity Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Flame className="h-5 w-5 text-orange-500" />
                        <span className="font-medium">Current Streak</span>
                      </div>
                      <span className="text-xl font-bold text-orange-600">{studyStats.currentStreak}</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-teal-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Target className="h-5 w-5 text-teal-500" />
                        <span className="font-medium">Total Study Days</span>
                      </div>
                      <span className="text-xl font-bold text-teal-600">{studyStats.totalStudyDays}</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-cyan-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Award className="h-5 w-5 text-cyan-500" />
                        <span className="font-medium">Achievements</span>
                      </div>
                      <span className="text-xl font-bold text-cyan-600">{achievements.length}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Reviews Tab */}
          <TabsContent value="reviews">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-500" />
                  Course Reviews
                </CardTitle>
              </CardHeader>
              <CardContent>
                {courseReviews.length > 0 ? (
                  <div className="space-y-4">
                    {courseReviews.map((review) => (
                      <div key={review.id} className="border border-slate-200 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={review.authorAvatar} />
                            <AvatarFallback>{review.authorName.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-medium">{review.authorName}</span>
                              <div className="flex">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star 
                                    key={star}
                                    className={`h-4 w-4 ${star <= review.rating ? 'text-yellow-400 fill-current' : 'text-slate-300'}`}
                                  />
                                ))}
                              </div>
                              {review.isRecommended && (
                                <Badge variant="secondary" className="text-xs bg-emerald-100 text-emerald-700">
                                  <ThumbsUp className="h-3 w-3 mr-1" />
                                  Recommended
                                </Badge>
                              )}
                            </div>
                            <p className="text-slate-700">{review.review}</p>
                            <p className="text-xs text-slate-500 mt-2">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Star className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-600 mb-4">No reviews yet. Be the first to review this course!</p>
                    <Button onClick={() => setShowReviewDialog(true)}>
                      <Star className="h-4 w-4 mr-2" />
                      Write a Review
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default EnrolledLanguageCoursePreview;