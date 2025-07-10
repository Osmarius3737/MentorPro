import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import CourseCreationWizard from '@/components/CourseCreationWizard';
import PixelRPGCourseEditor from '@/components/PixelRPGCourseEditor';
import GalaxyCourseEditor from '@/components/GalaxyCourseEditor';
import DNACourseEditor from '@/components/DNACourseEditor';
import LanguageLearningCourseEditor from '@/components/LanguageLearningCourseEditor';
import { useAuth } from '@/components/AuthProvider';

interface CourseData {
  title: string;
  description: string;
  hashtags: string[];
  lessonTheme: string;
}

export default function CreateCourse() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const [showWizard, setShowWizard] = useState(true);
  const [courseData, setCourseData] = useState<CourseData | null>(null);
  const [createdCourse, setCreatedCourse] = useState(null);

  // Remove categories query since we use hashtags now

  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const handleWizardComplete = async (data: CourseData) => {
    try {
      // Create the initial course
      const coursePayload = {
        title: data.title,
        description: data.description,
        hashtags: data.hashtags,
        lessonTheme: data.lessonTheme,
        published: false,
        authorId: user?.id
      };

      console.log('🚀 Creating course with payload:', coursePayload);
      
      const response = await apiRequest('POST', '/api/courses', coursePayload);
      const result = await response.json();
      
      console.log('📦 Server response:', result);
      
      // Extract the course from the response structure
      const newCourse = result.success ? result.course : result;
      
      console.log('🎯 Final course object:', newCourse);
      console.log('🎨 Theme in final course:', newCourse.lessonTheme);

      setCourseData(data);
      setCreatedCourse(newCourse);
      setShowWizard(false);

      toast({
        title: "Course Created",
        description: `Your ${data.lessonTheme === 'pixel-rpg' ? 'adventure' : 'course'} has been created successfully.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create course. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleWizardCancel = () => {
    navigate('/courses');
  };

  const handleCourseEditorSave = (updatedCourse: any) => {
    navigate(`/courses/${updatedCourse.id}`);
  };

  const handleCourseEditorCancel = () => {
    navigate('/courses');
  };

  const handleEditLesson = (lessonId: number) => {
    if (createdCourse) {
      navigate(`/courses/${(createdCourse as any).id}/edit-lesson/${lessonId}`);
    }
  };

  const handleCreateLesson = () => {
    if (createdCourse) {
      navigate(`/courses/${(createdCourse as any).id}/edit-lesson`);
    }
  };

  if (showWizard) {
    return (
      <CourseCreationWizard
        onComplete={handleWizardComplete}
        onCancel={handleWizardCancel}
      />
    );
  }

  // Show the appropriate course editor based on theme
  if (courseData && createdCourse) {
    switch (courseData.lessonTheme) {
      case 'language-learning':
        return (
          <LanguageLearningCourseEditor
            course={createdCourse}
            lessons={[]}
            onSave={handleCourseEditorSave}
            onCancel={handleCourseEditorCancel}
            onEditLesson={handleEditLesson}
            onCreateLesson={handleCreateLesson}
          />
        );
      
      case 'pixel-rpg':
        return (
          <PixelRPGCourseEditor
            course={createdCourse}
            lessons={[]}
            onSave={handleCourseEditorSave}
            onCancel={handleCourseEditorCancel}
            onEditLesson={handleEditLesson}
            onCreateLesson={handleCreateLesson}
          />
        );
      
      case 'galaxy':
        return (
          <GalaxyCourseEditor
            course={createdCourse}
            lessons={[]}
            onSave={handleCourseEditorSave}
            onCancel={handleCourseEditorCancel}
            onEditLesson={handleEditLesson}
            onCreateLesson={handleCreateLesson}
          />
        );
      
      case 'dna':
        return (
          <DNACourseEditor
            course={createdCourse}
            lessons={[]}
            onSave={handleCourseEditorSave}
            onCancel={handleCourseEditorCancel}
            onEditLesson={handleEditLesson}
            onCreateLesson={handleCreateLesson}
          />
        );
      
      default:
        // For standard theme, redirect to the standard course editor
        navigate(`/courses/${(createdCourse as any).id}/edit`);
        break;
    }
  }

  return null;
}