import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/components/AuthProvider';
import useCourseStore from '@/store/useCourseStore';
import { Course } from '@/types';
import { 
  Book, 
  Plus, 
  Loader2, 
  Clock, 
  User, 
  Star, 
  Edit,
  Eye,
  Pencil,
  Trash2,
  Settings,
  MoreHorizontal
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { queryClient } from '@/lib/queryClient';

const MyCourses = () => {
  const { isAuthenticated, user } = useAuth();
  const { categories, fetchCategories } = useCourseStore();
  const [isLoading, setIsLoading] = useState(true);
  const [courses, setCourses] = useState<Course[]>([]);
  const { toast } = useToast();
  
  const fetchMyCourses = async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      
      // First try to get the courses directly
      let fetchedCourses = [];
      try {
        const response = await fetch(`/api/courses/author/${user.id}`);
        if (response.ok) {
          const text = await response.text();
          fetchedCourses = text ? JSON.parse(text) : [];
        }
      } catch (e) {
        console.log('Error fetching courses by author, trying alternative method');
        fetchedCourses = [];
      }
      
      // If no courses found or error occurred, get all courses and filter by author
      if (fetchedCourses.length === 0) {
        const allCoursesResponse = await fetch('/api/courses');
        if (allCoursesResponse.ok) {
          const text = await allCoursesResponse.text();
          const allCourses = text ? JSON.parse(text) : [];
          fetchedCourses = allCourses.filter(course => course.authorId === user.id);
        }
      }
      
      // Ensure each course has all required fields with defaults
      const processedCourses = fetchedCourses.map(course => ({
        ...course,
        rating: course.rating || 0,
        lessonCount: course.lessonCount || 0,
        enrollmentCount: course.enrollmentCount || 0,
        estimatedTime: course.estimatedTime || 'Self-paced',
        thumbnail: course.thumbnail || null,
        category: course.category || { id: course.categoryId, name: 'General' },
        author: course.author || {
          id: user.id,
          displayName: user.displayName || user.email || 'Unknown Author',
          avatar: user.avatar || null
        },
        authorName: course.authorName || user.displayName || user.email || 'Unknown Author',
        authorId: course.authorId || user.id,
        published: course.published !== undefined ? course.published : false,
        createdAt: course.createdAt || new Date().toISOString(),
        updatedAt: course.updatedAt || new Date().toISOString()
      }));
      
      console.log(`Debug: Setting ${processedCourses.length} courses in MyCourses page:`, processedCourses.map(c => ({id: c.id, title: c.title})));
      setCourses(processedCourses);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load your courses. Please try again.",
        variant: "destructive",
      });
      console.error("Error fetching courses:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePublishCourse = async (courseId: number) => {
    try {
      const response = await fetch(`/api/courses/${courseId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ published: true }),
      });
      
      if (response.ok) {
        toast({
          title: "Success",
          description: "Course published successfully",
        });
        fetchMyCourses();
      } else {
        toast({
          title: "Error",
          description: "Failed to publish course",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to publish course",
        variant: "destructive",
      });
    }
  };

  const handleUnpublishCourse = async (courseId: number) => {
    try {
      const response = await fetch(`/api/courses/${courseId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ published: false }),
      });
      
      if (response.ok) {
        toast({
          title: "Success",
          description: "Course unpublished",
        });
        fetchMyCourses();
      } else {
        toast({
          title: "Error",
          description: "Failed to unpublish course",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to unpublish course",
        variant: "destructive",
      });
    }
  };

  const handleDeleteCourse = async (courseId: number) => {
    if (!confirm("Are you sure you want to delete this course? This action cannot be undone.")) {
      return;
    }

    try {
      const response = await fetch(`/api/courses/${courseId}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        toast({
          title: "Success",
          description: "Course deleted successfully",
        });
        fetchMyCourses();
      } else {
        toast({
          title: "Error",
          description: "Failed to delete course",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete course",
        variant: "destructive",
      });
    }
  };
  
  useEffect(() => {
    if (isAuthenticated) {
      fetchCategories();
      fetchMyCourses();
    }
  }, [isAuthenticated, user?.id]);
  
  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Card>
          <CardContent className="flex flex-col items-center py-12">
            <Book className="h-16 w-16 text-primary mb-4" />
            <h1 className="text-2xl font-bold text-center mb-2">Sign in to access your courses</h1>
            <p className="text-center text-gray-500 mb-6">
              You need to be logged in to view your created courses
            </p>
            <div className="flex gap-4">
              <Button asChild variant="outline">
                <Link href="/auth">Log in</Link>
              </Button>
              <Button asChild>
                <Link href="/auth?tab=register">Sign up</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-1">My Courses</h1>
          <p className="text-neutral-500">
            Manage the courses you've created
          </p>
        </div>
        
        <Button asChild>
          <Link href="/create-course">
            <Plus className="mr-2 h-4 w-4" />
            Create New Course
          </Link>
        </Button>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : courses.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-12">
            <Pencil className="h-16 w-16 text-neutral-300 mb-4" />
            <h2 className="text-xl font-bold text-center mb-2">You haven't created any courses yet</h2>
            <p className="text-center text-gray-500 mb-6">
              Share your knowledge by creating your first course
            </p>
            <Button asChild>
              <Link href="/create-course">Create Your First Course</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="mb-4 text-sm text-gray-600">
            Showing {courses.length} courses
          </div>
          <div className="grid grid-cols-1 gap-6">
            {courses.map(course => {
              const category = categories.find(c => c.id === course.categoryId);
              
              return (
                <Card key={course.id} className="overflow-hidden">
                  <div className="flex flex-col md:flex-row">
                    {course.thumbnail && (
                      <div className="md:w-48 h-32 md:h-auto overflow-hidden">
                        <img 
                          src={course.thumbnail} 
                          alt={course.title} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    
                    <div className="flex-grow p-6">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-xl font-semibold mb-2">{course.title}</h3>
                          <div className="flex flex-wrap gap-4 mb-2">
                            {category && (
                              <Badge variant="outline">{category.name}</Badge>
                            )}
                            <div className="flex items-center text-sm text-neutral-500">
                              <Clock className="mr-1 h-4 w-4" />
                              <span>{course.estimatedTime || 'Self-paced'}</span>
                            </div>
                            <div className="flex items-center text-sm text-neutral-500">
                              <User className="mr-1 h-4 w-4" />
                              <span>{course.enrollmentCount} students</span>
                            </div>
                            {course.price > 0 && (
                              <div className="flex items-center text-sm text-neutral-500">
                                <Star className="mr-1 h-4 w-4 text-accent-500" />
                                <span>{course.price}</span>
                              </div>
                            )}
                          </div>
                          
                          <div className="hidden md:block mt-4">
                            <p className="text-neutral-500 line-clamp-2">{course.description}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {course.published ? (
                            <Badge className="bg-green-50 text-green-700">Published</Badge>
                          ) : (
                            <Badge variant="outline" className="bg-amber-50 text-amber-700">Draft</Badge>
                          )}
                          
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Course Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem asChild>
                                <Link href={course.lessonTheme === 'galaxy' ? `/galaxy/${course.id}` : `/courses/${course.id}`}>
                                  <Eye className="mr-2 h-4 w-4" />
                                  View Course
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/courses/${course.id}/edit`}>
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit Course
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              {course.published ? (
                                <DropdownMenuItem onClick={() => handleUnpublishCourse(course.id)}>
                                  <Settings className="mr-2 h-4 w-4" />
                                  Unpublish
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onClick={() => handlePublishCourse(course.id)}>
                                  <Settings className="mr-2 h-4 w-4" />
                                  Publish
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem 
                                onClick={() => handleDeleteCourse(course.id)}
                                className="text-red-600 focus:text-red-600">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex md:flex-col justify-around border-t md:border-t-0 md:border-l border-neutral-200 p-4">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={course.lessonTheme === 'galaxy' ? `/galaxy/${course.id}` : `/courses/${course.id}`}>
                          <Eye className="mr-2 h-4 w-4" />
                          View
                        </Link>
                      </Button>
                      <Separator className="hidden md:block my-2" />
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/courses/${course.id}/themed-edit`}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </Link>
                      </Button>
                      <Separator className="hidden md:block my-2" />
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => course.published 
                          ? handleUnpublishCourse(course.id) 
                          : handlePublishCourse(course.id)
                        }
                      >
                        <Settings className="mr-2 h-4 w-4" />
                        {course.published ? 'Unpublish' : 'Publish'}
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCourses;