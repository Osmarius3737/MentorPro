import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import CourseCreationWizard from '@/components/CourseCreationWizard';
import PixelRPGCourseEditor from '@/components/PixelRPGCourseEditor';
import GalaxyCourseEditor from '@/components/GalaxyCourseEditor';
import DNACourseEditor from '@/components/DNACourseEditor';
import { useAuth } from '@/components/AuthProvider';

interface Category {
  id: number;
  name: string;
  description: string;
}

interface CourseData {
  title: string;
  description: string;
  categoryId: number;
  lessonTheme: string;
}

export default function CreateCourse() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const [showWizard, setShowWizard] = useState(true);
  const [courseData, setCourseData] = useState<CourseData | null>(null);
  const [createdCourse, setCreatedCourse] = useState(null);

  // Fetch categories for the wizard
  const { data: categories = [], isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    enabled: isAuthenticated
  });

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
        categoryId: data.categoryId,
        lessonTheme: data.lessonTheme,
        price: 0,
        estimatedTime: '',
        thumbnail: '',
        published: false,
        authorId: user?.id
      };

      const response = await apiRequest('POST', '/api/courses', coursePayload);
      const newCourse = await response.json();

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

  if (categoriesLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="animate-pulse text-center">
          <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading categories...</p>
        </div>
      </div>
    );
  }

  if (showWizard) {
    return (
      <CourseCreationWizard
        categories={categories}
        onComplete={handleWizardComplete}
        onCancel={handleWizardCancel}
      />
    );
  }

  // Show the appropriate course editor based on theme
  if (courseData && createdCourse) {
    switch (courseData.lessonTheme) {
      case 'pixel-rpg':
        return (
          <PixelRPGCourseEditor
            course={createdCourse}
            lessons={[]}
            categories={categories}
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
            categories={categories}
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
            categories={categories}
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