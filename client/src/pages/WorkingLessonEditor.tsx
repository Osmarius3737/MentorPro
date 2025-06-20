import { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { queryClient } from '@/lib/queryClient';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';

interface Lesson {
  id?: number;
  title: string;
  content: any;
  courseId: number;
  order?: number;
}

interface Course {
  id: number;
  title: string;
  description: string;
  authorId: string;
}

export default function WorkingLessonEditor() {
  const [matchCourseRoute, courseParams] = useRoute('/courses/:courseId/edit-lesson/:lessonId?');
  const [matchLessonRoute, lessonParams] = useRoute('/lessons/:lessonId/edit');
  const [, navigate] = useLocation();
  const { toast } = useToast();

  // Handle both URL patterns
  const courseId = matchCourseRoute ? parseInt(courseParams.courseId) : null;
  const lessonId = matchCourseRoute && courseParams.lessonId 
    ? parseInt(courseParams.lessonId) 
    : matchLessonRoute 
    ? parseInt(lessonParams.lessonId) 
    : null;

  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonContent, setLessonContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Fetch lesson data if editing existing lesson (we need this first to get courseId)
  const { data: lesson, isLoading: lessonLoading } = useQuery<Lesson>({
    queryKey: [`/api/lessons/${lessonId}`],
    enabled: !!lessonId,
  });

  // Get courseId from lesson data if not available from URL
  const finalCourseId = courseId || lesson?.courseId;

  // Fetch course data
  const { data: course, isLoading: courseLoading } = useQuery<Course>({
    queryKey: [`/api/courses/${finalCourseId}`],
    enabled: !!finalCourseId,
  });

  // Populate form with lesson data
  useEffect(() => {
    if (lesson) {
      setLessonTitle(lesson.title || '');
      setLessonContent(typeof lesson.content === 'string' ? lesson.content : JSON.stringify(lesson.content, null, 2));
    }
  }, [lesson]);

  const handleSave = async () => {
    if (!finalCourseId || !lessonTitle.trim()) {
      toast({
        title: "Validation Error",
        description: "Please provide a lesson title",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const lessonData = {
        title: lessonTitle,
        content: lessonContent,
        courseId: finalCourseId,
        order: lesson?.order || 1
      };

      const endpoint = lessonId ? `/api/lessons/${lessonId}` : '/api/lessons';
      const method = lessonId ? 'PUT' : 'POST';

      const response = await apiRequest(method, endpoint, lessonData);
      
      if (response.ok) {
        const savedLesson = await response.json();
        
        // Invalidate queries to refresh data
        queryClient.invalidateQueries({ queryKey: [`/api/courses/${courseId}/lessons`] });
        queryClient.invalidateQueries({ queryKey: [`/api/lessons/${lessonId}`] });
        
        toast({
          title: "Success",
          description: lessonId ? "Lesson updated successfully" : "Lesson created successfully",
        });
        
        // Navigate back to course editor
        navigate(`/courses/${finalCourseId}`);
      } else {
        throw new Error('Failed to save lesson');
      }
    } catch (error) {
      console.error('Save error:', error);
      toast({
        title: "Error",
        description: "Failed to save lesson. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate(`/courses/${finalCourseId}`);
  };

  if ((!matchCourseRoute && !matchLessonRoute)) {
    navigate('/courses');
    return null;
  }

  if (courseLoading || lessonLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading lesson editor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button 
            variant="outline" 
            onClick={handleCancel}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Course
          </Button>
          
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {lessonId ? 'Edit Lesson' : 'Create New Lesson'}
            </h1>
            <p className="text-gray-600 mt-1">
              Course: {course?.title}
            </p>
          </div>
        </div>

        {/* Lesson Form */}
        <Card>
          <CardHeader>
            <CardTitle>Lesson Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="lesson-title">Lesson Title</Label>
              <Input
                id="lesson-title"
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                placeholder="Enter lesson title..."
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="lesson-content">Lesson Content</Label>
              <Textarea
                id="lesson-content"
                value={lessonContent}
                onChange={(e) => setLessonContent(e.target.value)}
                placeholder="Enter lesson content..."
                className="mt-1 min-h-[300px]"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4 pt-6">
              <Button 
                variant="outline" 
                onClick={handleCancel}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSave}
                disabled={isSaving || !lessonTitle.trim()}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    {lessonId ? 'Update Lesson' : 'Create Lesson'}
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}