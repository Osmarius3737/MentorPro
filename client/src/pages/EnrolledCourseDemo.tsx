import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  BookOpen, 
  Languages, 
  Star,
  Trophy,
  Flame,
  Brain,
  RotateCcw,
  TrendingUp,
  Users,
  CheckCircle2,
  PlayCircle
} from 'lucide-react';

const EnrolledCourseDemo = () => {
  // Mock enrolled course data for demonstration
  const enrolledCourses = [
    {
      id: 45,
      title: "Persian Basics",
      description: "Learn fundamental Persian language skills",
      theme: "language",
      progress: 65,
      thumbnail: null,
      stats: {
        currentStreak: 12,
        completedLessons: 8,
        knownWords: 245,
        nextReview: 5
      }
    },
    {
      id: 46,
      title: "Advanced French Conversation",
      description: "Master advanced French speaking and listening",
      theme: "language",
      progress: 43,
      thumbnail: null,
      stats: {
        currentStreak: 7,
        completedLessons: 12,
        knownWords: 487,
        nextReview: 8
      }
    }
  ];

  const features = [
    {
      icon: <PlayCircle className="h-6 w-6 text-emerald-600" />,
      title: "Full Lesson Access",
      description: "Start from lesson 1 and progress through the entire course"
    },
    {
      icon: <TrendingUp className="h-6 w-6 text-teal-600" />,
      title: "Progress Tracking",
      description: "Save progress in lessons and quizzes with detailed statistics"
    },
    {
      icon: <RotateCcw className="h-6 w-6 text-orange-600" />,
      title: "Spaced Repetition",
      description: "Smart review system using Leitner algorithm for optimal retention"
    },
    {
      icon: <Brain className="h-6 w-6 text-purple-600" />,
      title: "Vocabulary Tracking",
      description: "Automatic tracking of known words and words being learned"
    },
    {
      icon: <Trophy className="h-6 w-6 text-yellow-600" />,
      title: "Achievements & Badges",
      description: "Earn achievements and track study streaks"
    },
    {
      icon: <Star className="h-6 w-6 text-blue-600" />,
      title: "Course Reviews",
      description: "Rate courses and provide feedback to authors"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-slate-900 mb-4">
              Enhanced Language Learning Experience
            </h1>
            <p className="text-xl text-slate-600 mb-6">
              Full access to interactive language courses with advanced learning features
            </p>
            <div className="flex justify-center gap-4">
              <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 px-4 py-2">
                <Languages className="h-4 w-4 mr-2" />
                Language Learning Platform
              </Badge>
              <Badge variant="secondary" className="bg-teal-100 text-teal-700 px-4 py-2">
                <Users className="h-4 w-4 mr-2" />
                Enrolled Users Only
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Features Grid */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">
            Exclusive Features for Enrolled Students
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="border-slate-200 hover:border-emerald-300 transition-colors">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    {feature.icon}
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Sample Enrolled Courses */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">
            Your Enrolled Courses
          </h2>
          <div className="grid lg:grid-cols-2 gap-6">
            {enrolledCourses.map((course) => (
              <Card key={course.id} className="border-emerald-200 hover:border-emerald-300 transition-colors">
                <CardHeader>
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center">
                      <Languages className="h-8 w-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-xl">{course.title}</CardTitle>
                      <p className="text-slate-600 mt-1">{course.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div 
                            className="h-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300"
                            style={{ width: `${course.progress}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-emerald-600 whitespace-nowrap">
                          {course.progress}%
                        </span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-orange-600 mb-1">
                        <Flame className="h-4 w-4" />
                        <span className="text-lg font-bold">{course.stats.currentStreak}</span>
                      </div>
                      <span className="text-xs text-slate-600">Day Streak</span>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-emerald-600 mb-1">
                        <CheckCircle2 className="h-4 w-4" />
                        <span className="text-lg font-bold">{course.stats.completedLessons}</span>
                      </div>
                      <span className="text-xs text-slate-600">Lessons</span>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-teal-600 mb-1">
                        <Brain className="h-4 w-4" />
                        <span className="text-lg font-bold">{course.stats.knownWords}</span>
                      </div>
                      <span className="text-xs text-slate-600">Known Words</span>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-purple-600 mb-1">
                        <RotateCcw className="h-4 w-4" />
                        <span className="text-lg font-bold">{course.stats.nextReview}</span>
                      </div>
                      <span className="text-xs text-slate-600">Due Review</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/enrolled-language-courses/${course.id}`}>
                      <Button className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600">
                        <PlayCircle className="h-4 w-4 mr-2" />
                        Continue Learning
                      </Button>
                    </Link>
                    <Button variant="outline" size="sm">
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Dashboard Features Preview */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">
            Comprehensive Learning Dashboard
          </h2>
          <p className="text-lg text-slate-600 mb-8">
            Track your progress across all enrolled courses with detailed analytics and personalized learning paths
          </p>
          
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card className="text-center p-6">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <RotateCcw className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Smart Reviews</h3>
              <p className="text-slate-600">Spaced repetition system adapts to your learning pace</p>
            </Card>
            
            <Card className="text-center p-6">
              <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Progress Analytics</h3>
              <p className="text-slate-600">Detailed statistics and learning insights</p>
            </Card>
            
            <Card className="text-center p-6">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Achievements</h3>
              <p className="text-slate-600">Earn badges and maintain study streaks</p>
            </Card>
          </div>

          <div className="flex justify-center gap-4">
            <Link href="/dashboard">
              <Button size="lg" className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600">
                <BookOpen className="h-5 w-5 mr-2" />
                Go to Dashboard
              </Button>
            </Link>
            <Link href="/language-courses/45">
              <Button size="lg" variant="outline">
                <Languages className="h-5 w-5 mr-2" />
                Try Demo Course
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnrolledCourseDemo;