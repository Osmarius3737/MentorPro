import { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/components/AuthProvider';
import PathBasedLessonView from '@/components/PathBasedLessonView';
import { Loader2, ArrowLeft, Check, FileText, Lock } from 'lucide-react';

const CourseLessonPath = () => {
  const [matchRoute, params] = useRoute('/courses/:courseId/path');
  const courseId = matchRoute ? parseInt(params.courseId) : null;
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  
  // Fetch course data
  const { data: course, isLoading: isCourseLoading } = useQuery({
    queryKey: ['course', courseId],
    queryFn: async () => {
      if (!courseId) return null;
      const response = await fetch(`/api/courses/${courseId}`);
      if (!response.ok) throw new Error('Failed to fetch course');
      return response.json();
    },
    enabled: !!courseId
  });
  
  // Fetch lessons for the course
  const { data: lessons, isLoading: isLessonsLoading } = useQuery({
    queryKey: ['lessons', courseId],
    queryFn: async () => {
      if (!courseId) return [];
      const response = await fetch(`/api/courses/${courseId}/lessons`);
      if (!response.ok) throw new Error('Failed to fetch lessons');
      return response.json();
    },
    enabled: !!courseId
  });
  
  // Handle lesson selection
  const handleLessonSelect = (lessonId: number) => {
    navigate(`/courses/${courseId}/lessons/${lessonId}`);
  };
  
  // Loading state
  if (isCourseLoading || isLessonsLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          <span>Loading course details...</span>
        </div>
      </div>
    );
  }
  
  // Error state
  if (!course || !lessons) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-2">Course Not Found</h1>
              <p className="text-gray-500 mb-4">
                The course you're looking for doesn't exist or you don't have access to it.
              </p>
              <Button asChild>
                <a href="/courses">Browse Courses</a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  // Add type information to course object to match PathBasedLessonView expectations
  const enhancedCourse = {
    ...course,
    author: {
      id: course.authorId,
      displayName: course.authorName || 'Instructor',
      avatar: course.authorAvatar,
    }
  };
  
  // Add additional information to lessons
  const enhancedLessons = lessons.map((lesson: any) => {
    // Determine lesson type based on content (simple guess for demo)
    let type = 'text';
    if (lesson.content) {
      if (lesson.content.videoUrl) type = 'video';
      else if (lesson.content.quiz) type = 'quiz';
      else if (lesson.content.code) type = 'code';
      else if (lesson.content.image) type = 'image';
      else if (lesson.content.interactive) type = 'interactive';
    }
    
    return {
      ...lesson,
      type,
      duration: lesson.duration || Math.floor(Math.random() * 30) + 15, // Random duration for demo
      description: lesson.description || `Learn about ${lesson.title}`,
    };
  });
  
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Course Path</h1>
          <p className="text-gray-500">
            {course.title}
          </p>
        </div>
        <Button variant="outline" asChild>
          <a href={`/courses/${courseId}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Course
          </a>
        </Button>
      </div>
      
      <div className="mb-8">
        <PathBasedLessonView 
          courseId={courseId || 0}
          lessons={enhancedLessons}
          course={enhancedCourse}
          onLessonSelect={handleLessonSelect}
        />
      </div>
      
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>About Learning Paths</CardTitle>
          <CardDescription>
            Learning paths help you understand the structure and progression of your course
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="h-6 w-6 flex-shrink-0 rounded-full bg-green-100 border-2 border-green-500 flex items-center justify-center">
                <Check className="h-3 w-3 text-green-600" />
              </div>
              <div>
                <h3 className="font-medium">Completed Lessons</h3>
                <p className="text-gray-600 text-sm">
                  Lessons you've already finished are marked with a green checkmark.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="h-6 w-6 flex-shrink-0 rounded-full bg-blue-100 border-2 border-blue-500 flex items-center justify-center">
                <FileText className="h-3 w-3 text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium">Current Lesson</h3>
                <p className="text-gray-600 text-sm">
                  Your current position in the course is highlighted with a blue indicator.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="h-6 w-6 flex-shrink-0 rounded-full bg-gray-100 border-2 border-gray-300 flex items-center justify-center">
                <Lock className="h-3 w-3 text-gray-400" />
              </div>
              <div>
                <h3 className="font-medium">Locked Lessons</h3>
                <p className="text-gray-600 text-sm">
                  Some lessons may be locked until you complete prerequisite lessons.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CourseLessonPath;