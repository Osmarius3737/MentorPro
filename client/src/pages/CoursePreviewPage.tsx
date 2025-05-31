import { useQuery } from '@tanstack/react-query';
import { useParams, useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { CircleButton } from '@/components/CircleButton';
import { BookOpen, Clock, User, ArrowLeft, Play, Star } from 'lucide-react';

interface Course {
  id: number;
  title: string;
  description: string;
  categoryId: number;
  authorId: string;
  published: boolean;
  lessonTheme: string;
  createdAt: string;
}

interface Category {
  id: number;
  name: string;
  description: string;
}

interface Lesson {
  id: number;
  title: string;
  courseId: number;
  lessonOrder: number;
  content: any;
}

type LessonStatus = 'locked' | 'inProgress' | 'completed';

function getLessonStatus(index: number, totalLessons: number): LessonStatus {
  // First lesson is always available
  if (index === 0) return 'inProgress';
  // Show some completed lessons for demo
  if (index < Math.floor(totalLessons * 0.3)) return 'completed';
  return 'locked';
}

export default function CoursePreviewPage() {
  const { id } = useParams();
  const [, setLocation] = useLocation();

  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ['/api/courses', id],
    queryFn: () => fetch(`/api/courses/${id}`).then(res => res.json()),
  });

  const { data: category } = useQuery({
    queryKey: ['/api/categories', course?.categoryId],
    queryFn: () => fetch(`/api/categories/${course.categoryId}`).then(res => res.json()),
    enabled: !!course?.categoryId,
  });

  const { data: lessons, isLoading: lessonsLoading } = useQuery({
    queryKey: ['/api/courses', id, 'lessons'],
    queryFn: () => fetch(`/api/courses/${id}/lessons`).then(res => res.json()),
    enabled: !!id,
  });

  const handleLessonClick = (lessonId: number, status: LessonStatus) => {
    if (status !== 'locked') {
      setLocation(`/lesson/${lessonId}`);
    }
  };

  const handleStartCourse = () => {
    if (lessons && lessons.length > 0) {
      setLocation(`/lesson/${lessons[0].id}`);
    }
  };

  if (courseLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto space-y-6">
            <Skeleton className="h-12 w-64" />
            <Skeleton className="h-64 w-full" />
            <div className="grid grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-16 rounded-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="text-center py-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Course Not Found</h2>
            <p className="text-gray-600 mb-4">The course you're looking for doesn't exist.</p>
            <Button onClick={() => setLocation('/courses')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Courses
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const lessonCount = lessons?.length || 0;
  const estimatedDuration = lessonCount * 10;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto">
          
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <Button 
              variant="ghost" 
              onClick={() => setLocation('/courses')}
              className="text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Courses
            </Button>
            
            <div className="flex items-center space-x-2">
              {category && (
                <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                  {category.name}
                </Badge>
              )}
              {course.lessonTheme && course.lessonTheme !== 'standard' && (
                <Badge variant="outline" className="border-purple-200 text-purple-700">
                  {course.lessonTheme}
                </Badge>
              )}
            </div>
          </div>

          {/* Course Info Card */}
          <Card className="mb-8 bg-white/70 backdrop-blur-sm border-0 shadow-xl">
            <CardHeader className="text-center pb-6">
              <CardTitle className="text-4xl font-bold text-gray-800 mb-4">
                {course.title}
              </CardTitle>
              <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
                {course.description}
              </p>
              
              <div className="flex items-center justify-center space-x-8 mt-6 text-sm text-gray-500">
                <div className="flex items-center space-x-2">
                  <BookOpen className="w-5 h-5" />
                  <span>{lessonCount} lesson{lessonCount !== 1 ? 's' : ''}</span>
                </div>
                {lessonCount > 0 && (
                  <div className="flex items-center space-x-2">
                    <Clock className="w-5 h-5" />
                    <span>{estimatedDuration} min</span>
                  </div>
                )}
                <div className="flex items-center space-x-2">
                  <User className="w-5 h-5" />
                  <span>All levels</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  <span>New course</span>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Lesson Map - Duolingo Style */}
          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-xl">
            <CardHeader className="text-center pb-6">
              <CardTitle className="text-2xl font-bold text-gray-800 mb-2">
                Learn by doing
              </CardTitle>
              <p className="text-gray-600">
                Tap the circles to start your learning journey
              </p>
            </CardHeader>
            
            <CardContent className="px-8 pb-8">
              {lessonsLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-8 justify-items-center">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <Skeleton key={i} className="w-16 h-16 rounded-full" />
                  ))}
                </div>
              ) : lessonCount === 0 ? (
                <div className="text-center py-16">
                  <div className="text-6xl mb-6">🎓</div>
                  <h3 className="text-2xl font-bold text-gray-700 mb-3">
                    Coming Soon
                  </h3>
                  <p className="text-gray-500 text-lg">
                    This course is being prepared. Lessons will appear here soon!
                  </p>
                </div>
              ) : (
                <>
                  {/* Lesson Circles */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-10 justify-items-center mb-12">
                    {lessons
                      .sort((a: Lesson, b: Lesson) => a.lessonOrder - b.lessonOrder)
                      .map((lesson: Lesson, index: number) => {
                        const status = getLessonStatus(index, lessons.length);
                        return (
                          <div key={lesson.id} className="flex flex-col items-center space-y-3">
                            <CircleButton
                              status={status}
                              onClick={() => handleLessonClick(lesson.id, status)}
                              className="w-20 h-20 text-xl shadow-lg"
                            >
                              {index + 1}
                            </CircleButton>
                            <span className="text-sm font-medium text-gray-700 text-center max-w-24 leading-tight">
                              {lesson.title}
                            </span>
                          </div>
                        );
                      })}
                  </div>

                  {/* Legend */}
                  <div className="flex justify-center space-x-12 text-sm mb-8">
                    <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 rounded-full bg-green-500"></div>
                      <span className="text-gray-600 font-medium">Completed</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 rounded-full bg-yellow-400 animate-pulse"></div>
                      <span className="text-gray-600 font-medium">Ready to learn</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 rounded-full bg-gray-300"></div>
                      <span className="text-gray-600 font-medium">Locked</span>
                    </div>
                  </div>

                  {/* Start Button */}
                  <div className="text-center">
                    <Button 
                      size="lg" 
                      onClick={handleStartCourse}
                      className="bg-green-500 hover:bg-green-600 text-white px-8 py-4 text-lg font-semibold shadow-lg"
                    >
                      <Play className="w-5 h-5 mr-2" />
                      Start Learning
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}