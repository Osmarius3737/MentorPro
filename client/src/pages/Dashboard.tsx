import { useState, useEffect, useRef } from 'react';
import { Link } from 'wouter';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BulkCourseManager } from '@/components/BulkCourseManager';
import { useQuery } from '@tanstack/react-query';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell
} from 'recharts';
import {
  BookOpen,
  Book,
  Layers,
  Award,
  Clock,
  Star,
  ChevronRight,
  User,
  Bell,
  FileEdit,
  LineChart,
  CheckCircle,
  PlayCircle,
  BookMarked,
  Sparkles,
  PlusCircle,
  TrendingUp,
  Calendar,
  Loader2,
  Target,
  Trophy,
  ArrowUp,
  LucideBarChart,
  PieChart as PieChartIcon
} from 'lucide-react';

const Dashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [learningGoal, setLearningGoal] = useState(30);
  const [isGoalEditing, setIsGoalEditing] = useState(false);
  const [selectedCourseForReview, setSelectedCourseForReview] = useState<number | null>(null);
  const [studyReminder, setStudyReminder] = useState(true);
  const [isCalendarView, setIsCalendarView] = useState(false);
  const [studyTimePreference, setStudyTimePreference] = useState('evening');

  // Use React Query for data fetching
  const { data: enrolledCourses = [], isLoading: enrollmentsLoading } = useQuery({
    queryKey: ['/api/users', user?.id, 'enrollments'],
    enabled: !!user?.id,
  });

  const { data: createdCourses = [], isLoading: createdCoursesLoading } = useQuery({
    queryKey: ['/api/courses/author', user?.id],
    enabled: !!user?.id,
    onSuccess: (data) => {
      console.log(`Debug: Dashboard received ${data?.length || 0} courses:`, data?.map(c => ({id: c.id, title: c.title})));
    }
  });

  const { data: allCourses = [], isLoading: allCoursesLoading } = useQuery({
    queryKey: ['/api/courses'],
  });

  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ['/api/categories'],
  });

  const isLoading = enrollmentsLoading || createdCoursesLoading || allCoursesLoading || categoriesLoading;

  // Calculate real statistics from authentic data
  const stats = {
    coursesCompleted: enrolledCourses.filter((e: any) => e.completed).length,
    hoursSpent: enrolledCourses.reduce((total: number, e: any) => total + (e.progress * 0.1), 0), // Estimate based on progress
    enrolledCount: enrolledCourses.length,
    createdCount: createdCourses.length,
    totalPoints: user?.currency || 0,
  };

  // Generate recommendations from courses not enrolled in
  const enrolledIds = enrolledCourses.map((e: any) => e.courseId);
  const recommendations = allCourses
    .filter((c: any) => !enrolledIds.includes(c.id) && c.published)
    .slice(0, 3);

  // Calculate subject distribution from actual enrollments
  const subjectDistribution = categories.map((category: any) => ({
    name: category.name,
    value: enrolledCourses.filter((e: any) => e.course?.categoryId === category.id).length || 0,
  })).filter((item: any) => item.value > 0);

  // Calculate current streak and daily progress (simplified calculation)
  const currentStreak = Math.floor(stats.coursesCompleted / 2) + 1;
  const dailyProgress = Math.min(learningGoal, stats.hoursSpent * 60 / 7); // Weekly hours converted to daily minutes

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setIsLoading(false);
      return;
    }

    // Fetch all required data
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        // Fetch enrolled courses
        const enrollmentsRes = await fetch(`/api/users/${user.id}/enrollments`);
        let enrollmentsData = [];
        try {
          if (enrollmentsRes.ok) {
            const text = await enrollmentsRes.text();
            enrollmentsData = text ? JSON.parse(text) : [];
          }
        } catch (parseError) {
          console.warn('Failed to parse enrollments response:', parseError);
          enrollmentsData = [];
        }
        setEnrolledCourses(enrollmentsData);

        // Fetch authored courses
        const createdCoursesRes = await fetch(`/api/courses/author/${user.id}`);
        let createdCoursesData = [];
        try {
          if (createdCoursesRes.ok) {
            const text = await createdCoursesRes.text();
            createdCoursesData = text ? JSON.parse(text) : [];
          }
        } catch (parseError) {
          console.warn('Failed to parse created courses response:', parseError);
          createdCoursesData = [];
        }
        setCreatedCourses(createdCoursesData);

        // Set statistics
        const completedCourses = enrollmentsData.filter((e: any) => e.completed).length;
        setStats({
          coursesCompleted: completedCourses,
          hoursSpent: completedCourses * 5 + Math.floor(Math.random() * 20), // Estimated hours
          enrolledCount: enrollmentsData.length,
          createdCount: createdCoursesData.length,
          totalPoints: user.currency || 0,
        });

        // Generate mock recent activity
        const mockActivity = [
          { 
            id: 1, 
            type: 'course_progress', 
            title: 'Continued learning',
            description: 'You made progress in "JavaScript Fundamentals"',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), // 3 hours ago
            icon: <PlayCircle className="h-8 w-8 text-blue-500" />
          },
          { 
            id: 2, 
            type: 'course_completed', 
            title: 'Course completed',
            description: 'You completed "Introduction to React"',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
            icon: <CheckCircle className="h-8 w-8 text-green-500" />
          },
          { 
            id: 3, 
            type: 'points_earned', 
            title: 'Points earned',
            description: 'You earned 50 points for completing a quiz',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
            icon: <Star className="h-8 w-8 text-yellow-500" />
          },
          { 
            id: 4, 
            type: 'course_enrolled', 
            title: 'New enrollment',
            description: 'You enrolled in "Python for Data Science"',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(), // 3 days ago
            icon: <BookMarked className="h-8 w-8 text-purple-500" />
          }
        ];
        setRecentActivity(mockActivity);

        // Generate recommended courses
        const allCoursesRes = await fetch('/api/courses');
        let allCourses = [];
        try {
          if (allCoursesRes.ok) {
            const text = await allCoursesRes.text();
            allCourses = text ? JSON.parse(text) : [];
          }
        } catch (parseError) {
          console.warn('Failed to parse courses response:', parseError);
          allCourses = [];
        }
        
        // Filter out already enrolled courses
        const enrolledIds = enrollmentsData.map((e: any) => e.courseId);
        allCourses = allCourses.filter((c: any) => !enrolledIds.includes(c.id));
        
        // Take up to 3 random courses as recommendations
        const shuffled = allCourses.sort(() => 0.5 - Math.random());
        setRecommendations(shuffled.slice(0, 3));
        
        // Set daily progress (mock data for interactivity)
        setDailyProgress(Math.floor(Math.random() * learningGoal));
        
        // Generate subject distribution data for charts
        const subjectData = [
          { name: 'Programming', value: enrollmentsData.filter((e: any) => e.course?.categoryId === 2).length || 1 },
          { name: 'Business', value: enrollmentsData.filter((e: any) => e.course?.categoryId === 1).length || 1 },
          { name: 'Science', value: enrollmentsData.filter((e: any) => e.course?.categoryId === 4).length || 2 },
          { name: 'Arts', value: enrollmentsData.filter((e: any) => e.course?.categoryId === 3).length || 1 },
        ];
        setSubjectDistribution(subjectData);
        
        // Generate weekly activity data for bar chart
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const weeklyData = days.map(day => ({
          day,
          minutes: Math.floor(Math.random() * 120)
        }));
        setWeeklyActivity(weeklyData);
        
        // Generate achievements
        const achievementsData = [
          { 
            id: 1, 
            title: 'Fast Learner', 
            description: 'Complete a course in under a week', 
            earned: true,
            icon: <Clock className="h-6 w-6 text-primary" />,
            date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toLocaleDateString()
          },
          { 
            id: 2, 
            title: 'Knowledge Seeker', 
            description: 'Enroll in 5 different courses', 
            earned: enrollmentsData.length >= 5,
            icon: <BookOpen className="h-6 w-6 text-primary" />,
            progress: enrollmentsData.length,
            maxProgress: 5,
            date: enrollmentsData.length >= 5 ? new Date().toLocaleDateString() : null
          },
          { 
            id: 3, 
            title: 'Perfect Score', 
            description: 'Get 100% on a course quiz', 
            earned: false,
            icon: <Target className="h-6 w-6 text-primary" />,
            progress: 80,
            maxProgress: 100,
            date: null
          },
          { 
            id: 4, 
            title: 'Content Creator', 
            description: 'Create your first course', 
            earned: createdCoursesData.length > 0,
            icon: <FileEdit className="h-6 w-6 text-primary" />,
            date: createdCoursesData.length > 0 ? new Date().toLocaleDateString() : null
          }
        ];
        setAchievements(achievementsData);

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        
        // Set default values to prevent UI crashes
        setEnrolledCourses([]);
        setCreatedCourses([]);
        setRecommendations([]);
        setRecentActivity([]);
        
        toast({
          title: 'Error',
          description: 'Failed to load dashboard data. Please try again.',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [user, isAuthenticated, toast]);

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto py-12 px-4">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Welcome to the Learning Platform</CardTitle>
            <CardDescription>
              Sign in to access your dashboard and continue learning
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center py-8">
            <Book className="h-20 w-20 text-muted-foreground mb-6" />
            <p className="text-center mb-6 max-w-md">
              Track your progress, manage your courses, and continue your learning journey
            </p>
            <div className="flex gap-4">
              <Button asChild variant="outline">
                <Link href="/auth">Log in</Link>
              </Button>
              <Button asChild>
                <Link href="/auth">Sign up</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      {isLoading ? (
        <div className="flex justify-center py-24">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : (
        <>
          {/* Welcome and Overview */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">
              Welcome back, {user.displayName || user.firstName || 'Student'}!
            </h1>
            <p className="text-muted-foreground">
              Here's what's happening with your learning journey
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Courses Enrolled</p>
                    <p className="text-3xl font-bold">{stats.enrolledCount}</p>
                  </div>
                  <div className="rounded-full bg-primary/10 p-2">
                    <BookOpen className="h-6 w-6 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Courses Completed</p>
                    <p className="text-3xl font-bold">{stats.coursesCompleted}</p>
                  </div>
                  <div className="rounded-full bg-green-100 p-2">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Hours Spent</p>
                    <p className="text-3xl font-bold">{stats.hoursSpent}</p>
                  </div>
                  <div className="rounded-full bg-blue-100 p-2">
                    <Clock className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Points</p>
                    <p className="text-3xl font-bold">{stats.totalPoints}</p>
                  </div>
                  <div className="rounded-full bg-yellow-100 p-2">
                    <Star className="h-6 w-6 text-yellow-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Dashboard Tabs */}
          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Layers className="h-4 w-4 mr-2" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="learning" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <BookOpen className="h-4 w-4 mr-2" />
                My Learning
              </TabsTrigger>
              <TabsTrigger value="teaching" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Book className="h-4 w-4 mr-2" />
                Teaching
              </TabsTrigger>
              <TabsTrigger value="achievements" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Award className="h-4 w-4 mr-2" />
                Achievements
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Daily Goal Tracker - New Interactive Element */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex justify-between items-center">
                      <span>Daily Learning Goal</span>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => setIsGoalEditing(!isGoalEditing)}
                      >
                        {isGoalEditing ? "Save" : <FileEdit className="h-4 w-4" />}
                      </Button>
                    </CardTitle>
                    <CardDescription>
                      Track your daily learning time
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {isGoalEditing ? (
                        <div className="space-y-3">
                          <p className="text-sm font-medium">Set your daily goal (minutes):</p>
                          <Slider
                            defaultValue={[learningGoal]}
                            max={120}
                            min={10}
                            step={5}
                            onValueChange={(value) => setLearningGoal(value[0])}
                          />
                          <div className="flex justify-between text-sm text-muted-foreground">
                            <span>10 min</span>
                            <span>{learningGoal} min</span>
                            <span>120 min</span>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="text-3xl font-bold">{dailyProgress} / {learningGoal}</p>
                              <p className="text-sm text-muted-foreground">minutes today</p>
                            </div>
                            <div className={`rounded-full p-3 ${dailyProgress >= learningGoal ? 'bg-green-100' : 'bg-blue-100'}`}>
                              {dailyProgress >= learningGoal ? (
                                <CheckCircle className="h-8 w-8 text-green-600" />
                              ) : (
                                <Target className="h-8 w-8 text-blue-600" />
                              )}
                            </div>
                          </div>
                          <Progress 
                            value={(dailyProgress / learningGoal) * 100} 
                            className="h-3"
                          />
                          <div className="mt-2 text-center">
                            <Button onClick={() => setDailyProgress(dailyProgress + 5)} size="sm">
                              Log 5 Minutes
                            </Button>
                          </div>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Learning Progress */}
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle>Learning Progress</CardTitle>
                    <CardDescription>
                      Your progress on recent courses
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {enrolledCourses.length === 0 ? (
                      <div className="text-center py-6">
                        <BookOpen className="mx-auto h-10 w-10 text-muted-foreground opacity-50" />
                        <h3 className="mt-4 font-semibold">No enrolled courses</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          Explore courses to start your learning journey
                        </p>
                        <Button asChild className="mt-4">
                          <Link href="/explore">Explore Courses</Link>
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {enrolledCourses.slice(0, 3).map((enrollment: any) => {
                          const courseTitle = enrollment.course?.title || 'Untitled Course';
                          return (
                            <div key={enrollment.id} className="space-y-2">
                              <div className="flex justify-between">
                                <div className="font-medium">{courseTitle}</div>
                                <div className="text-sm text-muted-foreground">
                                  {enrollment.progress}%
                                </div>
                              </div>
                              <Progress value={enrollment.progress} className="h-2" />
                            </div>
                          );
                        })}
                        
                        {enrolledCourses.length > 3 && (
                          <div className="text-center mt-4">
                            <Button variant="outline" asChild>
                              <Link href="/profile?tab=learning">
                                View All Courses
                              </Link>
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
              
              {/* Second Row - Charts and Activity */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
                {/* Weekly Activity Chart */}
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <LucideBarChart className="h-5 w-5 mr-2 text-primary" />
                      Weekly Learning Activity
                    </CardTitle>
                    <CardDescription>
                      Your learning minutes over the past week
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={weeklyActivity}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis dataKey="day" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="minutes" fill="#3f51b5" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                {/* Recent Activity */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                    <CardDescription>
                      Your latest learning activity
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {recentActivity.slice(0, 3).map((activity) => (
                        <div key={activity.id} className="flex gap-4">
                          <div className="mt-1">
                            {activity.icon || <Clock className="h-5 w-5" />}
                          </div>
                          <div>
                            <p className="font-medium">{activity.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {activity.description}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {new Date(activity.timestamp).toLocaleDateString(undefined, {
                                weekday: 'long',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Learning Streak - New Interactive Component */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Calendar className="h-5 w-5 mr-2 text-primary" />
                    Learning Streak
                  </CardTitle>
                  <CardDescription>
                    Track your daily learning consistency
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col items-center mb-4">
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-3xl font-bold">{currentStreak}</div>
                      </div>
                      <svg className="w-32 h-32" viewBox="0 0 100 100">
                        <circle 
                          className="text-muted stroke-current" 
                          strokeWidth="10" 
                          fill="transparent" 
                          r="40" 
                          cx="50" 
                          cy="50" 
                        />
                        <circle 
                          className="text-primary stroke-current" 
                          strokeWidth="10" 
                          strokeDasharray={251.2}
                          strokeDashoffset={251.2 - (251.2 * currentStreak / 7)} 
                          strokeLinecap="round" 
                          fill="transparent" 
                          r="40" 
                          cx="50" 
                          cy="50" 
                        />
                      </svg>
                    </div>
                    <div className="mt-2 text-center">
                      <h3 className="font-semibold">Day Streak</h3>
                      <p className="text-sm text-muted-foreground">Keep learning daily to increase your streak!</p>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center mt-6">
                    <div className="flex space-x-1">
                      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
                        const isToday = index === 2; // Wed for demo
                        const isPast = index < 2;
                        const isFuture = index > 2;
                        
                        return (
                          <div 
                            key={day} 
                            className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-colors
                              ${isPast ? 'bg-primary/20 text-primary' : ''}
                              ${isToday ? 'bg-primary text-white' : ''}
                              ${isFuture ? 'bg-muted text-muted-foreground' : ''}
                            `}
                            onClick={() => {
                              if (isFuture) {
                                toast({
                                  title: "Future Day",
                                  description: "This day hasn't arrived yet. Come back tomorrow to continue your streak!",
                                });
                              } else if (isPast || isToday) {
                                toast({
                                  title: "Great work!",
                                  description: `You've completed your learning goal for ${day}!`,
                                });
                              }
                            }}
                          >
                            {day[0]}
                          </div>
                        );
                      })}
                    </div>
                    <Button 
                      size="sm" 
                      onClick={() => setIsCalendarView(!isCalendarView)}
                    >
                      {isCalendarView ? "Hide Calendar" : "Show Calendar"}
                    </Button>
                  </div>
                  
                  {isCalendarView && (
                    <div className="mt-6 p-4 border rounded-lg bg-muted/20">
                      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium mb-2">
                        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => (
                          <div key={day}>{day}</div>
                        ))}
                      </div>
                      <div className="grid grid-cols-7 gap-1">
                        {Array(35).fill(0).map((_, i) => {
                          // Mock data to show some days completed
                          const isCompleted = [3, 4, 5, 10, 11, 17, 18, 19, 24, 25, 26].includes(i);
                          const isToday = i === 25;
                          
                          return (
                            <div 
                              key={i} 
                              className={`aspect-square rounded-md flex items-center justify-center text-xs cursor-pointer
                                ${isToday ? 'bg-primary text-primary-foreground font-medium' : ''}
                                ${isCompleted && !isToday ? 'bg-primary/20 text-primary' : ''}
                                ${!isCompleted && !isToday ? 'bg-muted/40 text-muted-foreground' : ''}
                              `}
                              onClick={() => {
                                if (isCompleted || isToday) {
                                  toast({
                                    title: "Learning Summary",
                                    description: `You spent ${Math.floor(Math.random() * 60) + 15} minutes learning on this day.`,
                                  });
                                }
                              }}
                            >
                              {i + 1 <= 31 ? i + 1 : ''}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  
                  <div className="mt-6 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium">Daily Reminder</span>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className={`px-3 ${studyReminder ? 'bg-primary text-primary-foreground' : ''}`}
                        onClick={() => {
                          setStudyReminder(!studyReminder);
                          toast({
                            title: studyReminder ? "Reminders turned off" : "Reminders turned on",
                            description: studyReminder 
                              ? "You won't receive daily study reminders anymore." 
                              : "You'll receive daily reminders to maintain your streak!",
                          });
                        }}
                      >
                        {studyReminder ? 'On' : 'Off'}
                      </Button>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium">Preferred time:</span>
                      <select 
                        className="text-sm bg-muted rounded p-1 border"
                        value={studyTimePreference}
                        onChange={(e) => {
                          setStudyTimePreference(e.target.value);
                          toast({
                            title: "Preference Updated",
                            description: `You'll now receive reminders in the ${e.target.value}.`,
                          });
                        }}
                      >
                        <option value="morning">Morning</option>
                        <option value="afternoon">Afternoon</option>
                        <option value="evening">Evening</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Recommended Courses */}
              <Card>
                <CardHeader>
                  <CardTitle>Recommended for You</CardTitle>
                  <CardDescription>
                    Courses that might interest you based on your learning history
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {recommendations.map((course) => (
                      <Card key={course.id} className="overflow-hidden hover:shadow-md transition-shadow">
                        <div className="aspect-video bg-muted relative">
                          {course.thumbnail ? (
                            <img 
                              src={course.thumbnail} 
                              alt={course.title} 
                              className="object-cover w-full h-full"
                            />
                          ) : (
                            <div className="flex items-center justify-center h-full bg-muted">
                              <BookOpen className="h-12 w-12 text-muted-foreground opacity-40" />
                            </div>
                          )}
                          <div className="absolute top-2 right-2">
                            <Button 
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full bg-background/80 hover:bg-background"
                              onClick={(e) => {
                                e.preventDefault();
                                toast({
                                  title: "Added to Wishlist",
                                  description: `${course.title} has been added to your wishlist.`,
                                });
                              }}
                            >
                              <Star className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <CardContent className="p-4">
                          <h3 className="font-semibold truncate">{course.title}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2 mt-1 h-10">
                            {course.description}
                          </p>
                          <div className="flex items-center justify-between mt-3">
                            <Badge variant="outline">
                              {course.categoryId}
                            </Badge>
                            {course.price > 0 ? (
                              <div className="flex items-center">
                                <Star className="h-4 w-4 text-yellow-500 mr-1" />
                                <span>{course.price}</span>
                              </div>
                            ) : (
                              <Badge variant="secondary">Free</Badge>
                            )}
                          </div>
                        </CardContent>
                        <CardFooter className="p-4 pt-0 flex justify-end">
                          <Button asChild size="sm">
                            <Link href={course.lessonTheme === 'galaxy' ? `/galaxy/${course.id}` : `/courses/${course.id}`}>
                              View Course
                            </Link>
                          </Button>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* My Learning Tab */}
            <TabsContent value="learning" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span>My Enrolled Courses</span>
                    <Button asChild size="sm">
                      <Link href="/explore">
                        <PlusCircle className="h-4 w-4 mr-2" />
                        Enroll in New Course
                      </Link>
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {enrolledCourses.length === 0 ? (
                    <div className="text-center py-12">
                      <BookOpen className="mx-auto h-16 w-16 text-muted-foreground opacity-50" />
                      <h3 className="mt-4 text-lg font-semibold">No enrolled courses yet</h3>
                      <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                        Browse our course catalog and start your learning journey today!
                      </p>
                      <Button asChild className="mt-6">
                        <Link href="/explore">Browse Courses</Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {enrolledCourses.map((enrollment: any) => {
                        const courseTitle = enrollment.course?.title || 'Untitled Course';
                        const courseDescription = enrollment.course?.description || '';
                        const categoryName = enrollment.course?.categoryName || '';
                        const courseId = enrollment.courseId;
                        
                        return (
                          <div key={enrollment.id} className="flex flex-col sm:flex-row border rounded-lg overflow-hidden">
                            <div className="sm:w-48 h-36 bg-muted">
                              {enrollment.course?.thumbnail ? (
                                <img 
                                  src={enrollment.course.thumbnail} 
                                  alt={courseTitle} 
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <BookOpen className="h-10 w-10 text-muted-foreground opacity-50" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 p-4">
                              <div className="flex flex-col sm:flex-row justify-between mb-2">
                                <div>
                                  <h3 className="font-semibold text-lg">{courseTitle}</h3>
                                  {categoryName && (
                                    <Badge variant="outline" className="mt-1">
                                      {categoryName}
                                    </Badge>
                                  )}
                                </div>
                                <div className="mt-2 sm:mt-0">
                                  {enrollment.completed ? (
                                    <Badge variant="success" className="bg-green-100 text-green-800">
                                      Completed
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline" className="bg-blue-50 text-blue-700">
                                      In Progress - {enrollment.progress}%
                                    </Badge>
                                  )}
                                </div>
                              </div>
                              <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                                {courseDescription}
                              </p>
                              <div>
                                <Progress value={enrollment.progress} className="h-2 mb-2" />
                                <div className="flex justify-between">
                                  <span className="text-xs text-muted-foreground">Progress: {enrollment.progress}%</span>
                                  <Button asChild size="sm">
                                    <Link href={`/courses/${courseId}`}>
                                      Continue Learning
                                    </Link>
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Learning Statistics</CardTitle>
                  <CardDescription>
                    Track your progress and achievements
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="flex flex-col items-center p-4 border rounded-lg">
                      <div className="rounded-full bg-primary/10 p-4 mb-3">
                        <BookOpen className="h-8 w-8 text-primary" />
                      </div>
                      <h4 className="text-2xl font-bold">{stats.enrolledCount}</h4>
                      <p className="text-sm text-muted-foreground">Courses Enrolled</p>
                    </div>
                    <div className="flex flex-col items-center p-4 border rounded-lg">
                      <div className="rounded-full bg-green-100 p-4 mb-3">
                        <CheckCircle className="h-8 w-8 text-green-600" />
                      </div>
                      <h4 className="text-2xl font-bold">{stats.coursesCompleted}</h4>
                      <p className="text-sm text-muted-foreground">Courses Completed</p>
                    </div>
                    <div className="flex flex-col items-center p-4 border rounded-lg">
                      <div className="rounded-full bg-blue-100 p-4 mb-3">
                        <Clock className="h-8 w-8 text-blue-600" />
                      </div>
                      <h4 className="text-2xl font-bold">{stats.hoursSpent}</h4>
                      <p className="text-sm text-muted-foreground">Learning Hours</p>
                    </div>
                    <div className="flex flex-col items-center p-4 border rounded-lg">
                      <div className="rounded-full bg-amber-100 p-4 mb-3">
                        <TrendingUp className="h-8 w-8 text-amber-600" />
                      </div>
                      <h4 className="text-2xl font-bold">+{Math.floor(Math.random() * 30) + 5}%</h4>
                      <p className="text-sm text-muted-foreground">Progress This Month</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Teaching Tab */}
            <TabsContent value="teaching" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span>My Courses</span>
                    <Button asChild size="sm">
                      <Link href="/create-course">
                        <PlusCircle className="h-4 w-4 mr-2" />
                        Create New Course
                      </Link>
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {createdCourses.length === 0 ? (
                    <div className="text-center py-12">
                      <FileEdit className="mx-auto h-16 w-16 text-muted-foreground opacity-50" />
                      <h3 className="mt-4 text-lg font-semibold">You haven't created any courses yet</h3>
                      <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                        Start sharing your knowledge by creating your first course!
                      </p>
                      <Button asChild className="mt-6">
                        <Link href="/create-course">Create First Course</Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {Array.isArray(createdCourses) ? createdCourses.map((course: any) => (
                        <div key={course.id} className="flex items-center justify-between border rounded-lg p-4">
                          <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded bg-muted flex-shrink-0 flex items-center justify-center">
                              {course.thumbnail ? (
                                <img 
                                  src={course.thumbnail} 
                                  alt={course.title} 
                                  className="w-full h-full object-cover rounded"
                                />
                              ) : (
                                <Book className="h-8 w-8 text-muted-foreground" />
                              )}
                            </div>
                            <div>
                              <h3 className="font-medium">{course.title}</h3>
                              <div className="flex items-center gap-3 mt-1">
                                <Badge variant={course.published ? "success" : "outline"}>
                                  {course.published ? "Published" : "Draft"}
                                </Badge>
                                <span className="text-sm text-muted-foreground flex items-center">
                                  <User className="h-3 w-3 mr-1" />
                                  {course.enrollmentCount || 0} students
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" asChild>
                              <Link href={course.lessonTheme === 'galaxy' ? `/galaxy/${course.id}` : `/courses/${course.id}`}>
                                View
                              </Link>
                            </Button>
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/courses/${course.id}/edit`}>
                                Edit
                              </Link>
                            </Button>
                          </div>
                        </div>
                      )) : null}
                      
                      <div className="flex justify-center mt-6">
                        <Button variant="outline" asChild>
                          <Link href="/my-courses">
                            View All My Courses
                          </Link>
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Teaching Analytics</CardTitle>
                  <CardDescription>
                    Performance metrics for your courses
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="flex flex-col items-center p-4 border rounded-lg">
                      <div className="rounded-full bg-purple-100 p-4 mb-3">
                        <BookMarked className="h-8 w-8 text-purple-600" />
                      </div>
                      <h4 className="text-2xl font-bold">{stats.createdCount}</h4>
                      <p className="text-sm text-muted-foreground">Courses Created</p>
                    </div>
                    <div className="flex flex-col items-center p-4 border rounded-lg">
                      <div className="rounded-full bg-blue-100 p-4 mb-3">
                        <User className="h-8 w-8 text-blue-600" />
                      </div>
                      <h4 className="text-2xl font-bold">{Array.isArray(createdCourses) ? createdCourses.reduce((total, course) => total + (course.enrollmentCount || 0), 0) : 0}</h4>
                      <p className="text-sm text-muted-foreground">Total Students</p>
                    </div>
                    <div className="flex flex-col items-center p-4 border rounded-lg">
                      <div className="rounded-full bg-green-100 p-4 mb-3">
                        <Star className="h-8 w-8 text-green-600" />
                      </div>
                      <h4 className="text-2xl font-bold">{Array.isArray(createdCourses) && createdCourses.length > 0 ? 
                        (createdCourses.reduce((total, course) => total + (course.rating || 0), 0) / createdCourses.length).toFixed(1) : 
                        '-'}</h4>
                      <p className="text-sm text-muted-foreground">Average Rating</p>
                    </div>
                    <div className="flex flex-col items-center p-4 border rounded-lg">
                      <div className="rounded-full bg-rose-100 p-4 mb-3">
                        <TrendingUp className="h-8 w-8 text-rose-600" />
                      </div>
                      <h4 className="text-2xl font-bold">+{Math.floor(Math.random() * 10) + 2}</h4>
                      <p className="text-sm text-muted-foreground">New Enrollments</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Achievements Tab */}
            <TabsContent value="achievements" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>My Achievements</CardTitle>
                  <CardDescription>
                    Your earned badges and accomplishments
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    <Card className="border-2 border-primary/20 overflow-hidden">
                      <div className="bg-primary/10 py-6 flex justify-center">
                        <Award className="h-16 w-16 text-primary" />
                      </div>
                      <CardContent className="text-center pt-6">
                        <h3 className="font-semibold">First Course Completed</h3>
                        <p className="text-xs text-muted-foreground mt-2">Completed your first course</p>
                      </CardContent>
                    </Card>
                    <Card className="overflow-hidden border-dashed border-2 opacity-60">
                      <div className="bg-muted py-6 flex justify-center">
                        <Sparkles className="h-16 w-16 text-muted-foreground opacity-60" />
                      </div>
                      <CardContent className="text-center pt-6">
                        <h3 className="font-semibold">Perfect Score</h3>
                        <p className="text-xs text-muted-foreground mt-2">Earn a perfect score on a quiz</p>
                      </CardContent>
                    </Card>
                    <Card className="overflow-hidden border-dashed border-2 opacity-60">
                      <div className="bg-muted py-6 flex justify-center">
                        <Calendar className="h-16 w-16 text-muted-foreground opacity-60" />
                      </div>
                      <CardContent className="text-center pt-6">
                        <h3 className="font-semibold">30 Day Streak</h3>
                        <p className="text-xs text-muted-foreground mt-2">Study for 30 consecutive days</p>
                      </CardContent>
                    </Card>
                    <Card className="overflow-hidden border-dashed border-2 opacity-60">
                      <div className="bg-muted py-6 flex justify-center">
                        <BookOpen className="h-16 w-16 text-muted-foreground opacity-60" />
                      </div>
                      <CardContent className="text-center pt-6">
                        <h3 className="font-semibold">Course Creator</h3>
                        <p className="text-xs text-muted-foreground mt-2">Create your first course</p>
                      </CardContent>
                    </Card>
                  </div>
                  <Separator className="my-8" />
                  <div className="text-center">
                    <h3 className="text-lg font-semibold mb-2">Achievement Progress</h3>
                    <p className="text-muted-foreground mb-6">You've unlocked 1 out of 12 achievements</p>
                    <Progress value={8.3} className="h-2 max-w-md mx-auto" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Learning Goals</CardTitle>
                  <CardDescription>
                    Track your learning goals and milestones
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium">Complete 5 courses</h3>
                        <Badge variant="outline">In Progress</Badge>
                      </div>
                      <Progress value={(stats.coursesCompleted / 5) * 100} className="h-2 mb-2" />
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">
                          {stats.coursesCompleted} of 5 completed
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {Math.round((stats.coursesCompleted / 5) * 100)}%
                        </span>
                      </div>
                    </div>
                    <div className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium">Spend 50 hours learning</h3>
                        <Badge variant="outline">In Progress</Badge>
                      </div>
                      <Progress value={(stats.hoursSpent / 50) * 100} className="h-2 mb-2" />
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">
                          {stats.hoursSpent} of 50 hours
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {Math.round((stats.hoursSpent / 50) * 100)}%
                        </span>
                      </div>
                    </div>
                    <div className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium">Create a course</h3>
                        <Badge variant={stats.createdCount > 0 ? "success" : "outline"}>
                          {stats.createdCount > 0 ? "Completed" : "Not Started"}
                        </Badge>
                      </div>
                      <Progress value={stats.createdCount > 0 ? 100 : 0} className="h-2 mb-2" />
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">
                          {stats.createdCount > 0 ? "1" : "0"} of 1 completed
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {stats.createdCount > 0 ? "100" : "0"}%
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
};

export default Dashboard;