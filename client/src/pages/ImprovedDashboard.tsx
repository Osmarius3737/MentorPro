import { useState } from 'react';
import { Link } from 'wouter';
import { useAuth } from '@/components/AuthProvider';
import { useQuery } from '@tanstack/react-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BulkCourseManager } from '@/components/BulkCourseManager';
import { CourseNotesFlashcards } from '@/components/CourseNotesFlashcards';
import LanguageProgressDashboard from '@/components/LanguageProgressDashboard';
import {
  BookOpen,
  Book,
  Award,
  Clock,
  Star,
  ChevronRight,
  PlayCircle,
  CheckCircle,
  PlusCircle,
  TrendingUp,
  Trophy,
  Target,
  FileEdit,
  Settings,
  Languages
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const ImprovedDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const [selectedCourseForNotes, setSelectedCourseForNotes] = useState<number | null>(null);

  // Fetch real data using React Query with proper API endpoints
  const { data: enrolledCourses = [], isLoading: enrollmentsLoading } = useQuery({
    queryKey: [`/api/users/${user?.id}/enrollments`],
    enabled: !!user?.id && isAuthenticated,
  });

  const { data: createdCourses = [], isLoading: createdCoursesLoading } = useQuery({
    queryKey: [`/api/courses/author/${user?.id}`],
    enabled: !!user?.id && isAuthenticated,
  });

  const { data: allCourses = [], isLoading: allCoursesLoading } = useQuery({
    queryKey: ['/api/courses'],
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['/api/categories'],
  });

  const isLoading = enrollmentsLoading || createdCoursesLoading || allCoursesLoading;

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Access Required</CardTitle>
            <CardDescription>Please log in to view your dashboard</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/login">
              <Button className="w-full">Log In</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // Calculate real statistics with safe data handling
  const safeEnrolledCourses = Array.isArray(enrolledCourses) ? enrolledCourses : [];
  const safeCreatedCourses = Array.isArray(createdCourses) ? createdCourses : [];
  const safeAllCourses = Array.isArray(allCourses) ? allCourses : [];
  const safeCategories = Array.isArray(categories) ? categories : [];

  const stats = {
    coursesCompleted: safeEnrolledCourses.filter((e: any) => e.completed).length,
    hoursSpent: safeEnrolledCourses.reduce((total: number, e: any) => total + (e.progress || 0) * 0.1, 0),
    enrolledCount: safeEnrolledCourses.length,
    createdCount: safeCreatedCourses.length,
    totalPoints: user?.currency || 0,
  };

  // Get recommendations from courses not enrolled in
  const enrolledIds = safeEnrolledCourses.map((e: any) => e.courseId);
  const recommendations = safeAllCourses
    .filter((c: any) => !enrolledIds.includes(c.id) && c.published)
    .slice(0, 3);

  // Calculate subject distribution
  const subjectDistribution = safeCategories
    .map((category: any) => ({
      name: category.name,
      value: safeEnrolledCourses.filter((e: any) => e.course?.categoryId === category.id).length,
      color: `hsl(${Math.random() * 360}, 70%, 50%)`
    }))
    .filter((item: any) => item.value > 0);

  // Generate recent activity from enrollments
  const recentActivity = safeEnrolledCourses.slice(0, 4).map((enrollment: any, index: number) => ({
    id: index + 1,
    type: enrollment.completed ? 'completed' : 'progress',
    title: enrollment.completed ? 'Course Completed' : 'Learning Progress',
    description: `${enrollment.completed ? 'Completed' : 'Progress in'} "${enrollment.course?.title || 'Course'}"`,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * (index + 1)).toLocaleDateString(),
    icon: enrollment.completed ? 
      <CheckCircle className="h-6 w-6 text-green-500" /> : 
      <PlayCircle className="h-6 w-6 text-blue-500" />
  }));

  // Calculate achievements
  const achievements = [
    {
      id: 1,
      title: "First Course",
      description: "Complete your first course",
      completed: stats.coursesCompleted >= 1,
      progress: Math.min(100, (stats.coursesCompleted / 1) * 100),
      icon: <Trophy className="h-5 w-5" />
    },
    {
      id: 2,
      title: "Course Creator", 
      description: "Create your first course",
      completed: stats.createdCount >= 1,
      progress: Math.min(100, (stats.createdCount / 1) * 100),
      icon: <FileEdit className="h-5 w-5" />
    },
    {
      id: 3,
      title: "Point Collector",
      description: "Earn 100 points",
      completed: stats.totalPoints >= 100,
      progress: Math.min(100, (stats.totalPoints / 100) * 100),
      icon: <Star className="h-5 w-5" />
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {user.firstName || 'Learner'}!
            </h1>
            <p className="text-gray-600 mt-1">
              Track your learning progress and manage your courses
            </p>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Enrolled Courses</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.enrolledCount}</p>
                </div>
                <BookOpen className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Courses Completed</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.coursesCompleted}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Courses Created</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.createdCount}</p>
                </div>
                <FileEdit className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Points</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalPoints}</p>
                </div>
                <Star className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="courses">My Courses</TabsTrigger>
            <TabsTrigger value="languages">Language Progress</TabsTrigger>
            <TabsTrigger value="manage">Manage Courses</TabsTrigger>
            <TabsTrigger value="notes">Study Materials</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {recentActivity.length > 0 ? (
                    <div className="space-y-4">
                      {recentActivity.map((activity) => (
                        <div key={activity.id} className="flex items-start gap-3">
                          {activity.icon}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">
                              {activity.title}
                            </p>
                            <p className="text-sm text-gray-500">{activity.description}</p>
                            <p className="text-xs text-gray-400 mt-1">{activity.timestamp}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-gray-500 py-8">
                      No recent activity. Start learning to see your progress here!
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Subject Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Learning Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  {subjectDistribution.length > 0 ? (
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={subjectDistribution}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {subjectDistribution.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <p className="text-center text-gray-500 py-8">
                      Enroll in courses to see your learning distribution
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Recommendations */}
            {recommendations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="h-5 w-5" />
                    Recommended Courses
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {recommendations.map((course: any) => (
                      <Card key={course.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <h4 className="font-medium text-gray-900 mb-2">{course.title}</h4>
                          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                            {course.description}
                          </p>
                          <div className="flex items-center justify-between">
                            <Badge variant="outline">{course.estimatedTime || '1-2 hours'}</Badge>
                            <Link href={`/courses/${course.id}`}>
                              <Button size="sm">
                                View Course
                                <ChevronRight className="h-4 w-4 ml-1" />
                              </Button>
                            </Link>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="courses" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Enrolled Courses */}
              <Card>
                <CardHeader>
                  <CardTitle>Enrolled Courses ({safeEnrolledCourses.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  {safeEnrolledCourses.length > 0 ? (
                    <div className="space-y-3">
                      {safeEnrolledCourses.map((enrollment: any) => (
                        <div key={enrollment.id} className="p-3 border rounded-lg">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium">{enrollment.course?.title || 'Course'}</h4>
                            {enrollment.completed ? (
                              <Badge className="bg-green-100 text-green-800">Completed</Badge>
                            ) : (
                              <Badge variant="outline">In Progress</Badge>
                            )}
                          </div>
                          <Progress value={enrollment.progress || 0} className="mb-2" />
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">
                              {enrollment.progress || 0}% complete
                            </span>
                            <Link href={`/courses/${enrollment.courseId}`}>
                              <Button size="sm" variant="outline">Continue</Button>
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500 mb-4">You haven't enrolled in any courses yet</p>
                      <Link href="/courses">
                        <Button>
                          <PlusCircle className="h-4 w-4 mr-2" />
                          Browse Courses
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Created Courses */}
              <Card>
                <CardHeader>
                  <CardTitle>Created Courses ({safeCreatedCourses.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  {safeCreatedCourses.length > 0 ? (
                    <div className="space-y-3">
                      {safeCreatedCourses.slice(0, 5).map((course: any) => (
                        <div key={course.id} className="p-3 border rounded-lg">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium">{course.title}</h4>
                            {course.published ? (
                              <Badge>Published</Badge>
                            ) : (
                              <Badge variant="secondary">Draft</Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{course.enrollmentCount || 0} enrolled</p>
                          <Link href={`/course-editor/${course.id}`}>
                            <Button size="sm" variant="outline">Edit Course</Button>
                          </Link>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <FileEdit className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500 mb-4">You haven't created any courses yet</p>
                      <Link href="/course-editor">
                        <Button>
                          <PlusCircle className="h-4 w-4 mr-2" />
                          Create Course
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="languages">
            <div className="bg-white rounded-lg">
              {user && <LanguageProgressDashboard userId={user.id} />}
            </div>
          </TabsContent>

          <TabsContent value="manage">
            {user && <BulkCourseManager userId={user.id} />}
          </TabsContent>

          <TabsContent value="notes">
            <div className="space-y-6">
              {safeEnrolledCourses.length > 0 ? (
                <div>
                  <h3 className="text-lg font-medium mb-4">Select a course to manage notes and flashcards:</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    {safeEnrolledCourses.map((enrollment: any) => (
                      <Card 
                        key={enrollment.courseId} 
                        className={`cursor-pointer transition-colors ${
                          selectedCourseForNotes === enrollment.courseId ? 'ring-2 ring-blue-500' : ''
                        }`}
                        onClick={() => setSelectedCourseForNotes(enrollment.courseId)}
                      >
                        <CardContent className="p-4">
                          <h4 className="font-medium">{enrollment.course?.title || 'Course'}</h4>
                          <p className="text-sm text-gray-600">{enrollment.progress || 0}% complete</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                  
                  {selectedCourseForNotes && user && (
                    <CourseNotesFlashcards 
                      courseId={selectedCourseForNotes} 
                      userId={user.id} 
                    />
                  )}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">Enroll in courses to create personal study materials</p>
                    <Link href="/courses">
                      <Button>Browse Courses</Button>
                    </Link>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="achievements">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5" />
                  Your Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {achievements.map((achievement) => (
                    <Card key={achievement.id} className={achievement.completed ? 'border-green-200 bg-green-50' : ''}>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <div className={`p-2 rounded-full ${achievement.completed ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                            {achievement.icon}
                          </div>
                          <div>
                            <h4 className="font-medium">{achievement.title}</h4>
                            <p className="text-sm text-gray-600">{achievement.description}</p>
                          </div>
                        </div>
                        <Progress value={achievement.progress} className="mb-2" />
                        <p className="text-xs text-gray-500">{Math.round(achievement.progress)}% complete</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ImprovedDashboard;