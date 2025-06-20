import { useRoute, useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { queryClient } from '@/lib/queryClient';
import AdvancedLessonEditor from '../components/AdvancedLessonEditor';

interface Lesson {
  id?: number;
  title: string;
  content: any;
  courseId: number;
  order?: number;
}

export default function WorkingLessonEditor() {
  const navigate = useLocation()[1];
  const [matchCourseRoute, paramsCourse] = useRoute('/courses/:courseId/edit-lesson/:lessonId?');
  const [matchLessonRoute, paramsLesson] = useRoute('/lessons/:lessonId/edit');
  
  // Extract parameters from whichever route matched
  const courseId = matchCourseRoute ? Number(paramsCourse?.courseId) : null;
  const lessonId = matchCourseRoute 
    ? (paramsCourse?.lessonId ? Number(paramsCourse.lessonId) : null)
    : (matchLessonRoute ? Number(paramsLesson?.lessonId) : null);

  const { toast } = useToast();

  // If we're editing a lesson from the /lessons/:id/edit route, we need to get the courseId from the lesson
  const { data: lesson, isLoading: lessonLoading } = useQuery({
    queryKey: [`/api/lessons/${lessonId}`],
    enabled: !!lessonId
  });

  // Get course data if we have courseId
  const finalCourseId = courseId || (lesson as any)?.courseId;

  const handleSave = async (lessonData: any) => {
    const endpoint = lessonId ? `/api/lessons/${lessonId}` : '/api/lessons';
    const method = lessonId ? 'PUT' : 'POST';

    const response = await apiRequest(method, endpoint, lessonData);
    
    if (response.ok) {
      queryClient.invalidateQueries({ queryKey: ['/api/courses'] });
      queryClient.invalidateQueries({ queryKey: [`/api/courses/${finalCourseId}/lessons`] });
      
      toast({
        title: "Success",
        description: lessonId ? "Lesson updated successfully" : "Lesson created successfully",
      });
      
      // Navigate back to course editor
      navigate(`/courses/${finalCourseId}`);
    } else {
      throw new Error('Failed to save lesson');
    }
  };

  const handleCancel = () => {
    navigate(`/courses/${finalCourseId}`);
  };

  if ((!matchCourseRoute && !matchLessonRoute)) {
    navigate('/courses');
    return null;
  }

  if (lessonLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          <span>Loading lesson...</span>
        </div>
      </div>
    );
  }

  return (
    <AdvancedLessonEditor
      courseId={finalCourseId || undefined}
      lessonId={lessonId ?? undefined}
      lesson={lesson}
      onSave={handleSave}
      onCancel={handleCancel}
    />
  );
}