import { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { 
  Card, 
  CardContent, 
  CardDescription, 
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
import { 
  Plus, 
  GripVertical, 
  Trash, 
  Save, 
  ArrowLeft,
  FileEdit,
  Loader2,
  Book,
  X
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import useCourseStore from '@/store/useCourseStore';
import { Lesson, Course } from '@/types';
import { useQuery } from '@tanstack/react-query';
import LanguageLearningCourseEditor from '@/components/LanguageLearningCourseEditor';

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
    <div className="border border-primary/20 rounded-lg p-4 mb-4 bg-primary/5">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div>
            <Label htmlFor="lesson-title">Lesson Title</Label>
            <Input
              id="lesson-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter lesson title..."
              className="mt-1"
              autoFocus
            />
          </div>
          <div className="flex space-x-2">
            <Button type="submit" disabled={!title.trim()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Lesson
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

const SimplifiedCourseEditor = () => {
  const [, navigate] = useLocation();
  const [match, params] = useRoute('/courses/:id/edit');
  const courseId = params?.id ? parseInt(params.id) : null;
  const isEditing = !!courseId;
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

  // Course form state - removed price
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    hashtags: [] as string[],
    estimatedTime: '',
    thumbnail: '',
    published: false,
    categoryId: '1',
  });

  const [currentHashtag, setCurrentHashtag] = useState('');
  const [lessons, setLessons] = useState<Lesson[]>([]);

  useEffect(() => {
    if (isEditing && courseId) {
      fetchCourseWithDetails(courseId);
      fetchLessonsForCourse(courseId);
    }
  }, [isEditing, courseId, fetchCourseWithDetails, fetchLessonsForCourse]);

  useEffect(() => {
    if (currentCourse) {
      setFormData({
        title: currentCourse.title || '',
        description: currentCourse.description || '',
        hashtags: (currentCourse as any).hashtags || [],
        estimatedTime: currentCourse.estimatedTime || '',
        thumbnail: currentCourse.thumbnail || '',
        published: currentCourse.published || false,
        categoryId: currentCourse.categoryId?.toString() || '1',
      });
    }
  }, [currentCourse]);

  useEffect(() => {
    if (currentLessons && currentLessons.length > 0) {
      setLessons([...currentLessons].sort((a, b) => a.order - b.order));
    }
  }, [currentLessons]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "You must be logged in to create or edit courses.",
        variant: "destructive",
      });
      const currentPath = window.location.pathname;
      localStorage.setItem('redirectAfterLogin', currentPath);
      navigate('/login');
    }
  }, [isLoading, isAuthenticated, toast, navigate]);

  useEffect(() => {
    if (!isCreating && currentCourse && user) {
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
  }, [isCreating, currentCourse, user, toast, navigate]);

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

  const handleAddHashtag = () => {
    if (currentHashtag.trim() && !formData.hashtags.includes(currentHashtag.trim())) {
      setFormData(prev => ({
        ...prev,
        hashtags: [...prev.hashtags, currentHashtag.trim()]
      }));
      setCurrentHashtag('');
    }
  };

  const handleRemoveHashtag = (hashtagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      hashtags: prev.hashtags.filter(hashtag => hashtag !== hashtagToRemove)
    }));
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

      const response = await fetch('/api/lessons', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(lessonData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to create lesson: ${response.status} ${errorText}`);
      }

      const newLesson = await response.json();
      setLessons(prev => [...prev, newLesson]);
      setShowAddLesson(false);

      toast({
        title: "Lesson Added",
        description: `"${title}" has been added to your course.`,
      });
    } catch (error) {
      console.error('Error creating lesson:', error);
      toast({
        title: "Error",
        description: "Failed to create lesson. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteLesson = async (lessonId: number) => {
    try {
      const response = await fetch(`/api/lessons/${lessonId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete lesson');
      }

      setLessons(prev => prev.filter(lesson => lesson.id !== lessonId));
      toast({
        title: "Lesson Deleted",
        description: "The lesson has been removed from your course.",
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
    navigate(`/lessons/${lessonId}/edit`);
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const items = Array.from(lessons);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setLessons(items);
  };

  const handleSaveCourse = async () => {
    if (!formData.title.trim() || !formData.description.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in both title and description.",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);

    try {
      const courseData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        hashtags: formData.hashtags,
        estimatedTime: formData.estimatedTime || '30 minutes',
        thumbnail: formData.thumbnail || '',
        published: formData.published,
        categoryId: parseInt(formData.categoryId) || 1,
        authorId: parseInt(user?.id || '1'),
        price: 0, // Always set to 0 since we removed pricing
      };

      const url = isEditing ? `/api/courses/${courseId}` : '/api/courses';
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(courseData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to save course: ${response.status} ${errorText}`);
      }

      const savedCourse = await response.json();

      toast({
        title: isEditing ? "Course Updated" : "Course Created",
        description: `Your course "${formData.title}" has been ${isEditing ? 'updated' : 'created'} successfully.`,
      });

      if (!isEditing) {
        navigate(`/courses/${savedCourse.id}/edit`);
      }

    } catch (error) {
      console.error('Error saving course:', error);
      toast({
        title: "Error",
        description: "Failed to save course. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </div>
    );
  }

  // Check if this is a language-themed course and render the themed editor
  if (isEditing && currentCourse && currentCourse.lessonTheme === 'language-learning') {
    console.log('🌍 Rendering LanguageLearningCourseEditor for:', currentCourse.title);
    
    const handleLanguageSave = async (savedCourse: any) => {
      console.log('Language course save requested:', savedCourse);
      navigate(`/courses/${savedCourse.id}`);
    };

    const handleLanguageCancel = () => {
      navigate(`/courses/${courseId}`);
    };

    const handleLanguageEditLesson = (lessonId: number) => {
      navigate(`/courses/${courseId}/edit-lesson/${lessonId}`);
    };

    const handleLanguageCreateLesson = () => {
      navigate(`/courses/${courseId}/edit-lesson`);
    };

    return (
      <LanguageLearningCourseEditor
        course={currentCourse}
        lessons={currentLessons || []}
        onSave={handleLanguageSave}
        onCancel={handleLanguageCancel}
        onEditLesson={handleLanguageEditLesson}
        onCreateLesson={handleLanguageCreateLesson}
      />
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex items-center mb-6">
        <Button
          variant="ghost"
          onClick={() => navigate(isCreating ? '/courses' : `/courses/${courseId}`)}
          className="mr-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <h1 className="text-3xl font-bold">
          {isEditing ? 'Edit Course' : 'Create New Course'}
        </h1>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="details">Course Details</TabsTrigger>
          <TabsTrigger value="lessons">Lessons</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Course Information</CardTitle>
              <CardDescription>
                Enter the basic details for your course
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="title">Course Title *</Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter course title..."
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe what students will learn..."
                  className="mt-1 min-h-[100px]"
                />
              </div>

              <div>
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.categoryId}
                  onValueChange={(value) => handleSelectChange('categoryId', value)}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.isArray(categories) && categories.map((category: any) => (
                      <SelectItem key={category.id} value={category.id.toString()}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="estimatedTime">Estimated Duration</Label>
                <Input
                  id="estimatedTime"
                  name="estimatedTime"
                  value={formData.estimatedTime}
                  onChange={handleInputChange}
                  placeholder="e.g., 2 hours, 30 minutes..."
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="hashtags">Hashtags</Label>
                <div className="mt-1 space-y-2">
                  <div className="flex space-x-2">
                    <Input
                      value={currentHashtag}
                      onChange={(e) => setCurrentHashtag(e.target.value)}
                      placeholder="Add a hashtag..."
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddHashtag();
                        }
                      }}
                    />
                    <Button type="button" onClick={handleAddHashtag}>
                      Add
                    </Button>
                  </div>
                  {formData.hashtags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {formData.hashtags.map((hashtag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary/10 text-primary"
                        >
                          #{hashtag}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="ml-1 h-4 w-4 p-0"
                            onClick={() => handleRemoveHashtag(hashtag)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lessons" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Course Lessons</CardTitle>
              <CardDescription>
                Add and organize your course lessons
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  {lessons.length === 0 
                    ? "Your course doesn't have any lessons yet. Add your first lesson to get started."
                    : "Drag and drop to reorder your lessons. Click edit to modify lesson content."}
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
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <Card>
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
                        formData.description ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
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

export default SimplifiedCourseEditor;