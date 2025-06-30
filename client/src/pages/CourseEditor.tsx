f4 import { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { 
  Card, 
  CardContent, i still gene
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import LessonThemeSelector, { LessonThemeType } from '@/components/LessonThemeSelector';
import PixelRPGCourseEditor from '@/components/PixelRPGCourseEditor';
import SimpleGalaxyCourseEditor from '@/components/SimpleGalaxyCourseEditor';
import SimpleDNACourseEditor from '@/components/SimpleDNACourseEditor';
import LanguageCourseEditor from '@/components/LanguageCourseEditor';
import LanguageThemeCourseEditor from '@/components/LanguageThemeCourseEditor';
import LanguageLearningCourseEditor from '@/components/LanguageLearningCourseEditor';
import { 
  AlertCircle, 
  Plus, 
  GripVertical, 
  Trash, 
  Save, 
  ArrowLeft,
  FileEdit,
  Loader2,
  Image,
  Book,
  Settings,
  Eye,
  LayoutGrid
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import useCourseStore from '@/store/useCourseStore';
import CoursePathPreview from '@/components/CoursePathPreview';
import { Lesson, Course } from '@/types';
import { apiRequest } from '@/lib/queryClient';
import { useQuery } from '@tanstack/react-query';

interface LessonItemProps {
  lesson: Lesson;
  index: number;
  onDelete: (lessonId: number) => void;
  onEdit: (lessonId: number) => void;
}

const LessonItem = ({ lesson, index, onDelete, onEdit }: LessonItemProps) => {
  // Ensure lesson and lesson.id exist before rendering
  if (!lesson || !lesson.id) {
    return null;
  }

  return (
    <Draggable draggableId={lesson.id.toString()} index={index}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg mb-3 p-4 flex items-center shadow-sm hover:shadow-md transition-all duration-200"
        >
          <div {...provided.dragHandleProps} className="mr-3 text-gray-400 cursor-move">
            <GripVertical className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <span className="font-medium">{lesson.title || 'Untitled Lesson'}</span>
          </div>
          <div className="flex space-x-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => onEdit(lesson.id)}
              className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
            >
              <FileEdit className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => onDelete(lesson.id)}
              className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
            >
              <Trash className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </Draggable>
  );
};

interface NewLessonFormProps {
  onAddLesson: (title: string) => void;
  onCancel: () => void;
}

const NewLessonForm = ({ onAddLesson, onCancel }: NewLessonFormProps) => {
  const [title, setTitle] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onAddLesson(title.trim());
      setTitle('');
    }
  };

  return (
    <div className="border dark:border-gray-700 rounded-lg p-5 mb-4 bg-white dark:bg-gray-800 shadow-sm">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div>
            <Label htmlFor="lessonTitle">Lesson Title</Label>
            <Input
              id="lessonTitle"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter lesson title"
              className="mt-2"
              autoFocus
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={!title.trim()}>
              Add Lesson
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

const CourseEditor = () => {
  // Check if we're editing an existing course or creating a new one
  const [matchEditRoute, paramsEditRoute] = useRoute('/courses/:id/edit');
  const courseId = matchEditRoute ? parseInt(paramsEditRoute.id) : null;
  const isEditing = !!courseId;
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();

  const { 
    currentCourse, 
    currentLessons, 
    fetchCourseWithDetails, 
    fetchLessonsForCourse,
    isLoading,
    error
  } = useCourseStore();

  // Load categories dynamically from the API
  const { data: categories } = useQuery({
    queryKey: ['/api/categories'],
    enabled: isAuthenticated
  });

  const [isCreating, setIsCreating] = useState(!courseId);
  const [isSaving, setIsSaving] = useState(false);
  const [showAddLesson, setShowAddLesson] = useState(false);
  const [activeTab, setActiveTab] = useState('details');

  // Course form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    hashtags: [] as string[],
    price: '0',
    estimatedTime: '',
    thumbnail: '',
    published: false,
    lessonTheme: 'standard',
  });

  const [currentHashtag, setCurrentHashtag] = useState('');

  // Lessons state
  const [lessons, setLessons] = useState<Lesson[]>([]);

  useEffect(() => {
    // If editing an existing course, load its data
    if (isEditing && courseId) {
      fetchCourseWithDetails(courseId);
      fetchLessonsForCourse(courseId);
    }
  }, [isEditing, courseId, fetchCourseWithDetails, fetchLessonsForCourse]);

  useEffect(() => {
    // Populate form with current course data if available
    if (currentCourse) {
      setFormData({
        title: currentCourse.title || '',
        description: currentCourse.description || '',
        hashtags: (currentCourse as any).hashtags || [],
        price: currentCourse.price !== undefined ? currentCourse.price.toString() : '0',
        estimatedTime: currentCourse.estimatedTime || '',
        thumbnail: currentCourse.thumbnail || '',
        published: currentCourse.published || false,
        lessonTheme: currentCourse.lessonTheme || 'standard',
      });
    }
  }, [currentCourse]);

  useEffect(() => {
    // Update lessons state when current lessons change
    if (currentLessons && currentLessons.length > 0) {
      setLessons([...currentLessons].sort((a, b) => a.order - b.order));
    }
  }, [currentLessons]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "You must be logged in to create or edit courses.",
        variant: "destructive",
      });

      // Save current path for redirect after login
      const currentPath = window.location.pathname;
      localStorage.setItem('redirectAfterLogin', currentPath);
      navigate('/login');
    }
  }, [isLoading, isAuthenticated, toast, navigate]);

  // Check if user is the course author when editing
  useEffect(() => {
    if (!isCreating && currentCourse && user) {
      // Convert to string for proper comparison
      const courseAuthorId = String(currentCourse.authorId);
      const userId = String(user.id);

      if (courseAuthorId !== userId) {
        toast({
          title: "Access Denied",
          description: "You can only edit your own courses.",
          variant: "destructive",
        });
        navigate('/courses');
      }
    }
  }, [isCreating, currentCourse, user, navigate, toast]);

  // Debug logging for theme detection
  useEffect(() => {
    console.log('🚀 CourseEditor Debug Full State:', {
      isEditing,
      courseId,
      currentCourse,
      hasCurrentCourse: !!currentCourse,
      lessonTheme: currentCourse?.lessonTheme,
      themeType: typeof currentCourse?.lessonTheme,
      isLanguageLearning: currentCourse?.lessonTheme === 'language-learning',
      shouldShowThemed: isEditing && currentCourse && currentCourse.lessonTheme && currentCourse.lessonTheme !== 'standard'
    });
    
    // Alert for visual confirmation
    if (isEditing && currentCourse && currentCourse.lessonTheme === 'language-learning') {
      console.log('🎯 SHOULD SHOW LANGUAGE LEARNING EDITOR!', currentCourse.lessonTheme);
      alert('SUCCESS! Language themed editor should appear now! Theme: ' + currentCourse.lessonTheme);
    }
    
    // Alert if themed editor conditions aren't met
    if (isEditing && currentCourse && currentCourse.lessonTheme !== 'language-learning') {
      console.log('❌ Not language-learning theme:', currentCourse.lessonTheme);
      alert('Wrong course! This course has theme: ' + currentCourse.lessonTheme + '. Look for "Persian Language Learning Course" instead.');
    }
  }, [isEditing, currentCourse, courseId]);

  // CRITICAL DEBUG: Log every render to track what's happening
  console.log('🔍 CourseEditor RENDER:', {
    isEditing,
    courseId,
    currentCourse: currentCourse ? {
      id: currentCourse.id,
      title: currentCourse.title,
      lessonTheme: currentCourse.lessonTheme
    } : null,
    shouldShowThemed: isEditing && currentCourse && currentCourse.lessonTheme && currentCourse.lessonTheme !== 'standard'
  });

  // EXTRA DEBUG: Alert when language course is detected
  if (isEditing && currentCourse && currentCourse.lessonTheme === 'language-learning') {
    console.log('🚨 LANGUAGE LEARNING COURSE DETECTED!', currentCourse);
    alert('🌍 LANGUAGE LEARNING COURSE DETECTED! Theme: ' + currentCourse.lessonTheme + ' - Title: ' + currentCourse.title);
  }

  // Show themed editor if editing a course with a specific theme
  if (isEditing && currentCourse && currentCourse.lessonTheme && 
      currentCourse.lessonTheme !== 'standard') {
    console.log('🔥 THEMED EDITOR CONDITIONS MET! Showing themed editor for theme:', currentCourse.lessonTheme);
    console.log('🔥 DETAILED CONDITIONS:', {
      isEditing,
      hasCurrentCourse: !!currentCourse,
      hasLessonTheme: !!currentCourse.lessonTheme,
      lessonTheme: currentCourse.lessonTheme,
      isNotStandard: currentCourse.lessonTheme !== 'standard'
    });
    const handleEditLesson = (lessonId: number) => {
      navigate(`/courses/${courseId}/edit-lesson/${lessonId}`);
    };

    const handleCreateLesson = () => {
      navigate(`/courses/${courseId}/edit-lesson`);
    };

    const handleSave = async (savedCourse: any) => {
      try {
        // For themed editors, we need to actually save the course via API
        const response = await fetch(`/api/courses/${savedCourse.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify(savedCourse),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        
        // Handle the { success: true, course: updatedCourse } format
        if (result.success && result.course) {
          console.log('Course saved successfully:', result.course);
          navigate(`/courses/${savedCourse.id}`);
        } else {
          throw new Error('Unexpected response format');
        }
      } catch (error) {
        console.error('Failed to save course:', error);
        throw error; // Re-throw so the themed editor can handle it
      }
    };

    const handleCancel = () => {
      navigate(`/courses/${courseId}`);
    };

    const handleDelete = (deletedCourseId: number) => {
      navigate('/courses');
    };

    console.log('🎯 SWITCH STATEMENT - Theme:', currentCourse.lessonTheme, 'Type:', typeof currentCourse.lessonTheme);
    switch (currentCourse.lessonTheme) {
      case 'pixel-rpg':
        return (
          <PixelRPGCourseEditor
            course={{
              ...currentCourse,
              estimatedTime: currentCourse.estimatedTime || '30 minutes',
              thumbnail: currentCourse.thumbnail || ''
            } as Course}
            lessons={currentLessons || []}
            categories={[]}
            onSave={handleSave}
            onCancel={handleCancel}
            onEditLesson={handleEditLesson}
            onCreateLesson={handleCreateLesson}
            onDelete={handleDelete}
          />
        );
      
      case 'galaxy':
        return (
          <SimpleGalaxyCourseEditor
            course={{
              ...currentCourse,
              estimatedTime: currentCourse.estimatedTime || '30 minutes',
              thumbnail: currentCourse.thumbnail || ''
            } as Course}
            lessons={currentLessons || []}
            categories={[]}
            onSave={handleSave}
            onCancel={handleCancel}
            onEditLesson={handleEditLesson}
            onCreateLesson={handleCreateLesson}
            onDelete={handleDelete}
          />
        );
      
      case 'dna':
        return (
          <SimpleDNACourseEditor
            course={{
              ...currentCourse,
              estimatedTime: currentCourse.estimatedTime || '30 minutes',
              thumbnail: currentCourse.thumbnail || ''
            } as Course}
            lessons={currentLessons || []}
            categories={[]}
            onSave={handleSave}
            onCancel={handleCancel}
            onEditLesson={handleEditLesson}
            onCreateLesson={handleCreateLesson}
            onDelete={handleDelete}
          />
        );
      
      case 'language':
      case 'language-learning':
        console.log('🔥 Rendering NEW LanguageLearningCourseEditor for theme:', currentCourse.lessonTheme);
        // Create a simplified handleSave that just navigates back without API call
        const handleSimpleSave = async (savedCourse: any) => {
          console.log('Language course save requested:', savedCourse);
          navigate(`/courses/${savedCourse.id}`);
        };
        return (
          <LanguageLearningCourseEditor
            course={currentCourse}
            lessons={currentLessons || []}
            onSave={handleSimpleSave}
            onCancel={handleCancel}
            onEditLesson={handleEditLesson}
            onCreateLesson={handleCreateLesson}
            onDelete={handleDelete}
          />
        );
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const handleThemeChange = (theme: LessonThemeType) => {
    setFormData(prev => ({ ...prev, lessonTheme: theme }));
  };

  const handleAddLesson = async (title: string) => {
    if (!courseId) {
      toast({
        title: "Save Course First",
        description: "You need to save the course before adding lessons.",
      });
      return;
    }

    try {
      const lessonData = {
        title: title.trim(),
        courseId: courseId,
        content: { blocks: [] },
        lessonOrder: lessons.length,
      };

      console.log('Creating lesson with data:', lessonData);

      const response = await fetch('/api/lessons', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(lessonData),
      });

      console.log('Lesson creation response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Lesson creation error response:', errorText);
        throw new Error(`Failed to create lesson: ${response.status} ${errorText}`);
      }

      const newLesson = await response.json();
      console.log('Created lesson:', newLesson);
      
      // Add the new lesson to local state
      setLessons(prev => [...prev, newLesson]);
      setShowAddLesson(false);
      
      // Refresh lessons from server to ensure consistency
      if (fetchLessonsForCourse) {
        fetchLessonsForCourse(courseId);
      }
      
      toast({
        title: "Lesson Created",
        description: "Your lesson has been created successfully.",
      });
    } catch (error) {
      console.error('Error creating lesson:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create lesson. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteLesson = async (lessonId: number) => {
    if (!courseId) return;

    try {
      const response = await apiRequest('DELETE', `/api/lessons/${lessonId}`);
      
      if (!response.ok) {
        throw new Error('Failed to delete lesson');
      }

      // Remove from local state
      setLessons(prev => prev.filter(lesson => lesson.id !== lessonId));
      
      toast({
        title: "Lesson Deleted",
        description: "The lesson has been deleted successfully.",
      });
    } catch (error) {
      console.error('Error deleting lesson:', error);
      toast({
        title: "Error",
        description: "Failed to delete lesson. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleEditLesson = (lessonId: number) => {
    if (isEditing && courseId) {
      navigate(`/courses/${courseId}/edit-lesson/${lessonId}`);
    } else {
      toast({
        title: "Save Course First",
        description: "You need to save the course before editing lessons.",
      });
    }
  };

  const handleDragEnd = async (result: any) => {
    if (!result.destination) return;

    const items = Array.from(lessons);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update order property
    const updatedLessons = items.map((lesson, index) => ({
      ...lesson,
      order: index
    }));

    setLessons(updatedLessons);

    // Save the new order to database
    if (courseId) {
      try {
        for (const lesson of updatedLessons) {
          await apiRequest('PUT', `/api/lessons/${lesson.id}`, {
            lessonOrder: lesson.order
          });
        }
        
        toast({
          title: "Order Updated",
          description: "Lesson order has been saved.",
        });
      } catch (error) {
        console.error('Error updating lesson order:', error);
        toast({
          title: "Error",
          description: "Failed to save lesson order. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const handleSaveCourse = async () => {
    if (!user) return;

    // Debug logging
    console.log("Saving course with form data:", formData);
    console.log("User:", user);
    console.log("Is creating:", isCreating);
    console.log("Current course:", currentCourse);

    try {
      setIsSaving(true);

      // Prepare course data
      const courseData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        hashtags: formData.hashtags,
        price: parseInt(formData.price) || 0,
        estimatedTime: formData.estimatedTime?.trim() || null,
        thumbnail: formData.thumbnail?.trim() || null,
        published: formData.published,
        theme: 'galaxy', // Add the theme field that matches the schema
        lessonTheme: formData.lessonTheme || 'standard',
        authorId: user.id.toString(),
      };

      console.log('Sending course data:', courseData);

      let savedCourse: Course;

      if (isCreating) {
        // Create new course
        const response = await apiRequest('POST', '/api/courses', courseData);

        if (!response.ok) {
          let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
          try {
            const errorData = await response.json();
            errorMessage = errorData.message || errorData.details || errorMessage;
            if (errorData.errors) {
              console.error('Validation errors:', errorData.errors);
            }
          } catch {
            // If JSON parsing fails, use the status text
            errorMessage = await response.text() || errorMessage;
          }
          throw new Error(`Failed to create course: ${errorMessage}`);
        }

        try {
          savedCourse = await response.json();
        } catch (jsonError) {
          console.error('Failed to parse JSON response:', jsonError);
          throw new Error('Server returned invalid response format');
        }

        // Save lessons with the new course ID
        const lessonsToSave = lessons.map((lesson, index) => ({
          title: lesson.title,
          courseId: savedCourse.id,
          content: lesson.content,
          lessonOrder: index,
        }));

        for (const lesson of lessonsToSave) {
          const lessonResponse = await apiRequest('POST', '/api/lessons', lesson);
          if (!lessonResponse.ok) {
            console.error('Failed to create lesson:', lesson.title);
          }
        }

        toast({
          title: "Course Created",
          description: "Your course has been created successfully.",
        });

        navigate(`/courses/${savedCourse.id}`);
      } else if (currentCourse) {
        // Update existing course
        const response = await apiRequest('PUT', `/api/courses/${currentCourse.id}`, courseData);

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to update course: ${errorText}`);
        }

        try {
          savedCourse = await response.json();
        } catch (jsonError) {
          console.error('Failed to parse JSON response:', jsonError);
          throw new Error('Server returned invalid response format');
        }

        // Update lesson order
        for (const lesson of lessons) {
          if (currentLessons.some(l => l.id === lesson.id)) {
            // Update existing lesson order
            const lessonResponse = await apiRequest('PUT', `/api/lessons/${lesson.id}`, {
              lessonOrder: lesson.order
            });
            if (!lessonResponse.ok) {
              console.error('Failed to update lesson order:', lesson.id);
            }
          } else {
            // Add new lesson
            const lessonResponse = await apiRequest('POST', '/api/lessons', {
              title: lesson.title,
              courseId: currentCourse.id,
              content: lesson.content,
              lessonOrder: lesson.order,
            });
            if (!lessonResponse.ok) {
              console.error('Failed to create new lesson:', lesson.title);
            }
          }
        }

        // Find and delete removed lessons
        const lessonIds = new Set(lessons.map(l => l.id));
        for (const originalLesson of currentLessons) {
          if (!lessonIds.has(originalLesson.id)) {
            const deleteResponse = await apiRequest('DELETE', `/api/lessons/${originalLesson.id}`);
            if (!deleteResponse.ok) {
              console.error('Failed to delete lesson:', originalLesson.id);
            }
          }
        }

        toast({
          title: "Course Updated",
          description: "Your course has been updated successfully.",
        });

        navigate(`/courses/${currentCourse.id}`);
      }
    } catch (error) {
      console.error("Save error:", error);
      let errorMessage = "There was an error saving the course. Please try again.";
      let errorTitle = "Save Failed";

      if (error instanceof Error) {
        if (error.message.includes('Database temporarily unavailable') || 
            error.message.includes('Database connection failed') ||
            error.message.includes('Database service unavailable') ||
            error.message.includes('endpoint is disabled')) {
          errorTitle = "Database Unavailable";
          errorMessage = "The database is temporarily unavailable. This may happen when the database goes to sleep. Please try again in a few moments.";
        } else if (error.message.includes('database may be sleeping')) {
          errorTitle = "Database Sleeping";
          errorMessage = "The database is sleeping and needs to wake up. Please try again in 10-15 seconds.";
        } else if (error.message.includes('Validation failed')) {
          errorTitle = "Validation Error";
          errorMessage = "Please check all required fields are filled correctly.";
        } else if (error.message.includes('Missing required fields')) {
          errorTitle = "Missing Information";
          errorMessage = "Please fill in all required fields (title, description, hashtags).";
        } else if (error.message.includes('User not authenticated')) {
          errorTitle = "Authentication Error";
          errorMessage = "Your session has expired. Please log in again.";
          // Redirect to login after a short delay
          setTimeout(() => navigate('/login'), 2000);
        } else {
          errorMessage = error.message;
        }
      }

      toast({
        title: errorTitle,
        description: errorMessage,
        variant: "destructive",
        duration: 10000, // Show error longer
      });
      
      // Log additional details for debugging
      console.error('Course creation failed:', {
        error,
        courseData: formData,
        timestamp: new Date().toISOString()
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePreviewCourse = () => {
    if (isEditing && courseId) {
      window.open(`/courses/${courseId}`, '_blank');
    } else {
      toast({
        title: "Save Course First",
        description: "You need to save the course before previewing it.",
      });
    }
  };

  if (isLoading && !isCreating) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse">
          <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-lg w-3/4 mb-4"></div>
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-lg w-1/2 mb-8"></div>
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !isCreating) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardContent className="pt-6 flex flex-col items-center">
            <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Error Loading Course</h1>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="relative bg-gradient-to-r from-primary/10 to-transparent rounded-xl p-6 mb-8 overflow-hidden backdrop-blur-sm border border-primary/20 shadow-md">
        <div className="absolute inset-0 bg-grid-white/20 mask-gradient-to-r opacity-20"></div>
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-primary animate-pulse"></div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                  {isCreating ? 'Create New Course' : 'Edit Course'}
                </h1>
              </div>
              <p className="text-gray-500 dark:text-gray-400">
                {isCreating 
                  ? 'Fill in the details below to create your course' 
                  : 'Make changes to your course and lessons'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {isEditing && (
                <Button 
                  variant="outline" 
                  onClick={handlePreviewCourse}
                  className="rounded-lg border-primary/30 hover:bg-primary/10 transition-all duration-300"
                >
                  <Eye className="mr-2 h-4 w-4" />
                  Preview
                </Button>
              )}
              <Button 
                variant="outline" 
                asChild
                className="rounded-lg border-primary/30 hover:bg-primary/10 transition-all duration-300"
              >
                <a href={isCreating ? '/courses' : `/courses/${courseId}`}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  {isCreating ? 'Back to Courses' : 'Back to Course'}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-3 mb-6 p-1 bg-background/50 border border-primary/20 rounded-xl shadow-sm backdrop-blur-sm">
          <TabsTrigger 
            value="details" 
            className="flex items-center gap-2 rounded-lg data-[state=active]:bg-primary/20 data-[state=active]:text-primary transition-all duration-300"
          >
            <Book className="h-4 w-4" /> Course Details
          </TabsTrigger>
          <TabsTrigger 
            value="content" 
            className="flex items-center gap-2 rounded-lg data-[state=active]:bg-primary/20 data-[state=active]:text-primary transition-all duration-300"
          >
            <LayoutGrid className="h-4 w-4" /> Lessons & Content
          </TabsTrigger>
          <TabsTrigger 
            value="settings" 
            className="flex items-center gap-2 rounded-lg data-[state=active]:bg-primary/20 data-[state=active]:text-primary transition-all duration-300"
          >
            <Settings className="h-4 w-4" /> Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="mt-0">
          <Card className="border border-primary/20 dark:border-primary/10 rounded-xl shadow-lg overflow-hidden backdrop-blur-sm">
            <div className="absolute h-40 w-40 -top-20 -right-20 bg-primary/10 rounded-full blur-3xl"></div>
            <div className="absolute h-40 w-40 -bottom-20 -left-20 bg-primary/10 rounded-full blur-3xl"></div>
            <CardHeader className="relative z-10 border-b border-primary/10 pb-6 bg-gradient-to-r from-background to-background/80">
              <div className="flex items-center gap-2 mb-1">
                <div className="h-1.5 w-1.5 rounded-full bg-primary"></div>
                <CardTitle className="text-xl font-semibold">Course Information</CardTitle>
              </div>
              <CardDescription className="text-sm text-foreground/60">
                Basic details about your course
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10 space-y-6 pt-6">
              <div className="space-y-2">
                <Label htmlFor="title" className="flex items-center gap-2 text-foreground/80 font-medium">
                  Course Title <span className="text-red-500">*</span>
                </Label>
                <div className="relative group">
                  <Input
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Enter course title"
                    required
                    className="border border-primary/20 focus:border-primary/40 rounded-lg pl-4 pr-12 py-2 bg-background/80 backdrop-blur-sm shadow-sm transition-all duration-300 focus-visible:ring-1 focus-visible:ring-primary/30"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-primary/40 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300">
                    <Book className="h-4 w-4" />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="flex items-center gap-2 text-foreground/80 font-medium">
                  Description <span className="text-red-500">*</span>
                </Label>
                <div className="relative group">
                  <Textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe your course content, goals, and target audience"
                    rows={5}
                    required
                    className="border border-primary/20 focus:border-primary/40 rounded-lg p-4 bg-background/80 backdrop-blur-sm shadow-sm transition-all duration-300 focus-visible:ring-1 focus-visible:ring-primary/30 resize-none"
                  />
                  <div className="absolute right-3 top-3 text-primary/40 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300">
                    <FileEdit className="h-4 w-4" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="hashtags">Hashtags<span className="text-red-500">*</span></Label>
                  <div className="space-y-2">
                    <div className="flex space-x-2">
                      <Input
                        value={currentHashtag}
                        onChange={(e) => setCurrentHashtag(e.target.value)}
                        placeholder="Add a hashtag"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (currentHashtag.trim() && !formData.hashtags.includes(currentHashtag.trim())) {
                              setFormData(prev => ({
                                ...prev,
                                hashtags: [...prev.hashtags, currentHashtag.trim()]
                              }));
                              setCurrentHashtag('');
                            }
                          }
                        }}
                      />
                      <Button 
                        type="button"
                        onClick={() => {
                          if (currentHashtag.trim() && !formData.hashtags.includes(currentHashtag.trim())) {
                            setFormData(prev => ({
                              ...prev,
                              hashtags: [...prev.hashtags, currentHashtag.trim()]
                            }));
                            setCurrentHashtag('');
                          }
                        }}
                        className="shrink-0"
                      >
                        Add
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {formData.hashtags.map((hashtag, index) => (
                        <div key={index} className="flex items-center bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm">
                          #{hashtag}
                          <button
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({
                                ...prev,
                                hashtags: prev.hashtags.filter((_, i) => i !== index)
                              }));
                            }}
                            className="ml-1 text-blue-600 hover:text-blue-800"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="price">Price (in platform currency)</Label>
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    min="0"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="0"
                    className="border dark:border-gray-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="estimatedTime">Estimated Time</Label>
                  <Input
                    id="estimatedTime"
                    name="estimatedTime"
                    value={formData.estimatedTime}
                    onChange={handleInputChange}
                    placeholder="e.g. 2 hours, 4 weeks"
                    className="border dark:border-gray-700"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="thumbnail">Thumbnail URL</Label>
                  <Input
                    id="thumbnail"
                    name="thumbnail"
                    value={formData.thumbnail}
                    onChange={handleInputChange}
                    placeholder="https://example.com/image.jpg"
                    className="border dark:border-gray-700"
                  />
                </div>
              </div>

              {formData.thumbnail && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-2">Thumbnail Preview:</p>
                  <div className="relative w-full h-40 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
                    {formData.thumbnail ? (
                      <img 
                        src={formData.thumbnail} 
                        alt="Course thumbnail"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = "https://via.placeholder.com/640x360?text=No+Image";
                        }}
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <Image className="h-10 w-10 text-gray-400" />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="mt-0">
          <Card className="border border-primary/20 dark:border-primary/10 rounded-xl shadow-lg overflow-hidden backdrop-blur-sm">
            <div className="absolute h-40 w-40 -top-20 -right-20 bg-primary/10 rounded-full blur-3xl"></div>
            <div className="absolute h-40 w-40 -bottom-20 -left-20 bg-primary/10 rounded-full blur-3xl"></div>
            <CardHeader className="relative z-10 border-b border-primary/10 pb-6 bg-gradient-to-r from-background to-background/80">
              <div className="flex items-center gap-2 mb-1">
                <div className="h-1.5 w-1.5 rounded-full bg-primary"></div>
                <CardTitle className="text-xl font-semibold">Course Lessons & Visuals</CardTitle>
              </div>
              <CardDescription className="text-sm text-foreground/60">
                Add and organize your course lessons and select visual themes
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10 space-y-8">
              {/* Student Preview Section */}
              {lessons.length > 0 && (
                <div className="p-5 border border-primary/10 rounded-lg bg-primary/5 shadow-sm">
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <Eye className="h-5 w-5" />
                    Student Preview
                  </h3>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <CoursePathPreview
                      course={{
                        ...formData,
                        id: courseId || 0,
                        categoryId: parseInt('1'), // Default category for preview
                        authorId: parseInt(user?.id || '1'),
                        published: formData.published,
                        enrollmentCount: 0,
                        rating: 5,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                        estimatedTime: formData.estimatedTime || '30 minutes',
                        price: parseInt(formData.price) || 0,
                      }}
                      lessons={lessons || []}
                      isEnrolled={false}
                      onEnroll={() => {}}
                      onLessonClick={() => {}}
                    />
                  </div>
                </div>
              )}
              {/* Lesson Theme Selector */}
              <div className="mb-6 p-5 border border-primary/10 rounded-lg bg-primary/5 shadow-sm">
                <LessonThemeSelector 
                  selectedTheme={formData.lessonTheme ? (formData.lessonTheme as LessonThemeType) : 'standard'} 
                  onChange={handleThemeChange} 
                />
              </div>

              <Separator className="my-6" />

              <div className="space-y-6">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    {lessons.length === 0 
                      ? "Your course doesn't have any lessons yet. Add your first lesson to get started."
                      : "Drag and drop to reorder your lessons. Click on edit to modify lesson content."}
                  </p>

                  {showAddLesson ? (
                    <NewLessonForm 
                      onAddLesson={handleAddLesson}
                      onCancel={() => setShowAddLesson(false)}
                    />
                  ) : (
                    <Button 
                      onClick={() => setShowAddLesson(true)}
                      className="mb-4"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Lesson
                    </Button>
                  )}
                </div>

                {lessons.length === 0 && !showAddLesson ? (
                  <div className="border dark:border-gray-700 rounded-lg p-8 text-center bg-gray-50 dark:bg-gray-800">
                    <Book className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium mb-2">No Lessons Yet</h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-4">
                      Start building your course by adding your first lesson.
                    </p>
                    <Button onClick={() => setShowAddLesson(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create First Lesson
                    </Button>
                  </div>
                ) : (
                  <DragDropContext onDragEnd={handleDragEnd}>
                    <Droppable droppableId="lessons">
                      {(provided) => (
                        <div
                          {...provided.droppableProps}
                          ref={provided.innerRef}
                          className="space-y-2"
                        >
                          {lessons.filter(lesson => lesson && lesson.id).map((lesson, index) => (
                            <LessonItem
                              key={lesson.id}
                              lesson={lesson}
                              index={index}
                              onDelete={handleDeleteLesson}
                              onEdit={handleEditLesson}
                            />
                          ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </DragDropContext>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="mt-0">
          <Card className="border dark:border-gray-700 shadow-sm">
            <CardHeader>
              <CardTitle>Publication Settings</CardTitle>
              <CardDescription>
                Configure visibility and publication status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="published" className="text-base">Publish Course</Label>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Make your course visible to students
                    </p>
                  </div>
                  <Switch
                    id="published"
                    checked={formData.published}
                    onCheckedChange={(checked) => handleSwitchChange('published', checked)}
                  />
                </div>

                <Separator />

                <div>
                  <h3 className="text-lg font-medium mb-4">Publication Requirements</h3>
                  <div className="space-y-2">
                    <div className="flex items-start">
                      <div className={`flex-shrink-0 h-5 w-5 rounded-full ${
                        formData.title ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                      } mr-3 mt-0.5`}></div>
                      <p className="text-sm">Course has a title</p>
                    </div>
                    <div className="flex items-start">
                      <div className={`flex-shrink-0 h-5 w-5 rounded-full ${
                        formData.description ? 'bg-green-500' : 'bg-gray-600'
                      } mr-3 mt-0.5`}></div>
                      <p className="text-sm">Course has a description</p>
                    </div>
                    <div className="flex items-start">
                      <div className={`flex-shrink-0 h-5 w-5 rounded-full ${
                        formData.hashtags.length > 0 ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                      } mr-3 mt-0.5`}></div>
                      <p className="text-sm">Course has hashtags</p>
                    </div>
                    <div className="flex items-start">
                      <div className={`flex-shrink-0 h-5 w-5 rounded-full ${
                        lessons.length > 0 ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                      } mr-3 mt-0.5`}></div>
                      <p className="text-sm">Course has at least one lesson</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end mt-8 gap-4">
        <Button
          variant="outline"
          onClick={() => navigate(isCreating ? '/courses' : `/courses/${courseId}`)}
          className="rounded-lg border-primary/30 hover:bg-primary/5 transition-all duration-300 px-6"
        >
          Cancel
        </Button>
        <Button
          onClick={handleSaveCourse}
          disabled={
            !formData.title || 
            !formData.description || 
            formData.hashtags.length === 0 || 
            isSaving
          }
          className="min-w-[140px] rounded-lg bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary shadow-md hover:shadow-lg transition-all duration-300 px-6"
        >
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-5 w-5" />
              Save Course
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default CourseEditor;