import { useQuery } from '@tanstack/react-query';
import { CircleButton } from './CircleButton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useLocation } from 'wouter';

interface Lesson {
  id: number;
  title: string;
  courseId: number;
  lessonOrder: number;
  content: any;
}

interface LessonMapProps {
  courseId: number;
  courseName: string;
}

type LessonStatus = 'locked' | 'inProgress' | 'completed';

function getLessonStatus(index: number, totalLessons: number): LessonStatus {
  // For demo purposes - first lesson is in progress, rest are locked
  // In real app, this would be based on user progress data
  if (index === 0) return 'inProgress';
  if (index < Math.floor(totalLessons * 0.3)) return 'completed';
  return 'locked';
}

export function LessonMap({ courseId, courseName }: LessonMapProps) {
  const [, setLocation] = useLocation();
  
  const { data: lessons, isLoading, error } = useQuery({
    queryKey: ['/api/courses', courseId, 'lessons'],
    queryFn: () => fetch(`/api/courses/${courseId}/lessons`).then(res => res.json()),
  });

  const handleLessonClick = (lessonId: number, status: LessonStatus) => {
    if (status !== 'locked') {
      setLocation(`/lesson/${lessonId}`);
    }
  };

  if (isLoading) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">
            <Skeleton className="h-8 w-64 mx-auto" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 justify-items-center">
            {Array.from({ length: 12 }).map((_, i) => (
              <Skeleton key={i} className="w-16 h-16 rounded-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !lessons) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardContent className="text-center py-8">
          <p className="text-gray-600">No lessons found for this course.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-4xl mx-auto bg-gradient-to-br from-blue-50 to-indigo-50 border-0 shadow-lg">
      <CardHeader className="text-center pb-6">
        <CardTitle className="text-3xl font-bold text-gray-800 mb-2">
          {courseName}
        </CardTitle>
        <p className="text-gray-600">
          {lessons.length} lesson{lessons.length !== 1 ? 's' : ''} • Tap circles to navigate
        </p>
      </CardHeader>
      
      <CardContent className="px-8 pb-8">
        {lessons.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No lessons yet
            </h3>
            <p className="text-gray-500">
              Lessons will appear here once they're added to this course.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-8 justify-items-center">
            {lessons
              .sort((a: Lesson, b: Lesson) => a.lessonOrder - b.lessonOrder)
              .map((lesson: Lesson, index: number) => {
                const status = getLessonStatus(index, lessons.length);
                return (
                  <div key={lesson.id} className="flex flex-col items-center space-y-2">
                    <CircleButton
                      status={status}
                      onClick={() => handleLessonClick(lesson.id, status)}
                    >
                      {index + 1}
                    </CircleButton>
                    <span className="text-sm text-gray-700 text-center max-w-20 truncate">
                      {lesson.title}
                    </span>
                  </div>
                );
              })}
          </div>
        )}

        {lessons.length > 0 && (
          <div className="mt-8 flex justify-center space-x-8 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-green-500"></div>
              <span className="text-gray-600">Completed</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-yellow-400 animate-pulse"></div>
              <span className="text-gray-600">In Progress</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-gray-300"></div>
              <span className="text-gray-600">Locked</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}