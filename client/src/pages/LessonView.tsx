import { useQuery } from '@tanstack/react-query';
import { useParams, useLocation } from 'wouter';
import { LessonReader } from '@/components/LessonReader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, BookOpen, Users, Clock } from 'lucide-react';
import { Link } from 'wouter';

interface Lesson {
  id: number;
  courseId: number;
  title: string;
  content: {
    type: 'lesson';
    lessonText: string;
    vocabulary: Array<{
      word: string;
      translation: string;
      definition: string;
      audioUrl?: string;
    }>;
    targetWords: string[];
    comprehensionQuestions: Array<{
      question: string;
      options: string[];
      correctAnswer: number;
    }>;
    difficulty: string;
    wordCount: number;
    estimatedReadingTime: number;
  };
  order: number;
  createdAt: string;
  updatedAt: string;
}

interface Course {
  id: number;
  title: string;
  description: string;
  hashtags: string[];
  authorId: string;
  published: boolean;
  lessonTheme: string;
  price: number;
  estimatedTime: string;
  thumbnail: string;
  enrollmentCount: number;
  rating: number;
  categoryId: number;
  createdAt: string;
  updatedAt: string;
}

export default function LessonView() {
  const { lessonId } = useParams();
  const [, navigate] = useLocation();

  // Fetch lesson data
  const { data: lesson, isLoading: lessonLoading, error: lessonError } = useQuery<Lesson>({
    queryKey: ['/api/lessons', lessonId],
    enabled: !!lessonId,
  });

  // Fetch course data when lesson is loaded
  const { data: course, isLoading: courseLoading } = useQuery<Course>({
    queryKey: ['/api/courses', lesson?.courseId],
    enabled: !!lesson?.courseId,
  });

  // Fetch all lessons for navigation
  const { data: allLessons } = useQuery<Lesson[]>({
    queryKey: ['/api/courses', lesson?.courseId, 'lessons'],
    enabled: !!lesson?.courseId,
  });

  if (lessonLoading || courseLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="h-64 bg-muted rounded"></div>
            <div className="h-48 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (lessonError || !lesson) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Card>
            <CardContent className="text-center py-8">
              <h2 className="text-xl font-semibold text-muted-foreground mb-4">Lesson Not Found</h2>
              <p className="text-muted-foreground mb-4">
                The lesson you're looking for doesn't exist or has been removed.
              </p>
              <Button asChild>
                <Link href="/">Back to Home</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Check if this is a lesson course (comprehensible input type)
  const isLessonCourse = lesson.content.type === 'lesson' && lesson.content.lessonText;

  if (!isLessonCourse) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Card>
            <CardContent className="text-center py-8">
              <h2 className="text-xl font-semibold text-muted-foreground mb-4">Not a Lesson Course</h2>
              <p className="text-muted-foreground mb-4">
                This content is not a comprehensible input lesson course.
              </p>
              <Button asChild>
                <Link href={`/courses/${lesson.courseId}`}>View Course</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const currentLessonIndex = allLessons?.findIndex(l => l.id === lesson.id) ?? -1;
  const nextLesson = allLessons && currentLessonIndex < allLessons.length - 1 ? allLessons[currentLessonIndex + 1] : null;
  const prevLesson = allLessons && currentLessonIndex > 0 ? allLessons[currentLessonIndex - 1] : null;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Navigation Header */}
        <div className="mb-6">
          <Button variant="ghost" asChild className="mb-4">
            <Link href={course ? `/courses/${course.id}` : '/'}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to {course?.title || 'Course'}
            </Link>
          </Button>

          {course && (
            <div className="flex items-center gap-4 mb-4">
              <div className="flex-1">
                <h1 className="text-2xl font-bold mb-2">{course.title}</h1>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <BookOpen className="w-4 h-4" />
                    <span>{allLessons?.length || 0} lessons</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span>{course.enrollmentCount} enrolled</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{course.estimatedTime}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {course.hashtags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Lesson Navigation */}
          {allLessons && allLessons.length > 1 && (
            <div className="flex items-center justify-between bg-muted/50 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  Lesson {currentLessonIndex + 1} of {allLessons.length}
                </span>
              </div>
              <div className="flex gap-2">
                {prevLesson && (
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/lessons/${prevLesson.id}`}>
                      Previous
                    </Link>
                  </Button>
                )}
                {nextLesson && (
                  <Button size="sm" asChild>
                    <Link href={`/lessons/${nextLesson.id}`}>
                      Next Lesson
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Lesson Reader Component */}
        <LessonReader lesson={lesson} courseId={lesson.courseId} />

        {/* Lesson Navigation Footer */}
        {allLessons && allLessons.length > 1 && (
          <div className="mt-8 pt-6 border-t">
            <div className="flex justify-between items-center">
              <div>
                {prevLesson && (
                  <Button variant="outline" asChild>
                    <Link href={`/lessons/${prevLesson.id}`}>
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      {prevLesson.title}
                    </Link>
                  </Button>
                )}
              </div>
              <div>
                {nextLesson && (
                  <Button asChild>
                    <Link href={`/lessons/${nextLesson.id}`}>
                      {nextLesson.title}
                      <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* All Lessons Overview */}
        {allLessons && allLessons.length > 1 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>All Lessons in This Course</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {allLessons.map((lessonItem, index) => (
                  <div
                    key={lessonItem.id}
                    className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                      lessonItem.id === lesson.id
                        ? 'bg-primary/10 border border-primary/20'
                        : 'hover:bg-muted/50'
                    }`}
                  >
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium">{lessonItem.title}</h4>
                      {lessonItem.content.type === 'lesson' && (
                        <p className="text-sm text-muted-foreground">
                          {lessonItem.content.wordCount} words • {lessonItem.content.estimatedReadingTime} min • {lessonItem.content.difficulty}
                        </p>
                      )}
                    </div>
                    {lessonItem.id !== lesson.id && (
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/lessons/${lessonItem.id}`}>
                          View
                        </Link>
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}