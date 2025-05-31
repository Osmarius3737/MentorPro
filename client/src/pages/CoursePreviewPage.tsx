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
  icon?: string;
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

          {/* Course Info Header */}
          <div className="text-center mb-8">
            <h1 className="text-5xl font-bold text-gray-800 mb-3">
              {course.title}
            </h1>
            <div className="flex items-center justify-center space-x-6 text-lg text-gray-600 mb-2">
              <span>{lessonCount} lesson{lessonCount !== 1 ? 's' : ''}</span>
              {lessonCount > 0 && (
                <>
                  <span>•</span>
                  <span>{estimatedDuration} min</span>
                </>
              )}
            </div>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              {course.description}
            </p>
          </div>

          {/* Main Learning Path */}
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-2xl">
            <CardHeader className="text-center pb-8">
              <CardTitle className="text-4xl font-bold text-gray-800 mb-3">
                📚 Learn by doing
              </CardTitle>
              <p className="text-xl text-gray-600">
                Tap a circle to begin!
              </p>
            </CardHeader>
            
            <CardContent className="px-8 pb-12">
              {lessonsLoading ? (
                <div className="flex justify-center items-center space-x-4 mb-12">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex flex-col items-center space-y-2">
                      <Skeleton className="w-16 h-16 rounded-full" />
                      <Skeleton className="w-12 h-4" />
                    </div>
                  ))}
                </div>
              ) : lessonCount === 0 ? (
                <div className="text-center py-20">
                  <div className="text-8xl mb-6">🎓</div>
                  <h3 className="text-3xl font-bold text-gray-700 mb-4">
                    Coming Soon
                  </h3>
                  <p className="text-gray-500 text-xl">
                    This course is being prepared. Lessons will appear here soon!
                  </p>
                </div>
              ) : (
                <>
                  {/* Path-based Lesson Layout */}
                  <div className="flex flex-wrap justify-center items-center gap-4 mb-16">
                    {lessons
                      .sort((a: Lesson, b: Lesson) => a.lessonOrder - b.lessonOrder)
                      .map((lesson: Lesson, index: number) => {
                        const status = getLessonStatus(index, lessons.length);
                        const isLast = index === lessons.length - 1;
                        
                        return (
                          <div key={lesson.id} className="flex items-center">
                            {/* Lesson Circle */}
                            <div className="flex flex-col items-center space-y-4 relative">
                              <div className="relative">
                                <CircleButton
                                  status={status}
                                  onClick={() => handleLessonClick(lesson.id, status)}
                                  className="w-24 h-24 text-xl relative z-10"
                                  icon={lesson.icon}
                                >
                                  {status === 'completed' ? '✓' : index + 1}
                                </CircleButton>
                                
                                {/* Status Badge */}
                                <div className="absolute -top-1 -right-1 z-20">
                                  {status === 'completed' && (
                                    <div className="w-7 h-7 bg-gradient-to-br from-emerald-400 to-green-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                                      <span className="text-white text-xs font-bold">✓</span>
                                    </div>
                                  )}
                                  {status === 'inProgress' && (
                                    <div className="w-7 h-7 bg-gradient-to-br from-orange-400 to-yellow-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white animate-pulse">
                                      <span className="text-white text-xs font-bold">!</span>
                                    </div>
                                  )}
                                  {status === 'locked' && (
                                    <div className="w-7 h-7 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                                      <span className="text-white text-xs">🔒</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                              
                              <div className="text-center max-w-24">
                                <span className="text-sm font-bold text-gray-800 capitalize leading-tight block mb-1 tracking-wide">
                                  {lesson.title}
                                </span>
                                <div className="flex items-center justify-center space-x-1 text-xs text-gray-500">
                                  <span>⏱️</span>
                                  <span>10 min</span>
                                </div>
                                {/* Progress stars */}
                                <div className="flex justify-center mt-1 space-x-1">
                                  {[1, 2, 3].map((star) => (
                                    <span 
                                      key={star}
                                      className={`text-xs ${
                                        status === 'completed' ? 'text-yellow-400' : 
                                        status === 'inProgress' && star <= 1 ? 'text-yellow-400' : 
                                        'text-gray-300'
                                      }`}
                                    >
                                      ⭐
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                            
                            {/* Enhanced Connection Line */}
                            {!isLast && (
                              <div className="w-12 h-2 bg-gray-200 mx-3 relative rounded-full overflow-hidden">
                                <div 
                                  className={`h-full transition-all duration-700 ease-out rounded-full ${
                                    status === 'completed' 
                                      ? 'bg-gradient-to-r from-green-400 to-emerald-500 w-full shadow-sm' 
                                      : 'bg-gray-200 w-0'
                                  }`}
                                ></div>
                                {/* Connection dots */}
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <div className={`w-1 h-1 rounded-full ${
                                    status === 'completed' ? 'bg-white' : 'bg-gray-400'
                                  }`}></div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>

                  {/* Enhanced CTA Button */}
                  <div className="text-center">
                    <Button 
                      size="lg" 
                      onClick={handleStartCourse}
                      className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-12 py-6 text-xl font-bold shadow-xl rounded-full transform hover:scale-105 transition-all duration-200"
                    >
                      🎯 Let's Begin!
                    </Button>
                    <p className="text-sm text-gray-500 mt-3">+10 XP per lesson completed</p>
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