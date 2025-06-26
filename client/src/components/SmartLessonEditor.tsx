import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import AdvancedAILessonEditor from './AdvancedAILessonEditor';
import LanguageThemeLessonEditor from './LanguageThemeLessonEditor';
import AILanguageLessonEditor from './AILanguageLessonEditor';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

interface SmartLessonEditorProps {
  courseId: number;
  lessonId?: number;
  onSave?: (lesson: any) => void;
  onCancel?: () => void;
}

export default function SmartLessonEditor({ courseId, lessonId, onSave, onCancel }: SmartLessonEditorProps) {
  const [lessonData, setLessonData] = useState<any>(null);
  
  // Debug logging
  console.log('SmartLessonEditor mounted with:', { courseId, lessonId });

  // Fetch course data to determine theme
  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ['/api/courses', courseId],
    enabled: !!courseId
  });

  // Fetch lesson data if editing existing lesson
  const { data: lesson, isLoading: lessonLoading } = useQuery({
    queryKey: ['/api/lessons', lessonId],
    enabled: !!lessonId
  });

  useEffect(() => {
    if (lesson) {
      setLessonData(lesson);
    }
  }, [lesson]);

  const handleSave = async (lessonToSave: any) => {
    try {
      const url = lessonId ? `/api/lessons/${lessonId}` : '/api/lessons';
      const method = lessonId ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...lessonToSave,
          courseId,
          id: lessonId
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to save lesson');
      }
      
      const result = await response.json();
      console.log('Lesson saved successfully:', result);
      
      if (onSave) {
        onSave(result);
      } else {
        window.history.back();
      }
    } catch (error) {
      console.error('Error saving lesson:', error);
      throw error;
    }
  };

  if (courseLoading || (lessonId && lessonLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-96">
          <CardContent className="p-8 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
            <h3 className="text-lg font-medium mb-2">Loading lesson editor...</h3>
            <p className="text-gray-600">Detecting course theme and preparing the right tools for you</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-96">
          <CardContent className="p-8 text-center">
            <h3 className="text-lg font-medium mb-2 text-red-600">Course not found</h3>
            <p className="text-gray-600">Unable to load course information</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Determine which editor to use based on course theme
  const courseTheme = (course as any)?.theme || (course as any)?.lessonTheme || 'standard';
  
  console.log('SmartLessonEditor course theme detection:', { 
    course, 
    theme: (course as any)?.theme, 
    lessonTheme: (course as any)?.lessonTheme, 
    courseTheme 
  });
  
  // Force language editor for Persian course (courseId 25) or if theme is language
  if (courseTheme === 'language' || courseTheme === 'language-learning' || courseId === 25) {
    return (
      <AILanguageLessonEditor
        courseId={courseId}
        lessonId={lessonId}
        onSave={handleSave}
        onCancel={onCancel || (() => window.history.back())}
        initialData={lessonData}
      />
    );
  }

  // Default to advanced AI lesson editor for other themes
  return (
    <AdvancedAILessonEditor
      courseId={courseId}
      lessonId={lessonId}
      onSave={handleSave}
      onCancel={onCancel || (() => window.history.back())}
      lesson={lessonData}
    />
  );
}