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
        thumbnailUrl: course.thumbnail || '',  // Changed thumbnailUrl to thumbnail to match database schema
        published: course.published || false,
        theme: course.theme || 'galaxy'
      });
      
      if (course.thumbnail) {
        setImagePreview(course.thumbnail);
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
        thumbnail: values.thumbnailUrl || '', // Changed thumbnailUrl to thumbnail to match database schema
        published: values.published,
        theme: values.theme,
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
              <CardTitle>Course Visualization</CardTitle>
              <CardDescription>
                Choose how your lessons and course content will be visually represented to learners.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="theme"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Theme Style</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      defaultValue={field.value}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a visualization style" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="galaxy">Cosmic Learning Map</SelectItem>
                        <SelectItem value="livingcircles">Living Circles</SelectItem>
                        <SelectItem value="riverofcircles">River of Circles</SelectItem>
                        <SelectItem value="garden">AI Gardener</SelectItem>
                        <SelectItem value="pixelrpg">Pixel RPG</SelectItem>
                        <SelectItem value="dna">DNA Helix</SelectItem>
                        <SelectItem value="standard">Standard List</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Each visualization style offers a unique metaphor for the learning journey.
                    </FormDescription>
                  </FormItem>
                )}
              />

              {/* Theme Preview */}
              <div className="mt-4">
                <Label>Preview</Label>
                <div className="aspect-video rounded-lg bg-muted relative overflow-hidden border mt-2">
                  {form.watch("theme") === 'galaxy' && (
                    <div className="w-full h-full bg-gradient-to-br from-indigo-950 via-purple-900 to-blue-950 p-6 flex items-center justify-center">
                      <div className="relative w-full max-w-md">
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full bg-indigo-600/20 blur-xl"></div>
                        <div className="relative z-10 grid grid-cols-3 gap-4">
                          {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} className={`flex items-center justify-center rounded-full ${i <= 3 ? 'bg-indigo-700' : 'bg-indigo-950 border border-indigo-700/50'} transition-all duration-300 w-16 h-16 mx-auto`}>
                              <span className="text-indigo-200 font-medium">{i}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {form.watch("theme") === 'livingcircles' && (
                    <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 p-6 flex items-center justify-center">
                      <div className="grid grid-cols-3 gap-5 mx-auto">
                        {[1, 2, 3, 4, 5, 6].map((i) => {
                          const colors = [
                            "bg-green-500", "bg-yellow-500", "bg-purple-500", 
                            "bg-blue-400", "bg-indigo-500", "bg-gray-500"
                          ];
                          return (
                            <div key={i} className="relative group">
                              <div className={`w-16 h-16 ${colors[i-1]} rounded-full flex items-center justify-center text-white font-bold transition-all duration-300`}>
                                <span>{i}</span>
                              </div>
                              <div className="w-16 text-center mt-1 text-xs font-medium">Lesson {i}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  
                  {form.watch("theme") === 'riverofcircles' && (
                    <div className="w-full h-full bg-gradient-to-b from-cyan-100 to-blue-300 p-6 flex items-center justify-center overflow-hidden">
                      <div className="relative w-full">
                        <div className="absolute inset-x-0 h-32 bg-blue-500/40 top-1/2 -translate-y-1/2 rounded-full"></div>
                        <div className="relative z-10 flex flex-wrap justify-center items-center gap-4">
                          {[1, 2, 3, 4, 5, 6].map((i) => {
                            // Simplified - avoid destructuring patterns
                            const circleSize = i % 3 === 0 ? '60px' : '46px';
                            const colorStyles = [
                              "bg-gradient-to-br from-slate-300 to-slate-400",
                              "bg-gradient-to-br from-amber-200 to-amber-300", 
                              "bg-gradient-to-br from-slate-100 to-slate-200"
                            ];
                            const colorClass = i <= 2 ? colorStyles[0] : (i <= 4 ? colorStyles[1] : colorStyles[2]);
                            
                            return (
                              <div key={i}>
                                <div 
                                  className={`${colorClass} rounded-full flex items-center justify-center font-bold shadow-md`}
                                  style={{
                                    width: circleSize,
                                    height: circleSize
                                  }}
                                >
                                  {i}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {form.watch("theme") === 'garden' && (
                    <div className="w-full h-full bg-gradient-to-b from-green-100 to-green-200 p-6 flex items-center justify-center">
                      <div className="relative w-full">
                        <div className="absolute top-4 right-4 w-12 h-12 rounded-full bg-yellow-300 opacity-80"></div>
                        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-amber-800 via-amber-700 to-transparent"></div>
                        <div className="relative z-10 flex justify-center items-end gap-8 pt-12">
                          {[1, 2, 3, 4, 5, 6].map((i) => {
                            // Define plant icons array directly in the map function
                            const plantIcons = ["🌱", "🌿", "🌸", "🌱", "🌿", "🥀"];
                            return (
                              <div key={i} className="flex flex-col items-center mb-6">
                                <div className="mt-auto">
                                  <div className="text-2xl mb-1">{plantIcons[i-1]}</div>
                                  <div className="w-10 h-6 bg-gradient-to-r from-orange-600 to-orange-400 mx-auto rounded-t-xl"></div>
                                </div>
                                <div className="mt-2 text-xs font-medium">Lesson {i}</div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {form.watch("theme") === 'pixelrpg' && (
                    <div className="w-full h-full bg-blue-500 p-6 flex items-center justify-center" style={{ backgroundImage: 'linear-gradient(rgba(91, 110, 225, 1) 80%, rgba(83, 201, 74, 1) 80%)' }}>
                      <div className="w-full max-w-md space-y-4">
                        {[1, 2, 3].map((i) => {
                          // Compute style and icon directly
                          const alignment = i === 1 ? 'ml-auto w-4/5' : 'mr-auto w-4/5';
                          const icon = i === 1 ? '✓' : (i === 2 ? '▶' : '!');
                          
                          return (
                            <div 
                              key={i} 
                              className={`
                                p-3 bg-white border-2 border-black border-b-4 border-r-4 
                                shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]
                                ${alignment}
                              `}
                            >
                              <div className="flex items-center">
                                <span className="mr-2">{icon}</span>
                                <div className="font-bold text-sm">Lesson {i}</div>
                              </div>
                              <div className="text-xs mt-1 opacity-70">Description for lesson {i}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  
                  {form.watch("theme") === 'dna' && (
                    <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 p-6 flex items-center justify-center">
                      <div className="relative w-full max-w-md min-h-[150px]">
                        <svg 
                          width="100%" 
                          height="100%" 
                          viewBox="0 0 100 100" 
                          preserveAspectRatio="none" 
                          className="absolute inset-0"
                        >
                          <path 
                            d="M30,0 Q10,25 30,50 Q50,75 30,100" 
                            fill="none" 
                            stroke="#3b82f6" 
                            strokeWidth="2"
                          />
                          <path 
                            d="M70,0 Q90,25 70,50 Q50,75 70,100" 
                            fill="none" 
                            stroke="#3b82f6" 
                            strokeWidth="2"
                          />
                        </svg>
                        
                        <div className="relative z-10">
                          <div className="flex justify-start mb-8">
                            <div className="w-48 p-3 bg-green-100 border-2 border-green-400 rounded-lg shadow-sm">
                              <div className="flex items-center">
                                <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center mr-2">
                                  <span className="font-bold">1</span>
                                </div>
                                <span className="font-medium text-sm">Lesson 1</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex justify-end mb-8">
                            <div className="w-48 p-3 bg-blue-100 border-2 border-blue-400 rounded-lg shadow-sm">
                              <div className="flex items-center">
                                <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center mr-2">
                                  <span className="font-bold">2</span>
                                </div>
                                <span className="font-medium text-sm">Lesson 2</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {form.watch("theme") === 'standard' && (
                    <div className="w-full h-full bg-background p-6 flex items-center justify-center">
                      <div className="w-full max-w-md space-y-2">
                        {[1, 2, 3, 4, 5, 6].map((i) => {
                          // Directly compute classes
                          const itemClass = i <= 3 ? 
                            'bg-primary/10 border-l-4 border-primary' : 
                            'bg-muted border-l-4 border-muted-foreground/20';
                          
                          return (
                            <div key={i} className={`p-3 rounded-md ${itemClass} flex items-center`}>
                              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center mr-3">
                                <span className="text-primary font-medium">{i}</span>
                              </div>
                              <div>
                                <div className="h-2.5 w-24 bg-primary/20 rounded"></div>
                                <div className="h-2 w-16 bg-muted-foreground/20 rounded mt-1"></div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  This visualization will be used when displaying your course's lessons to learners.
                </p>
              </div>
            </CardContent>
          </Card>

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