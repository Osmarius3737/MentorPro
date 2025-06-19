import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Save, 
  Plus, 
  Trash, 
  FileEdit, 
  Book, 
  Eye,
  ArrowLeft,
  GripVertical,
  Loader2,
  Hash,
  Clock,
  Users,
  BookOpen
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface Course {
  id?: number;
  title: string;
  description: string;
  categoryId: number;
  estimatedTime: string;
  hashtags: string[];
  published: boolean;
  thumbnail?: string;
  enrollmentCount?: number;
  rating?: number;
  authorId?: number;
  createdAt?: string;
  updatedAt?: string;
}

interface Lesson {
  id: number;
  courseId: number;
  title: string;
  content: string;
  order: number;
  type: string;
  createdAt: string;
  updatedAt: string;
}

interface Category {
  id: number;
  name: string;
}

interface CourseFormData {
  title: string;
  description: string;
  categoryId: number;
  estimatedTime: string;
  hashtags: string[];
  published: boolean;
  thumbnail: string;
}

const LessonItem: React.FC<{
  lesson: Lesson;
  index: number;
  onEdit: (lessonId: number) => void;
  onDelete: (lessonId: number) => void;
}> = ({ lesson, index, onEdit, onDelete }) => (
  <Draggable draggableId={lesson.id.toString()} index={index}>
    {(provided, snapshot) => (
      <div
        ref={provided.innerRef}
        {...provided.draggableProps}
        className={`bg-white dark:bg-gray-800 border rounded-lg p-4 mb-3 flex items-center transition-all duration-200 ${
          snapshot.isDragging ? 'shadow-lg scale-105' : 'shadow-sm hover:shadow-md'
        }`}
      >
        <div {...provided.dragHandleProps} className="mr-3 text-gray-400 hover:text-gray-600 cursor-move">
          <GripVertical className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-900 dark:text-gray-100">{lesson.title}</span>
            <Badge variant="secondary" className="text-xs">
              {lesson.type}
            </Badge>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Order: {lesson.order + 1}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => onEdit(lesson.id)}
            className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
          >
            <FileEdit className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => onDelete(lesson.id)}
            className="text-red-600 hover:text-red-800 hover:bg-red-50"
          >
            <Trash className="h-4 w-4" />
          </Button>
        </div>
      </div>
    )}
  </Draggable>
);

const NewLessonDialog: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateLesson: (title: string, type: string) => void;
}> = ({ open, onOpenChange, onCreateLesson }) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('text');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onCreateLesson(title.trim(), type);
      setTitle('');
      setType('text');
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Lesson</DialogTitle>
          <DialogDescription>
            Add a new lesson to your course. You can edit the content after creation.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="lesson-title">Lesson Title</Label>
            <Input
              id="lesson-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter lesson title..."
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="lesson-type">Lesson Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="text">Text Content</SelectItem>
                <SelectItem value="video">Video Lesson</SelectItem>
                <SelectItem value="quiz">Quiz</SelectItem>
                <SelectItem value="exercise">Exercise</SelectItem>
                <SelectItem value="assignment">Assignment</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!title.trim()}>
              Create Lesson
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export const SimpleCourseEditor: React.FC = () => {
  const { courseId } = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState<CourseFormData>({
    title: '',
    description: '',
    categoryId: 1,
    estimatedTime: '',
    hashtags: [],
    published: false,
    thumbnail: ''
  });

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [currentHashtag, setCurrentHashtag] = useState('');
  const [showNewLessonDialog, setShowNewLessonDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isCreating = !courseId || courseId === 'new';

  // Load categories
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  // Load course data if editing
  useEffect(() => {
    if (!isCreating) {
      const loadCourse = async () => {
        setIsLoading(true);
        try {
          const [courseResponse, lessonsResponse] = await Promise.all([
            apiRequest('GET', `/api/courses/${courseId}`),
            apiRequest('GET', `/api/courses/${courseId}/lessons`)
          ]);
          
          const courseData = await courseResponse.json();
          const lessonsData = await lessonsResponse.json();
          
          if (courseData) {
            setFormData({
              title: courseData.title || '',
              description: courseData.description || '',
              categoryId: courseData.categoryId || 1,
              estimatedTime: courseData.estimatedTime || '',
              hashtags: courseData.hashtags || [],
              published: courseData.published || false,
              thumbnail: courseData.thumbnail || ''
            });
          }
          
          if (lessonsData) {
            setLessons(lessonsData.sort((a: Lesson, b: Lesson) => a.order - b.order));
          }
        } catch (error) {
          toast({
            title: "Error",
            description: "Failed to load course data",
            variant: "destructive",
          });
        } finally {
          setIsLoading(false);
        }
      };
      
      loadCourse();
    }
  }, [courseId, isCreating]);

  const handleInputChange = (field: keyof CourseFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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

  const handleRemoveHashtag = (hashtag: string) => {
    setFormData(prev => ({
      ...prev,
      hashtags: prev.hashtags.filter(h => h !== hashtag)
    }));
  };

  const handleSaveCourse = async () => {
    if (!formData.title.trim()) {
      toast({
        title: "Validation Error",
        description: "Course title is required",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const courseData = {
        ...formData,
        categoryId: parseInt(formData.categoryId.toString())
      };

      const response = isCreating 
        ? await apiRequest('POST', '/api/courses', courseData)
        : await apiRequest('PUT', `/api/courses/${courseId}`, courseData);

      const responseData = await response.json();

      if (responseData) {
        toast({
          title: "Success",
          description: `Course ${isCreating ? 'created' : 'updated'} successfully`,
        });
        
        if (isCreating && responseData.id) {
          navigate(`/courses/${responseData.id}/edit`);
        } else {
          queryClient.invalidateQueries({ queryKey: ['/api/courses'] });
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to ${isCreating ? 'create' : 'update'} course`,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateLesson = async (title: string, type: string) => {
    if (!courseId || courseId === 'new') {
      toast({
        title: "Save Course First",
        description: "Please save the course before adding lessons",
        variant: "destructive",
      });
      return;
    }

    try {
      const lessonData = {
        title,
        courseId: parseInt(courseId),
        orderIndex: lessons.length,
        content: '',
        type
      };

      const response = await apiRequest('POST', '/api/lessons', lessonData);
      const responseData = await response.json();

      if (responseData && responseData.lesson) {
        setLessons(prev => [...prev, responseData.lesson]);
        toast({
          title: "Success",
          description: "Lesson created successfully",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create lesson",
        variant: "destructive",
      });
    }
  };

  const handleEditLesson = (lessonId: number) => {
    navigate(`/courses/${courseId}/lessons/${lessonId}/edit`);
  };

  const handleDeleteLesson = async (lessonId: number) => {
    try {
      await apiRequest('DELETE', `/api/lessons/${lessonId}`);
      setLessons(prev => prev.filter(lesson => lesson.id !== lessonId));
      toast({
        title: "Success",
        description: "Lesson deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete lesson",
        variant: "destructive",
      });
    }
  };

  const handleDragEnd = async (result: any) => {
    if (!result.destination) return;

    const items = Array.from(lessons);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update order values
    const updatedLessons = items.map((lesson, index) => ({
      ...lesson,
      order: index
    }));

    setLessons(updatedLessons);

    // Save order to backend
    try {
      await apiRequest('POST', '/api/lessons/reorder', {
        courseId: parseInt(courseId!),
        lessonIds: updatedLessons.map(l => l.id)
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save lesson order",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600 dark:text-gray-400">Loading course editor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/courses')}
              className="p-2"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                {isCreating ? 'Create New Course' : 'Edit Course'}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {isCreating ? 'Build your educational content' : 'Modify course details and lessons'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {!isCreating && (
              <Button 
                variant="outline" 
                onClick={() => navigate(`/courses/${courseId}`)}
                className="flex items-center gap-2"
              >
                <Eye className="h-4 w-4" />
                Preview
              </Button>
            )}
            <Button 
              onClick={handleSaveCourse}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {isCreating ? 'Create Course' : 'Save Changes'}
            </Button>
          </div>
        </div>

        <Tabs defaultValue="details" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="details" className="flex items-center gap-2">
              <Book className="h-4 w-4" />
              Course Details
            </TabsTrigger>
            <TabsTrigger value="lessons" className="flex items-center gap-2" disabled={isCreating}>
              <BookOpen className="h-4 w-4" />
              Lessons ({lessons.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>
                  Set up the fundamental details of your course
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="title">Course Title *</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      placeholder="Enter course title..."
                      className="text-lg"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select 
                      value={formData.categoryId.toString()} 
                      onValueChange={(value) => handleInputChange('categoryId', parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id.toString()}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Describe what students will learn in this course..."
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="estimatedTime" className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Estimated Time
                    </Label>
                    <Input
                      id="estimatedTime"
                      value={formData.estimatedTime}
                      onChange={(e) => handleInputChange('estimatedTime', e.target.value)}
                      placeholder="e.g., 2 hours, 1 week, etc."
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="thumbnail">Thumbnail URL</Label>
                    <Input
                      id="thumbnail"
                      value={formData.thumbnail}
                      onChange={(e) => handleInputChange('thumbnail', e.target.value)}
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="flex items-center gap-2">
                    <Hash className="h-4 w-4" />
                    Hashtags
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      value={currentHashtag}
                      onChange={(e) => setCurrentHashtag(e.target.value)}
                      placeholder="Add hashtag..."
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddHashtag();
                        }
                      }}
                    />
                    <Button 
                      type="button" 
                      onClick={handleAddHashtag}
                      disabled={!currentHashtag.trim()}
                    >
                      Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.hashtags.map((hashtag) => (
                      <Badge 
                        key={hashtag} 
                        variant="secondary" 
                        className="cursor-pointer hover:bg-red-100 hover:text-red-800"
                        onClick={() => handleRemoveHashtag(hashtag)}
                      >
                        #{hashtag} ×
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div>
                    <Label htmlFor="published" className="text-base font-medium">
                      Publish Course
                    </Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Make this course visible to students
                    </p>
                  </div>
                  <Switch
                    id="published"
                    checked={formData.published}
                    onCheckedChange={(checked) => handleInputChange('published', checked)}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="lessons" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5" />
                      Course Lessons
                    </CardTitle>
                    <CardDescription>
                      Organize and manage your course content
                    </CardDescription>
                  </div>
                  <Button 
                    onClick={() => setShowNewLessonDialog(true)}
                    className="flex items-center gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Add Lesson
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {lessons.length === 0 ? (
                  <div className="text-center py-12">
                    <BookOpen className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                      No lessons yet
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                      Start building your course by adding your first lesson
                    </p>
                    <Button 
                      onClick={() => setShowNewLessonDialog(true)}
                      className="flex items-center gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Create First Lesson
                    </Button>
                  </div>
                ) : (
                  <DragDropContext onDragEnd={handleDragEnd}>
                    <Droppable droppableId="lessons">
                      {(provided) => (
                        <div {...provided.droppableProps} ref={provided.innerRef}>
                          {lessons.map((lesson, index) => (
                            <LessonItem
                              key={lesson.id}
                              lesson={lesson}
                              index={index}
                              onEdit={handleEditLesson}
                              onDelete={handleDeleteLesson}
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
        </Tabs>

        <NewLessonDialog
          open={showNewLessonDialog}
          onOpenChange={setShowNewLessonDialog}
          onCreateLesson={handleCreateLesson}
        />
      </div>
    </div>
  );
};

export default SimpleCourseEditor;