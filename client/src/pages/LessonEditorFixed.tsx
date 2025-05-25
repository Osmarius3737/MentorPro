import { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import LessonContentEditor from '@/components/LessonEditor'; // Using the existing component
import { useAuth } from '@/components/AuthProvider';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { queryClient } from '@/lib/queryClient';
import { 
  AlertCircle, 
  ArrowLeft, 
  Save, 
  Loader2 
} from 'lucide-react';

const LessonEditorPage = () => {
  // Get route parameters - editing an existing lesson in a course
  const [matchEditRoute, editParams] = useRoute('/courses/:courseId/edit-lesson/:lessonId?');
  
  const courseId = matchEditRoute ? parseInt(editParams.courseId) : null;
  const lessonId = matchEditRoute && editParams.lessonId ? parseInt(editParams.lessonId) : null;
  
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  
  // State for form data
  const [lessonTitle, setLessonTitle] = useState('');
  const [content, setContent] = useState<any>({ blocks: [] });
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch course data
  const { data: course, isLoading: isCourseLoading, error: courseError } = useQuery({
    queryKey: ['course', courseId],
    queryFn: async () => {
      if (!courseId) return null;
      const response = await fetch(`/api/courses/${courseId}`);
      if (!response.ok) throw new Error('Failed to fetch course');
      return response.json();
    },
    enabled: !!courseId,
  });

  // Fetch lesson data if we're editing an existing lesson
  const { data: lesson, isLoading: isLessonLoading } = useQuery({
    queryKey: ['lesson', lessonId],
    queryFn: async () => {
      if (!lessonId) return null;
      const response = await fetch(`/api/lessons/${lessonId}`);
      if (!response.ok) throw new Error('Failed to fetch lesson');
      return response.json();
    },
    enabled: !!lessonId,
  });

  // Populate form with existing lesson data if editing
  useEffect(() => {
    if (lesson) {
      setLessonTitle(lesson.title);
      setContent(lesson.content || { blocks: [] });
    }
    
    if (!isLessonLoading && !isCourseLoading) {
      setIsLoading(false);
    }
  }, [lesson, isLessonLoading, isCourseLoading]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please log in to create or edit lessons.",
        variant: "destructive",
      });
      navigate('/auth');
    }
  }, [isAuthenticated, toast, navigate]);

  // Check if user is the course author when editing
  useEffect(() => {
    if (course && user && course.authorId !== user.id.toString()) {
      toast({
        title: "Access Denied",
        description: "You can only edit lessons for your own courses.",
        variant: "destructive",
      });
      navigate('/courses');
    }
  }, [course, user, navigate, toast]);

  const handleSaveLesson = async () => {
    if (!courseId) return;
    
    try {
      setIsSaving(true);
      
      // Prepare lesson data
      const lessonData = {
        title: lessonTitle,
        content: content,
        courseId: courseId,
        // If this is an update, we keep the order; if it's new, API will assign next order
        order: lesson?.order || 0
      };
      
      // Save the lesson
      if (lessonId) {
        // Update existing lesson
        await apiRequest('PUT', `/api/lessons/${lessonId}`, lessonData);
      } else {
        // Create new lesson
        await apiRequest('POST', '/api/lessons', lessonData);
      }
      
      // Show success message
      toast({
        title: lessonId ? "Lesson Updated" : "Lesson Created",
        description: `Your lesson has been ${lessonId ? 'updated' : 'created'} successfully.`,
      });
      
      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['lessons', courseId] });
      if (lessonId) {
        queryClient.invalidateQueries({ queryKey: ['lesson', lessonId] });
      }
      
      // Navigate back to course editor
      navigate(`/courses/${courseId}/edit`);
      
    } catch (error) {
      console.error("Error saving lesson:", error);
      toast({
        title: "Save Failed",
        description: "There was an error saving the lesson. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading lesson details...</span>
        </div>
      </div>
    );
  }

  if ((courseError || (!course && courseId)) && !isCourseLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardContent className="pt-6 flex flex-col items-center">
            <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Course</h1>
            <p className="text-gray-600 mb-6">
              There was an error loading the course details. Please try again later.
            </p>
            <Button asChild>
              <a href="/courses">Return to Courses</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600/90 to-indigo-800/90">
            {lessonId ? 'Edit Lesson' : 'Create New Lesson'}
          </h1>
          <p className="text-gray-500 mt-1.5">
            {course && (
              <>For course: <span className="font-medium text-indigo-600/80">{course.title}</span></>
            )}
          </p>
        </div>
        <Button 
          variant="outline" 
          asChild
          className="border-indigo-200/70 hover:bg-indigo-50/50 text-indigo-600/80 transition-colors self-start"
        >
          <a href={`/courses/${courseId}/edit`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Course Editor
          </a>
        </Button>
      </div>
      
      <div className="grid grid-cols-1 gap-8">
        {/* Lesson Details Section */}
        <Card className="border-border/40 shadow-sm rounded-xl overflow-hidden">
          <CardHeader className="bg-indigo-50/30 border-b border-border/30 pb-4">
            <CardTitle className="text-indigo-700/90 text-xl">Lesson Details</CardTitle>
            <CardDescription className="text-indigo-600/60">
              Basic information about your lesson
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-foreground/80">Lesson Title<span className="text-red-500">*</span></Label>
                <Input
                  id="title"
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  placeholder="Enter lesson title"
                  className="border-input/40 focus-visible:ring-indigo-400/30"
                  required
                />
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Lesson Content Editor */}
        <Card className="border-border/40 shadow-sm rounded-xl overflow-hidden">
          <CardHeader className="bg-indigo-50/30 border-b border-border/30 pb-4">
            <CardTitle className="text-indigo-700/90 text-xl">Lesson Content</CardTitle>
            <CardDescription className="text-indigo-600/60">
              Create your lesson content using the editor below
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="editor-container" style={{ minHeight: '500px' }}>
              <LessonContentEditor 
                initialContent={content}
                onContentChange={setContent}
                courseId={courseId || 0}
                lessonId={lessonId || 0}
              />
            </div>
          </CardContent>
        </Card>
        
        <div className="flex justify-end space-x-4 mt-2">
          <Button
            variant="outline"
            onClick={() => navigate(`/courses/${courseId}/edit`)}
            className="border-indigo-200/70 hover:bg-indigo-50/50 text-indigo-600/80 transition-colors"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSaveLesson}
            disabled={!lessonTitle || isSaving}
            className="bg-indigo-500/80 hover:bg-indigo-600/90 text-white transition-colors disabled:bg-indigo-300/50"
          >
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Lesson
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LessonEditorPage;