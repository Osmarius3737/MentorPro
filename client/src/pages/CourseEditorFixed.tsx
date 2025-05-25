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
  return (
    <Draggable draggableId={lesson.id.toString()} index={index}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className="bg-background/90 border border-border/40 hover:border-indigo-200/60 rounded-lg mb-2.5 p-3.5 flex items-center shadow-sm transition-all duration-200"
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
              className="text-indigo-500/80 hover:text-indigo-600 transition-colors"
            >
              <FileEdit className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => onDelete(lesson.id)}
              className="text-rose-500/80 hover:text-rose-600 transition-colors"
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
    <div className="border border-border/50 rounded-xl p-5 mb-4 bg-background/80 shadow-sm">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div>
            <Label htmlFor="lessonTitle" className="text-foreground/80">Lesson Title</Label>
            <Input
              id="lessonTitle"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter lesson title"
              className="mt-1.5 border-input/50 focus-visible:ring-indigo-400/40"
            />
          </div>
          <div className="flex justify-end space-x-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onCancel}
              className="border-indigo-200 hover:bg-indigo-50/50 text-indigo-600/80"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={!title.trim()}
              className="bg-indigo-500/80 hover:bg-indigo-600/90 text-white"
            >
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
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600/90 to-indigo-800/90">
            {isCreating ? 'Create New Course' : 'Edit Course'}
          </h1>
          <p className="text-gray-500 mt-1.5">
            {isCreating 
              ? 'Fill in the details below to create your course' 
              : 'Make changes to your course and lessons'}
          </p>
        </div>
        <Button 
          variant="outline" 
          asChild
          className="border-indigo-200/70 hover:bg-indigo-50/50 text-indigo-600/80 transition-colors self-start"
        >
          <a href={isCreating ? '/courses' : `/courses/${courseIdParam}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {isCreating ? 'Back to Courses' : 'Back to Course'}
          </a>
        </Button>
      </div>
      
      <div className="grid grid-cols-1 gap-8">
        {/* Course Details Section */}
        <Card className="border-border/40 shadow-sm rounded-xl overflow-hidden">
          <CardHeader className="bg-indigo-50/30 border-b border-border/30 pb-4">
            <CardTitle className="text-indigo-700/90 text-xl">Course Details</CardTitle>
            <CardDescription className="text-indigo-600/60">
              Basic information about your course
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-foreground/80">Course Title<span className="text-red-500">*</span></Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter course title"
                  className="border-input/40 focus-visible:ring-indigo-400/30"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description" className="text-foreground/80">Description<span className="text-red-500">*</span></Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your course"
                  rows={5}
                  className="border-input/40 focus-visible:ring-indigo-400/30 resize-none"
                  required
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="categoryId" className="text-foreground/80">Category<span className="text-red-500">*</span></Label>
                  <Select 
                    value={formData.categoryId} 
                    onValueChange={(value) => handleSelectChange('categoryId', value)}
                  >
                    <SelectTrigger className="border-input/40 focus-visible:ring-indigo-400/30">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Languages</SelectItem>
                      <SelectItem value="2">Programming</SelectItem>
                      <SelectItem value="3">Arts & Design</SelectItem>
                      <SelectItem value="4">Business</SelectItem>
                      <SelectItem value="5">Health & Fitness</SelectItem>
                      <SelectItem value="6">Mathematics</SelectItem>
                      <SelectItem value="7">Music</SelectItem>
                      <SelectItem value="8">Business & Management</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="price" className="text-foreground/80">Price (in platform currency)</Label>
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    min="0"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="0"
                    className="border-input/40 focus-visible:ring-indigo-400/30"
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
        <Card className="border-border/40 shadow-sm rounded-xl overflow-hidden">
          <CardHeader className="bg-indigo-50/30 border-b border-border/30 pb-4">
            <CardTitle className="text-indigo-700/90 text-xl">Course Lessons</CardTitle>
            <CardDescription className="text-indigo-600/60">
              Add and organize the lessons for your course
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {showAddLesson ? (
                <NewLessonForm 
                  onAddLesson={handleAddLesson} 
                  onCancel={() => setShowAddLesson(false)} 
                />
              ) : (
                <Button 
                  onClick={() => setShowAddLesson(true)}
                  className="mb-4 bg-indigo-500/80 hover:bg-indigo-600/90 text-white transition-colors"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Lesson
                </Button>
              )}
              
              {lessons.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-indigo-200/60 rounded-xl bg-indigo-50/20">
                  <p className="text-indigo-500/70 font-medium">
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
        
        <div className="flex justify-end space-x-4 mt-2">
          <Button
            variant="outline"
            onClick={() => navigate(isCreating ? '/courses' : `/courses/${courseIdParam}`)}
            className="border-indigo-200/70 hover:bg-indigo-50/50 text-indigo-600/80 transition-colors"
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