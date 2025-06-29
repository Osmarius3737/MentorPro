import { useRoute, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/components/AuthProvider';
import LanguageLearningCourseEditor from '@/components/LanguageLearningCourseEditor';
import { Loader2 } from 'lucide-react';

const CourseEditorSimple = () => {
  // Check if we're editing an existing course
  const [matchEditRoute, paramsEditRoute] = useRoute('/courses/:id/edit');
  const courseId = matchEditRoute ? parseInt(paramsEditRoute.id) : null;
  const isEditing = !!courseId;
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();

  // Fetch course data using React Query
  const courseQuery = useQuery({
    queryKey: [`/api/courses/${courseId}`],
    enabled: isEditing && !!courseId && isAuthenticated
  });

  const lessonsQuery = useQuery({
    queryKey: [`/api/courses/${courseId}/lessons`],
    enabled: isEditing && !!courseId && isAuthenticated
  });

  const currentCourse = courseQuery.data;
  const currentLessons = lessonsQuery.data || [];

  // Debug logging
  console.log('🔍 CourseEditorSimple RENDER:', {
    isEditing,
    courseId,
    currentCourse: currentCourse ? {
      id: currentCourse.id,
      title: currentCourse.title,
      lessonTheme: currentCourse.lessonTheme
    } : null,
    isLoading: courseQuery.isLoading,
    isError: courseQuery.isError
  });

  // Show loading state
  if (courseQuery.isLoading || lessonsQuery.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // Show error state
  if (courseQuery.isError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error loading course</h1>
          <p className="text-gray-600">Could not load course data. Please try again.</p>
        </div>
      </div>
    );
  }

  // If we have course data and it's a language learning theme, show the themed editor
  if (isEditing && currentCourse) {
    console.log('🎯 Course theme detected:', currentCourse.lessonTheme);
    
    if (currentCourse.lessonTheme === 'language-learning' || currentCourse.lessonTheme === 'language') {
      console.log('🔥 SHOWING LANGUAGE LEARNING THEMED EDITOR!');
      alert('🌍 LANGUAGE LEARNING THEME DETECTED! Loading themed editor...');
      
      const handleEditLesson = (lessonId: number) => {
        navigate(`/courses/${courseId}/edit-lesson/${lessonId}`);
      };

      const handleCreateLesson = () => {
        navigate(`/courses/${courseId}/edit-lesson`);
      };

      const handleSave = async (savedCourse: any) => {
        // Refresh course data and navigate
        courseQuery.refetch();
        navigate(`/courses/${savedCourse.id}`);
      };

      const handleCancel = () => {
        navigate(`/courses/${courseId}`);
      };

      const handleDelete = (deletedCourseId: number) => {
        navigate('/courses');
      };

      return (
        <LanguageLearningCourseEditor
          course={currentCourse}
          lessons={currentLessons}
          onSave={handleSave}
          onCancel={handleCancel}
          onEditLesson={handleEditLesson}
          onCreateLesson={handleCreateLesson}
          onDelete={handleDelete}
        />
      );
    }
  }

  // Default fallback
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Course Editor</h1>
        <p className="text-gray-600 mb-4">
          Course ID: {courseId} | Theme: {currentCourse?.lessonTheme || 'unknown'}
        </p>
        <p className="text-gray-500">This course type is not yet supported by the themed editor.</p>
      </div>
    </div>
  );
};

export default CourseEditorSimple;