import { useState, useEffect } from 'react';
import { useRoute, useLocation, Link } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import SimpleLessonEditor from '@/components/SimpleLessonEditor';
import useCourseStore from '@/store/useCourseStore';
import useAuthStore from '@/store/useAuthStore';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { queryClient } from '@/lib/queryClient';
import { Course, Lesson } from '@/types';
import { 
  AlertCircle, 
  ArrowLeft, 
  Plus, 
  Loader2 
} from 'lucide-react';

const LessonEditorPage = () => {
  const [matchEditRoute, editParams] = useRoute('/courses/:courseId/edit-lesson/:lessonId?');
  const [matchCreateRoute] = useRoute('/create');
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuthStore();
  const { categories, fetchCategories } = useCourseStore();
  
  const [showCreateCourse, setShowCreateCourse] = useState(matchCreateRoute);
  const [showCreateLesson, setShowCreateLesson] = useState(false);
  const [courseFormData, setCourseFormData] = useState({
    title: '',
    description: '',
    categoryId: '',
    estimatedTime: '',
    price: '0',
    thumbnail: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Get courseId and lessonId from route params
  const courseId = matchEditRoute ? parseInt(editParams.courseId) : null;
  const lessonId = matchEditRoute && editParams.lessonId ? parseInt(editParams.lessonId) : null;
  
  // Fetch categories for dropdown
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);
  
  // Fetch course if editing
  const { data: course, isLoading: isLoadingCourse } = useQuery<Course>({
    queryKey: [`/api/courses/${courseId}`],
    enabled: !!courseId,
  });
  
  // Fetch lesson if editing
  const { data: lesson, isLoading: isLoadingLesson } = useQuery<Lesson>({
    queryKey: [`/api/lessons/${lessonId}`],
    enabled: !!lessonId,
  });
  
  // Fetch course lessons for ordering
  const { data: courseLessons = [] } = useQuery<Lesson[]>({
    queryKey: [`/api/courses/${courseId}/lessons`],
    enabled: !!courseId,
  });

  // Check authentication
  useEffect(() => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please log in to create or edit lessons.",
        variant: "destructive",
      });
      setLocation('/login');
    }
  }, [isAuthenticated, toast, setLocation]);

  // Handle course form input change
  const handleCourseFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCourseFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle course creation
  const handleCreateCourse = async () => {
    if (!user) return;
    
    // Validate form
    if (!courseFormData.title.trim()) {
      toast({
        title: "Title Required",
        description: "Please provide a title for the course.",
        variant: "destructive",
      });
      return;
    }
    
    if (!courseFormData.description.trim()) {
      toast({
        title: "Description Required",
        description: "Please provide a description for the course.",
        variant: "destructive",
      });
      return;
    }
    
    if (!courseFormData.categoryId) {
      toast({
        title: "Category Required",
        description: "Please select a category for the course.",
        variant: "destructive",
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const courseData = {
        title: courseFormData.title,
        description: courseFormData.description,
        categoryId: parseInt(courseFormData.categoryId),
        authorId: user.id,
        price: parseInt(courseFormData.price) || 0,
        estimatedTime: courseFormData.estimatedTime || undefined,
        thumbnail: courseFormData.thumbnail || undefined,
        published: false,
      };
      
      const response = await apiRequest('POST', '/api/courses', courseData);
      const newCourse = await response.json();
      
      toast({
        title: "Course Created",
        description: "Your course has been created. Now you can add lessons.",
      });
      
      // Clear form and show lesson editor
      setCourseFormData({
        title: '',
        description: '',
        categoryId: '',
        estimatedTime: '',
        price: '0',
        thumbnail: ''
      });
      
      setShowCreateCourse(false);
      setLocation(`/courses/${newCourse.id}/edit-lesson`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create course. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle course update
  const handleUpdateCourse = async () => {
    if (!user || !courseId || !course) return;
    
    setIsSubmitting(true);
    
    try {
      const courseData = {
        title: courseFormData.title || course.title,
        description: courseFormData.description || course.description,
        categoryId: parseInt(courseFormData.categoryId) || course.categoryId,
        price: parseInt(courseFormData.price) || course.price,
        estimatedTime: courseFormData.estimatedTime || course.estimatedTime,
        thumbnail: courseFormData.thumbnail || course.thumbnail,
      };
      
      await apiRequest('PUT', `/api/courses/${courseId}`, courseData);
      
      // Invalidate course query to refresh data
      queryClient.invalidateQueries({ queryKey: [`/api/courses/${courseId}`] });
      
      toast({
        title: "Course Updated",
        description: "Your course details have been updated.",
      });
      
      setShowCreateCourse(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update course. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Edit course button handler
  const handleEditCourse = () => {
    if (course) {
      setCourseFormData({
        title: course.title,
        description: course.description,
        categoryId: course.categoryId.toString(),
        estimatedTime: course.estimatedTime || '',
        price: course.price.toString(),
        thumbnail: course.thumbnail || ''
      });
      setShowCreateCourse(true);
    }
  };

  // Handle publish course
  const handlePublishCourse = async () => {
    if (!courseId) return;
    
    try {
      await apiRequest('PUT', `/api/courses/${courseId}`, { published: true });
      
      // Invalidate course query to refresh data
      queryClient.invalidateQueries({ queryKey: [`/api/courses/${courseId}`] });
      
      toast({
        title: "Course Published",
        description: "Your course is now available for enrollment!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to publish course. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Handle lesson creation/edit completion
  const handleLessonSaved = () => {
    // Close the lesson editor
    setShowCreateLesson(false);
    
    // Invalidate course lessons query to refresh data
    if (courseId) {
      queryClient.invalidateQueries({ queryKey: [`/api/courses/${courseId}/lessons`] });
    }
    
    toast({
      title: "Lesson Saved",
      description: "Your lesson has been saved successfully.",
    });
  };

  // If not authenticated, show loading
  if (!isAuthenticated) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  // If loading course/lesson, show loading
  if ((courseId && isLoadingCourse) || (lessonId && isLoadingLesson)) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-center items-center min-h-[40vh]">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  // If editing a course and it wasn't found
  if (courseId && !course && !isLoadingCourse) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardContent className="pt-6 flex flex-col items-center">
            <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Course Not Found</h1>
            <p className="text-gray-600 mb-6">
              The course you're trying to edit doesn't exist or you don't have permission to edit it.
            </p>
            <Button asChild>
              <Link href="/dashboard">Go to Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If trying to edit a specific lesson but it wasn't found
  if (lessonId && !lesson && !isLoadingLesson) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardContent className="pt-6 flex flex-col items-center">
            <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Lesson Not Found</h1>
            <p className="text-gray-600 mb-6">
              The lesson you're trying to edit doesn't exist or has been deleted.
            </p>
            {courseId && (
              <Button asChild>
                <Link href={`/courses/${courseId}/edit-lesson`}>Back to Course Editor</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // If showing the course creation form
  if (showCreateCourse) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Button 
          variant="outline" 
          className="mb-6" 
          onClick={() => {
            if (courseId) {
              setShowCreateCourse(false);
            } else {
              setLocation('/dashboard');
            }
          }}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {courseId ? 'Back to Course Editor' : 'Cancel'}
        </Button>
        
        <Card>
          <CardHeader>
            <CardTitle>{courseId ? 'Edit Course' : 'Create New Course'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Course Title</Label>
                <Input
                  id="title"
                  name="title"
                  value={courseFormData.title}
                  onChange={handleCourseFormChange}
                  placeholder="e.g., Introduction to Web Development"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={courseFormData.description}
                  onChange={handleCourseFormChange}
                  placeholder="Provide a detailed description of your course"
                  rows={5}
                  required
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="categoryId">Category</Label>
                  <Select 
                    name="categoryId" 
                    value={courseFormData.categoryId}
                    onValueChange={(value) => setCourseFormData(prev => ({ ...prev, categoryId: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category.id} value={category.id.toString()}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="price">Price (in currency points)</Label>
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    min="0"
                    value={courseFormData.price}
                    onChange={handleCourseFormChange}
                    placeholder="0 for free courses"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="estimatedTime">Estimated Time to Complete</Label>
                  <Input
                    id="estimatedTime"
                    name="estimatedTime"
                    value={courseFormData.estimatedTime}
                    onChange={handleCourseFormChange}
                    placeholder="e.g., 2 weeks, 5 hours"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="thumbnail">Thumbnail URL</Label>
                  <Input
                    id="thumbnail"
                    name="thumbnail"
                    value={courseFormData.thumbnail}
                    onChange={handleCourseFormChange}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
              </div>
              
              <div className="flex justify-end pt-4">
                <Button
                  type="button"
                  onClick={courseId ? handleUpdateCourse : handleCreateCourse}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {courseId ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    courseId ? 'Update Course' : 'Create Course'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If showing the lesson editor
  if (lessonId || showCreateLesson) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Button 
          variant="outline" 
          className="mb-6" 
          onClick={() => {
            setShowCreateLesson(false);
            if (lessonId) {
              setLocation(`/courses/${courseId}/edit-lesson`);
            }
          }}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Course Editor
        </Button>
        
        <SimpleLessonEditor
          courseId={courseId!}
          lesson={lesson}
          lessonOrder={courseLessons.length + 1}
          theme={course?.lessonTheme as 'standard' | 'galaxy' | 'dna' | 'pixel-rpg' || 'standard'}
          onSave={handleLessonSaved}
          onCancel={() => {
            setShowCreateLesson(false);
            if (lessonId) {
              setLocation(`/courses/${courseId}/edit-lesson`);
            }
          }}
        />
      </div>
    );
  }

  // Main course editor view with lessons list
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{course?.title || 'Course Editor'}</h1>
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            onClick={handleEditCourse}
          >
            Edit Course Details
          </Button>
          
          {course && !course.published && (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="default">Publish Course</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Publish Course</DialogTitle>
                  <DialogDescription>
                    Are you sure you want to publish this course? Once published, it will be visible to all users and available for enrollment.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline" onClick={() => {}}>Cancel</Button>
                  <Button onClick={handlePublishCourse}>Yes, Publish</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
          
          {course && course.published && (
            <div className="bg-green-100 text-green-800 py-2 px-4 rounded-md flex items-center">
              Published
            </div>
          )}
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Lessons</CardTitle>
            <Button onClick={() => setShowCreateLesson(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Lesson
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {courseLessons.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <h3 className="text-lg font-medium text-gray-900 mb-2">No lessons yet</h3>
              <p className="text-gray-500 mb-6">
                Start by adding your first lesson to this course
              </p>
              <Button onClick={() => setShowCreateLesson(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create First Lesson
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {courseLessons.map((lesson, index) => (
                <Card key={lesson.id} className="overflow-hidden">
                  <div className="flex justify-between items-center p-4 hover:bg-gray-50">
                    <div className="flex items-center">
                      <div className="bg-primary-100 text-primary font-medium rounded-full w-8 h-8 flex items-center justify-center mr-4">
                        {index + 1}
                      </div>
                      <div>
                        <h3 className="font-medium">{lesson.title}</h3>
                        <p className="text-sm text-gray-500">
                          Last updated: {new Date(lesson.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      onClick={() => setLocation(`/courses/${courseId}/edit-lesson/${lesson.id}`)}
                    >
                      Edit
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default LessonEditorPage;
