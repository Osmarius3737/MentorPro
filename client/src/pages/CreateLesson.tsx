import React, { useState } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import PixelRPGLessonEditor from '@/components/PixelRPGLessonEditor';
import GalaxyLessonEditor from '@/components/GalaxyLessonEditor';
import DNALessonEditor from '@/components/DNALessonEditor';
import StandardLessonEditor from '@/components/StandardLessonEditor';
import LanguageLessonEditor from '@/components/LanguageLessonEditor';
import EnhancedLanguageLessonEditor from '@/components/EnhancedLanguageLessonEditor';
import AnalogicalLanguageLessonEditor from '@/components/AnalogicalLanguageLessonEditor';
import { useAuth } from '@/components/AuthProvider';

interface Course {
  id: number;
  title: string;
  description: string;
  categoryId: number;
  lessonTheme?: string;
}

interface Lesson {
  id: number;
  courseId: number;
  title: string;
  content: any;
  order: number;
  biome?: string;
}

export default function CreateLesson() {
  const [matchRoute, params] = useRoute('/courses/:courseId/edit-lesson/:lessonId?');
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();

  const courseId = matchRoute ? parseInt(params.courseId) : null;
  const lessonId = matchRoute && params.lessonId ? parseInt(params.lessonId) : null;

  // Fetch course to determine theme
  const { data: course, isLoading: courseLoading } = useQuery<Course>({
    queryKey: [`/api/courses/${courseId}`],
    enabled: !!courseId && isAuthenticated,
  });

  // Fetch lesson if editing
  const { data: lesson, isLoading: lessonLoading } = useQuery<Lesson>({
    queryKey: [`/api/lessons/${lessonId}`],
    enabled: !!lessonId && isAuthenticated,
  });

  // Fetch course lessons for ordering
  const { data: courseLessons = [] } = useQuery<Lesson[]>({
    queryKey: [`/api/courses/${courseId}/lessons`],
    enabled: !!courseId && isAuthenticated,
  });

  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const handleSave = () => {
    if (courseId) {
      navigate(`/courses/${courseId}/edit`);
    } else {
      navigate('/courses');
    }
  };

  const handleCancel = () => {
    if (courseId) {
      navigate(`/courses/${courseId}/edit`);
    } else {
      navigate('/courses');
    }
  };

  if (!matchRoute || !courseId) {
    navigate('/courses');
    return null;
  }

  if (courseLoading || lessonLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="animate-pulse text-center">
          <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading lesson editor...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    toast({
      title: "Course Not Found",
      description: "The course you're trying to edit doesn't exist.",
      variant: "destructive",
    });
    navigate('/courses');
    return null;
  }

  // Determine which editor to use based on course theme
  console.log('🎯 CreateLesson Debug:', {
    courseId,
    courseTitle: course.title,
    lessonTheme: course.lessonTheme,
    themeType: typeof course.lessonTheme,
    isLanguageLearning: course.lessonTheme === 'language-learning'
  });
  
  switch (course.lessonTheme) {
    case 'pixel-rpg':
    case 'pixelrpg':
      return (
        <PixelRPGLessonEditor
          courseId={courseId}
          lesson={lesson}
          lessonOrder={courseLessons.length + 1}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      );
    
    case 'galaxy':
      return (
        <GalaxyLessonEditor
          courseId={courseId}
          lesson={lesson}
          lessonOrder={courseLessons.length + 1}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      );
    
    case 'dna':
      return (
        <DNALessonEditor
          courseId={courseId}
          lesson={lesson}
          lessonOrder={courseLessons.length + 1}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      );
    
    case 'language':
      return (
        <EnhancedLanguageLessonEditor
          courseId={courseId}
          lesson={lesson}
          lessonOrder={courseLessons.length + 1}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      );
    
    case 'language-learning':
      console.log('🌍 Loading AnalogicalLanguageLessonEditor for language-learning theme!');
      alert('SUCCESS! Loading themed language lesson editor for: ' + course.title);
      return (
        <AnalogicalLanguageLessonEditor
          courseId={courseId}
          lessonId={lessonId || undefined}
          lesson={lesson}
          onSave={async (lessonData) => {
            try {
              await handleSave(lessonData);
            } catch (error) {
              console.error('Error saving lesson:', error);
            }
          }}
          onCancel={handleCancel}
        />
      );
    
    default:
      // Use standard lesson editor for other themes
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
          <div className="container mx-auto px-6 py-8">
            <StandardLessonEditor
              courseId={courseId}
              lesson={lesson}
              lessonOrder={courseLessons.length + 1}
              onSave={handleSave}
              onCancel={handleCancel}
            />
          </div>
        </div>
      );
  }
}