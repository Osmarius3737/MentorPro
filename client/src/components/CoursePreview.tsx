import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CircleButton } from './CircleButton';
import { BookOpen, Clock, User } from 'lucide-react';
import { useLocation } from 'wouter';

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
  courseCount: number;
}

interface CoursePreviewProps {
  course: Course;
  showLessonPreview?: boolean;
}

type LessonStatus = 'locked' | 'inProgress' | 'completed';

function getLessonStatus(index: number, totalLessons: number): LessonStatus {
  if (index === 0) return 'inProgress';
  if (index < Math.floor(totalLessons * 0.3)) return 'completed';
  return 'locked';
}

export function CoursePreview({ course, showLessonPreview = true }: CoursePreviewProps) {
  const [, setLocation] = useLocation();

  const { data: category } = useQuery({
    queryKey: ['/api/categories', course.categoryId],
    queryFn: () => fetch(`/api/categories/${course.categoryId}`).then(res => res.json()),
  });

  const { data: lessons } = useQuery({
    queryKey: ['/api/courses', course.id, 'lessons'],
    queryFn: () => fetch(`/api/courses/${course.id}/lessons`).then(res => res.json()),
    enabled: showLessonPreview,
  });

  const handleEnrollClick = () => {
    setLocation(`/course/${course.id}`);
  };

  const lessonCount = lessons?.length || 0;
  const estimatedDuration = lessonCount * 10; // 10 minutes per lesson

  return (
    <Card className="w-full max-w-2xl mx-auto hover:shadow-lg transition-shadow duration-200 bg-gradient-to-br from-white to-blue-50 border-0 shadow-md">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-2xl font-bold text-gray-800 mb-2">
              {course.title}
            </CardTitle>
            <CardDescription className="text-gray-600 text-base leading-relaxed">
              {course.description}
            </CardDescription>
          </div>
          {course.lessonTheme && course.lessonTheme !== 'standard' && (
            <Badge variant="secondary" className="ml-4 bg-purple-100 text-purple-700">
              {course.lessonTheme}
            </Badge>
          )}
        </div>

        <div className="flex items-center space-x-4 mt-4 text-sm text-gray-500">
          {category && (
            <div className="flex items-center space-x-1">
              <BookOpen className="w-4 h-4" />
              <span>{category.name}</span>
            </div>
          )}
          {lessonCount > 0 && (
            <>
              <div className="flex items-center space-x-1">
                <Clock className="w-4 h-4" />
                <span>{estimatedDuration} min</span>
              </div>
              <div className="flex items-center space-x-1">
                <User className="w-4 h-4" />
                <span>{lessonCount} lesson{lessonCount !== 1 ? 's' : ''}</span>
              </div>
            </>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {showLessonPreview && lessons && lessons.length > 0 && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Lesson Progress</h4>
            <div className="flex flex-wrap gap-3 justify-center">
              {lessons
                .sort((a: any, b: any) => a.lessonOrder - b.lessonOrder)
                .slice(0, 8) // Show first 8 lessons
                .map((lesson: any, index: number) => {
                  const status = getLessonStatus(index, lessons.length);
                  return (
                    <CircleButton
                      key={lesson.id}
                      status={status}
                      className="w-12 h-12 text-sm"
                    >
                      {index + 1}
                    </CircleButton>
                  );
                })}
              {lessons.length > 8 && (
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 text-sm">
                  +{lessons.length - 8}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <Button 
            onClick={handleEnrollClick}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
          >
            {lessonCount > 0 ? 'Start Learning' : 'View Course'}
          </Button>
          
          {lessonCount === 0 && (
            <Badge variant="outline" className="flex items-center px-3 text-orange-600 border-orange-200">
              Coming Soon
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}