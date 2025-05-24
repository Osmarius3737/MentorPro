import { useState, useEffect } from 'react';
import { useRoute, useLocation, Link } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/components/AuthProvider';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { apiRequest } from '@/lib/queryClient';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Edit,
  FilePlus,
  Image as ImageIcon,
  Loader2,
  MoreHorizontal,
  Play,
  Plus,
  Save,
  Settings,
  Trash2,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Eye,
  GripVertical,
  X,
  PlusCircle,
  Calendar,
  Clock,
  Tag,
  DollarSign
} from 'lucide-react';

// Define schema for course form
const formSchema = z.object({
  title: z.string().min(1, { message: "Title is required" }),
  description: z.string().min(1, { message: "Description is required" }),
  categoryId: z.string().min(1, { message: "Category is required" }),
  level: z.string(),
  price: z.string(),
  thumbnailUrl: z.string().optional(),
  published: z.boolean().default(false),
  theme: z.string().default("galaxy")
});

const NewCourseEditor = () => {
  // Get route parameters
  const [isMatchEdit, params] = useRoute('/courses/:id/edit');
  const [isMatchNew] = useRoute('/courses/new');
  
  const courseId = isMatchEdit ? parseInt(params.id) : null;
  const isNewCourse = isMatchNew;
  
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  
  // Form and state
  const [activeTab, setActiveTab] = useState('details');
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isReordering, setIsReordering] = useState(false);
  const [lessons, setLessons] = useState<any[]>([]);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // Form definition
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      categoryId: '',
      level: 'beginner',
      price: '0',
      thumbnailUrl: '',
      published: false,
      theme: 'galaxy'
    }
  });

  // Fetch categories for dropdown
  const { data: categories, isLoading: isCategoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await fetch('/api/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      return response.json();
    }
  });

  // Fetch course data if editing
  const { data: course, isLoading: isCourseLoading } = useQuery({
    queryKey: ['course', courseId],
    queryFn: async () => {
      if (!courseId) return null;
      const response = await fetch(`/api/courses/${courseId}`);
      if (!response.ok) throw new Error('Failed to fetch course');
      return response.json();
    },
    enabled: !!courseId
  });

  // Fetch lessons for the course if editing
  const { 
    data: lessonsData, 
    isLoading: isLessonsLoading,
    refetch: refetchLessons
  } = useQuery({
    queryKey: ['lessons', courseId],
    queryFn: async () => {
      if (!courseId) return [];
      const response = await fetch(`/api/courses/${courseId}/lessons`);
      if (!response.ok) throw new Error('Failed to fetch lessons');
      return response.json();
    },
    enabled: !!courseId
  });

  // Update form values when course data is loaded
  useEffect(() => {
    if (course) {
      form.reset({
        title: course.title || '',
        description: course.description || '',
        categoryId: course.categoryId?.toString() || '',
        level: course.level || 'beginner',
        price: course.price?.toString() || '0',
        thumbnailUrl: course.thumbnailUrl || '',
        published: course.published || false,
        theme: course.theme || 'galaxy'
      });
      
      if (course.thumbnailUrl) {
        setImagePreview(course.thumbnailUrl);
      }
    }
  }, [course, form]);

  // Update lessons state when lessons data is loaded
  useEffect(() => {
    if (lessonsData) {
      // Sort lessons by order
      const sortedLessons = [...lessonsData].sort((a, b) => a.order - b.order);
      setLessons(sortedLessons);
    }
  }, [lessonsData]);

  // Check authentication
  useEffect(() => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please log in to create or edit courses.",
        variant: "destructive",
      });
      navigate('/auth');
    }
  }, [isAuthenticated, toast, navigate]);

  // Check if the user is the course author when editing
  useEffect(() => {
    if (course && user && course.authorId !== user.id.toString()) {
      toast({
        title: "Access Denied",
        description: "You can only edit your own courses.",
        variant: "destructive",
      });
      navigate('/courses');
    }
  }, [course, user, navigate, toast]);

  // Handle form submission
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) return;
    
    try {
      setIsSaving(true);
      
      // Prepare course data
      const courseData = {
        title: values.title,
        description: values.description,
        categoryId: parseInt(values.categoryId),
        level: values.level,
        price: parseFloat(values.price),
        thumbnailUrl: values.thumbnailUrl || '',
        published: values.published,
        authorId: user.id
      };
      
      let savedCourse;
      
      if (courseId) {
        // Update existing course
        savedCourse = await apiRequest('PUT', `/api/courses/${courseId}`, courseData);
      } else {
        // Create new course
        savedCourse = await apiRequest('POST', '/api/courses', courseData);
      }
      
      // Show success message
      toast({
        title: courseId ? "Course Updated" : "Course Created",
        description: `Your course has been ${courseId ? 'updated' : 'created'} successfully.`,
      });
      
      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      if (courseId) {
        queryClient.invalidateQueries({ queryKey: ['course', courseId] });
      }
      
      // If creating a new course, navigate to edit page
      if (!courseId && savedCourse) {
        navigate(`/courses/${savedCourse.id || savedCourse}/edit`);
      }
      
    } catch (error) {
      console.error("Error saving course:", error);
      toast({
        title: "Save Failed",
        description: "There was an error saving the course. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Handle course deletion
  const handleDeleteCourse = async () => {
    if (!courseId) return;
    
    if (!window.confirm("Are you sure you want to delete this course? This action cannot be undone.")) {
      return;
    }
    
    try {
      setIsDeleting(true);
      
      await apiRequest('DELETE', `/api/courses/${courseId}`);
      
      toast({
        title: "Course Deleted",
        description: "Your course has been deleted successfully.",
      });
      
      // Invalidate courses query
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      
      // Navigate back to courses page
      navigate('/my-courses');
      
    } catch (error) {
      console.error("Error deleting course:", error);
      toast({
        title: "Delete Failed",
        description: "There was an error deleting the course. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Create a new lesson
  const handleAddLesson = () => {
    if (!courseId) return;
    navigate(`/courses/${courseId}/edit-lesson`);
  };

  // Edit an existing lesson
  const handleEditLesson = (lessonId: number) => {
    if (!courseId) return;
    navigate(`/courses/${courseId}/edit-lesson/${lessonId}`);
  };

  // Delete a lesson
  const handleDeleteLesson = async (lessonId: number) => {
    if (!window.confirm("Are you sure you want to delete this lesson? This action cannot be undone.")) {
      return;
    }
    
    try {
      await apiRequest('DELETE', `/api/lessons/${lessonId}`);
      
      toast({
        title: "Lesson Deleted",
        description: "The lesson has been deleted successfully.",
      });
      
      // Refetch lessons
      refetchLessons();
      
    } catch (error) {
      console.error("Error deleting lesson:", error);
      toast({
        title: "Delete Failed",
        description: "There was an error deleting the lesson. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Handle lesson reordering with drag and drop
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
    
    // Save new ordering to database
    try {
      setIsReordering(true);
      
      // Update each lesson's order
      for (const lesson of updatedLessons) {
        await apiRequest('PUT', `/api/lessons/${lesson.id}`, {
          ...lesson,
          courseId: courseId,
          order: lesson.order
        });
      }
      
      toast({
        title: "Order Updated",
        description: "Lesson order has been updated successfully.",
      });
      
    } catch (error) {
      console.error("Error updating lesson order:", error);
      toast({
        title: "Update Failed",
        description: "There was an error updating the lesson order. Please try again.",
        variant: "destructive",
      });
      
      // Revert to original order
      refetchLessons();
    } finally {
      setIsReordering(false);
    }
  };

  // Handle thumbnail image preview
  const handleImageUrlChange = (url: string) => {
    form.setValue('thumbnailUrl', url);
    setImagePreview(url);
  };

  if (isCourseLoading || isCategoriesLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading course details...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">
            {isNewCourse ? 'Create New Course' : 'Edit Course'}
          </h1>
          {!isNewCourse && course?.title && (
            <p className="text-gray-500 mt-1">{course.title}</p>
          )}
        </div>
        <Button variant="outline" asChild>
          <Link href="/my-courses">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to My Courses
          </Link>
        </Button>
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="w-full grid grid-cols-2 lg:grid-cols-3">
          <TabsTrigger value="details" className="flex items-center justify-center gap-2">
            <Settings className="h-4 w-4" />
            <span>Course Details</span>
          </TabsTrigger>
          {courseId && (
            <TabsTrigger value="lessons" className="flex items-center justify-center gap-2">
              <BookOpen className="h-4 w-4" />
              <span>Lessons</span>
            </TabsTrigger>
          )}
          <TabsTrigger value="settings" className="flex items-center justify-center gap-2">
            <Settings className="h-4 w-4" />
            <span>Advanced Settings</span>
          </TabsTrigger>
        </TabsList>
        
        {/* Course Details Tab */}
        <TabsContent value="details" className="space-y-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                  <CardDescription>
                    Set the title, description, and other basic details for your course.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Course Title<span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="Enter course title" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description<span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Enter course description" 
                            rows={5}
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="categoryId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category<span className="text-red-500">*</span></FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {categories && categories.map((category: any) => (
                                <SelectItem key={category.id} value={category.id.toString()}>
                                  {category.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="level"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Difficulty Level</FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="beginner">Beginner</SelectItem>
                              <SelectItem value="intermediate">Intermediate</SelectItem>
                              <SelectItem value="advanced">Advanced</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Course Media</CardTitle>
                  <CardDescription>
                    Add a thumbnail image for your course.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="thumbnailUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Thumbnail Image URL</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter image URL" 
                            value={field.value || ''}
                            onChange={(e) => handleImageUrlChange(e.target.value)}
                          />
                        </FormControl>
                        <FormDescription>
                          Enter a URL for your course thumbnail image
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {imagePreview && (
                    <div className="mt-4">
                      <Label>Preview</Label>
                      <div className="mt-2 border rounded-md overflow-hidden" style={{ maxWidth: '300px' }}>
                        <img 
                          src={imagePreview} 
                          alt="Thumbnail preview" 
                          className="w-full h-auto object-cover"
                          onError={() => setImagePreview(null)}
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              <div className="flex justify-end space-x-4 mt-8">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/my-courses')}
                >
                  Cancel
                </Button>
                
                <Button 
                  type="submit"
                  disabled={isSaving || form.formState.isSubmitting}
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
            </form>
          </Form>
        </TabsContent>
        
        {/* Lessons Tab */}
        {courseId && (
          <TabsContent value="lessons" className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle>Course Lessons</CardTitle>
                  <CardDescription>
                    Add and organize lessons for your course.
                  </CardDescription>
                </div>
                <Button onClick={handleAddLesson}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Lesson
                </Button>
              </CardHeader>
              <CardContent>
                {isLessonsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <span className="ml-2">Loading lessons...</span>
                  </div>
                ) : lessons.length === 0 ? (
                  <div className="text-center py-8 border-2 border-dashed rounded-md">
                    <BookOpen className="h-10 w-10 text-gray-400 mx-auto mb-3" />
                    <h3 className="text-lg font-medium text-gray-900 mb-1">No lessons yet</h3>
                    <p className="text-gray-500 mb-4">Start creating content for your course</p>
                    <Button onClick={handleAddLesson}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add First Lesson
                    </Button>
                  </div>
                ) : (
                  <div className="lessons-list space-y-4">
                    <p className="text-sm text-gray-500 italic">
                      Drag and drop to reorder lessons
                    </p>
                    
                    <DragDropContext onDragEnd={handleDragEnd}>
                      <Droppable droppableId="lessons">
                        {(provided) => (
                          <div
                            {...provided.droppableProps}
                            ref={provided.innerRef}
                            className="space-y-2"
                          >
                            {lessons.map((lesson, index) => (
                              <Draggable
                                key={lesson.id}
                                draggableId={lesson.id.toString()}
                                index={index}
                              >
                                {(provided) => (
                                  <div
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    className="flex items-center p-3 bg-gray-50 border rounded-md"
                                  >
                                    <div
                                      {...provided.dragHandleProps}
                                      className="mr-3 cursor-grab text-gray-400 hover:text-gray-600"
                                    >
                                      <GripVertical size={18} />
                                    </div>
                                    
                                    <div className="flex-1">
                                      <h4 className="font-medium">
                                        {lesson.title}
                                      </h4>
                                    </div>
                                    
                                    <div className="flex items-center gap-2">
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleEditLesson(lesson.id)}
                                      >
                                        <Edit size={14} className="mr-1" />
                                        Edit
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                        onClick={() => handleDeleteLesson(lesson.id)}
                                      >
                                        <Trash2 size={14} />
                                      </Button>
                                    </div>
                                  </div>
                                )}
                              </Draggable>
                            ))}
                            {provided.placeholder}
                          </div>
                        )}
                      </Droppable>
                    </DragDropContext>
                    
                    {isReordering && (
                      <div className="flex items-center justify-center py-4 text-sm text-gray-500">
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Saving lesson order...
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex justify-between">
                <div>
                  <span className="text-sm text-gray-500">
                    {lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'} in this course
                  </span>
                </div>
                <Button
                  variant="outline"
                  onClick={handleAddLesson}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Lesson
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        )}
        
        {/* Advanced Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Publication Settings</CardTitle>
              <CardDescription>
                Control the visibility and pricing of your course.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Form {...form}>
                <form className="space-y-6">
                  <FormField
                    control={form.control}
                    name="published"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">
                            Publish Course
                          </FormLabel>
                          <FormDescription>
                            Make this course visible to students in the course catalog
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Course Price (in points)</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <DollarSign className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                            <Input 
                              type="number" 
                              min="0"
                              placeholder="Enter price" 
                              className="pl-10"
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormDescription>
                          Set to 0 for a free course
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </form>
              </Form>
              
              <Separator />
              
              {courseId && (
                <div>
                  <h3 className="text-lg font-medium mb-4">Danger Zone</h3>
                  <div className="rounded-md border border-red-200 bg-red-50 p-4">
                    <div className="flex items-start">
                      <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 mr-3" />
                      <div>
                        <h4 className="font-medium text-red-800">Delete Course</h4>
                        <p className="text-sm text-red-700 mb-4">
                          Once deleted, this course and all its lessons will be permanently removed.
                          This action cannot be undone.
                        </p>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={handleDeleteCourse}
                          disabled={isDeleting}
                        >
                          {isDeleting ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Deleting...
                            </>
                          ) : (
                            <>
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete Course
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button 
                onClick={form.handleSubmit(onSubmit)}
                disabled={isSaving || form.formState.isSubmitting}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Settings
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default NewCourseEditor;