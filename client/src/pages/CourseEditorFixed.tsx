import { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { 
  Card, 
  CardContent, 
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
import { useToast } from '@/hooks/use-toast';
import { 
  AlertCircle, 
  Plus, 
  GripVertical, 
  Trash, 
  Save, 
  ArrowLeft,
  FileEdit,
  Loader2
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import useCourseStore from '@/store/useCourseStore';
import { Lesson, Course } from '@/types';
import { apiRequest } from '@/lib/queryClient';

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
          className="bg-white border rounded-md mb-2 p-3 flex items-center"
        >
          <div {...provided.dragHandleProps} className="mr-3 text-gray-400 cursor-move">
            <GripVertical className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <span className="font-medium">{lesson.title}</span>
          </div>
          <div className="flex space-x-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => onEdit(lesson.id)}
              className="text-blue-600 hover:text-blue-800"
            >
              <FileEdit className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => onDelete(lesson.id)}
              className="text-red-600 hover:text-red-800"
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
    <div className="border rounded-md p-4 mb-4 bg-white">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div>
            <Label htmlFor="lessonTitle">Lesson Title</Label>
            <Input
              id="lessonTitle"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter lesson title"
              className="mt-1"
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
  // Get route parameters - check if we're editing or creating
  const [matchEdit, paramsEdit] = useRoute('/courses/:id/edit');
  const courseIdParam = matchEdit ? paramsEdit.id : null;
  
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

  const [isCreating, setIsCreating] = useState(!courseIdParam);
  const [isSaving, setIsSaving] = useState(false);
  const [showAddLesson, setShowAddLesson] = useState(false);
  
  // Course form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    categoryId: '',
    price: '0',
    estimatedTime: '',
    thumbnail: '',
    published: false,
  });
  
  // Lessons state
  const [lessons, setLessons] = useState<Lesson[]>([]);

  useEffect(() => {
    // If editing an existing course, load its data
    if (courseIdParam) {
      const courseId = parseInt(courseIdParam);
      fetchCourseWithDetails(courseId);
      fetchLessonsForCourse(courseId);
    }
  }, [courseIdParam, fetchCourseWithDetails, fetchLessonsForCourse]);

  useEffect(() => {
    // Populate form with current course data if available
    if (currentCourse) {
      setFormData({
        title: currentCourse.title,
        description: currentCourse.description,
        categoryId: currentCourse.categoryId.toString(),
        price: currentCourse.price.toString(),
        estimatedTime: currentCourse.estimatedTime || '',
        thumbnail: currentCourse.thumbnail || '',
        published: currentCourse.published,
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
      navigate('/auth');
    }
  }, [isLoading, isAuthenticated, toast, navigate]);

  // Check if user is the course author when editing
  useEffect(() => {
    if (!isCreating && currentCourse && user && currentCourse.authorId !== user.id.toString()) {
      toast({
        title: "Access Denied",
        description: "You can only edit your own courses.",
        variant: "destructive",
      });
      navigate('/courses');
    }
  }, [isCreating, currentCourse, user, navigate, toast]);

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

  const handleAddLesson = (title: string) => {
    const newLesson: Partial<Lesson> = {
      id: Date.now(), // Temporary ID, will be replaced when saved
      title,
      courseId: courseIdParam ? parseInt(courseIdParam) : 0,
      order: lessons.length,
      content: { blocks: [] },
    };
    
    setLessons(prev => [...prev, newLesson as Lesson]);
    setShowAddLesson(false);
  };

  const handleDeleteLesson = (lessonId: number) => {
    setLessons(prev => prev.filter(lesson => lesson.id !== lessonId));
  };

  const handleEditLesson = (lessonId: number) => {
    if (courseIdParam) {
      // Use the correct route format for lesson editing
      navigate(`/courses/${courseIdParam}/edit-lesson/${lessonId}`);
    } else {
      toast({
        title: "Save Course First",
        description: "You need to save the course before editing lessons.",
      });
    }
  };

  const handleDragEnd = (result: any) => {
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
  };

  const handleSaveCourse = async () => {
    if (!user) return;
    
    try {
      setIsSaving(true);
      
      // Prepare course data
      const courseData = {
        title: formData.title,
        description: formData.description,
        categoryId: parseInt(formData.categoryId),
        price: parseInt(formData.price),
        estimatedTime: formData.estimatedTime || null,
        thumbnail: formData.thumbnail || null,
        published: formData.published,
        authorId: user.id,
      };
      
      let savedCourse: Course;
      
      if (isCreating) {
        // Create new course
        const response = await apiRequest('POST', '/api/courses', courseData);
        savedCourse = await response.json();
        
        // Save lessons with the new course ID
        const lessonsToSave = lessons.map((lesson, index) => ({
          title: lesson.title,
          courseId: savedCourse.id,
          content: lesson.content,
          order: index,
        }));
        
        for (const lesson of lessonsToSave) {
          await apiRequest('POST', '/api/lessons', lesson);
        }
        
        toast({
          title: "Course Created",
          description: "Your course has been created successfully.",
        });
        
        navigate(`/courses/${savedCourse.id}`);
      } else if (currentCourse) {
        // Update existing course
        const response = await apiRequest('PUT', `/api/courses/${currentCourse.id}`, courseData);
        savedCourse = await response.json();
        
        // Update lesson order
        for (const lesson of lessons) {
          if (currentLessons.some(l => l.id === lesson.id)) {
            // Update existing lesson order
            await apiRequest('PUT', `/api/lessons/${lesson.id}`, {
              order: lesson.order
            });
          } else {
            // Add new lesson
            await apiRequest('POST', '/api/lessons', {
              title: lesson.title,
              courseId: currentCourse.id,
              content: lesson.content,
              order: lesson.order,
            });
          }
        }
        
        // Find and delete removed lessons
        const lessonIds = new Set(lessons.map(l => l.id));
        for (const originalLesson of currentLessons) {
          if (!lessonIds.has(originalLesson.id)) {
            await apiRequest('DELETE', `/api/lessons/${originalLesson.id}`);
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
      toast({
        title: "Save Failed",
        description: "There was an error saving the course. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading && !isCreating) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading course details...</span>
        </div>
      </div>
    );
  }

  if (error && !isCreating) {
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
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">
            {isCreating ? 'Create New Course' : 'Edit Course'}
          </h1>
          <p className="text-gray-500 mt-1">
            {isCreating 
              ? 'Fill in the details below to create your course' 
              : 'Make changes to your course and lessons'}
          </p>
        </div>
        <Button variant="outline" asChild>
          <a href={isCreating ? '/courses' : `/courses/${courseIdParam}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {isCreating ? 'Back to Courses' : 'Back to Course'}
          </a>
        </Button>
      </div>
      
      <div className="grid grid-cols-1 gap-8">
        {/* Course Details Section */}
        <Card>
          <CardHeader>
            <CardTitle>Course Details</CardTitle>
            <CardDescription>
              Basic information about your course
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Course Title<span className="text-red-500">*</span></Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter course title"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description<span className="text-red-500">*</span></Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your course"
                  rows={5}
                  required
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="categoryId">Category<span className="text-red-500">*</span></Label>
                  <Select 
                    value={formData.categoryId} 
                    onValueChange={(value) => handleSelectChange('categoryId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Languages</SelectItem>
                      <SelectItem value="2">Programming</SelectItem>
                      <SelectItem value="3">Arts & Design</SelectItem>
                      <SelectItem value="4">Business</SelectItem>
                      <SelectItem value="5">Health & Fitness</SelectItem>
                    </SelectContent>
                  </Select>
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
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="estimatedTime">Estimated Completion Time</Label>
                  <Input
                    id="estimatedTime"
                    name="estimatedTime"
                    value={formData.estimatedTime}
                    onChange={handleInputChange}
                    placeholder="e.g. 2 weeks, 5 hours, etc."
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="thumbnail">Thumbnail URL</Label>
                  <Input
                    id="thumbnail"
                    name="thumbnail"
                    value={formData.thumbnail}
                    onChange={handleInputChange}
                    placeholder="https://example.com/thumbnail.jpg"
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="published"
                  checked={formData.published}
                  onCheckedChange={(checked) => handleSwitchChange('published', checked)}
                />
                <Label htmlFor="published">Publish this course (make it available to students)</Label>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Course Lessons Section */}
        <Card>
          <CardHeader>
            <CardTitle>Course Lessons</CardTitle>
            <CardDescription>
              Add and organize the lessons for your course
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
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
                  <Plus className="mr-2 h-4 w-4" />
                  Add Lesson
                </Button>
              )}
              
              {lessons.length === 0 ? (
                <div className="text-center py-8 border border-dashed rounded-md">
                  <p className="text-gray-500">
                    No lessons yet. Click "Add Lesson" to create your first lesson.
                  </p>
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
                        {lessons.map((lesson, index) => (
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
        
        <div className="flex justify-end space-x-4">
          <Button
            variant="outline"
            onClick={() => navigate(isCreating ? '/courses' : `/courses/${courseIdParam}`)}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSaveCourse}
            disabled={
              !formData.title || 
              !formData.description || 
              !formData.categoryId || 
              isSaving
            }
          >
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Course
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CourseEditor;