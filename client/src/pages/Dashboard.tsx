import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import useAuthStore from '@/store/useAuthStore';
import useUserStore from '@/store/useUserStore';
import useCourseStore from '@/store/useCourseStore';
import { 
  Book, 
  Plus, 
  Loader2, 
  Clock, 
  User, 
  Star, 
  ChevronRight, 
  CheckCircle, 
  Circle, 
  Edit,
  Eye
} from 'lucide-react';

const Dashboard = () => {
  const { isAuthenticated, user } = useAuthStore();
  const { 
    enrolledCourses, 
    createdCourses, 
    fetchEnrolledCourses, 
    fetchCreatedCourses, 
    isLoading 
  } = useUserStore();
  const { categories, fetchCategories } = useCourseStore();
  const [activeTab, setActiveTab] = useState('learning');
  const { toast } = useToast();
  
  useEffect(() => {
    if (isAuthenticated) {
      fetchEnrolledCourses();
      fetchCreatedCourses();
      fetchCategories();
    }
  }, [isAuthenticated, fetchEnrolledCourses, fetchCreatedCourses, fetchCategories]);
  
  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Card>
          <CardContent className="flex flex-col items-center py-12">
            <Book className="h-16 w-16 text-primary mb-4" />
            <h1 className="text-2xl font-bold text-center mb-2">Sign in to access your dashboard</h1>
            <p className="text-center text-gray-500 mb-6">
              Track your enrolled courses and manage your created content
            </p>
            <div className="flex gap-4">
              <Button asChild variant="outline">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild>
                <Link href="/register">Sign up</Link>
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
          <h1 className="text-3xl font-bold mb-1">My Dashboard</h1>
          <p className="text-neutral-500">
            Welcome back, {user?.displayName || 'Learner'}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center bg-accent-50 text-accent-700 px-4 py-2 rounded-lg">
            <Star className="h-5 w-5 mr-2 text-accent-500" />
            <div>
              <span className="font-semibold">{user?.currency || 0}</span>
              <span className="ml-2">currency</span>
            </div>
          </div>
          
          <Button asChild>
            <Link href="/create-course">
              <Plus className="mr-2 h-4 w-4" />
              Create Course
            </Link>
          </Button>
        </div>
      </div>
      
      <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-2 w-full max-w-md">
          <TabsTrigger value="learning">Learning</TabsTrigger>
          <TabsTrigger value="teaching">Teaching</TabsTrigger>
        </TabsList>
        
        {/* Learning Tab */}
        <TabsContent value="learning" className="space-y-6">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : enrolledCourses.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center py-12">
                <Book className="h-16 w-16 text-neutral-300 mb-4" />
                <h2 className="text-xl font-bold text-center mb-2">No enrolled courses yet</h2>
                <p className="text-center text-gray-500 mb-6">
                  Explore our catalog and start learning something new today
                </p>
                <Button asChild>
                  <Link href="/explore">Explore Courses</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              <h2 className="text-2xl font-bold">My Learning</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {enrolledCourses.map(enrollment => (
                  <Card key={enrollment.id} className="overflow-hidden flex flex-col">
                    {enrollment.course.thumbnail && (
                      <div className="h-40 overflow-hidden">
                        <img 
                          src={enrollment.course.thumbnail} 
                          alt={enrollment.course.title} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    
                    <CardContent className="flex-grow flex flex-col p-6">
                      <div className="mb-2">
                        {enrollment.completed ? (
                          <Badge className="bg-green-50 text-green-700 hover:bg-green-100">
                            Completed
                          </Badge>
                        ) : (
                          <Badge variant="outline">In Progress</Badge>
                        )}
                      </div>
                      
                      <h3 className="text-xl font-semibold mb-2">{enrollment.course.title}</h3>
                      
                      <div className="flex items-center text-sm text-neutral-500 mb-2">
                        <User className="mr-1 h-4 w-4" />
                        <span>{enrollment.author.displayName}</span>
                      </div>
                      
                      <div className="mt-2 mb-4">
                        <div className="flex justify-between text-sm mb-1">
                          <span>Progress</span>
                          <span>{enrollment.progress}%</span>
                        </div>
                        <Progress value={enrollment.progress} />
                      </div>
                      
                      <div className="mt-auto">
                        <Button className="w-full" asChild>
                          <Link href={`/courses/${enrollment.course.id}`}>
                            {enrollment.completed ? 'Review Course' : 'Continue Learning'}
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </TabsContent>
        
        {/* Teaching Tab */}
        <TabsContent value="teaching" className="space-y-6">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : createdCourses.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center py-12">
                <Book className="h-16 w-16 text-neutral-300 mb-4" />
                <h2 className="text-xl font-bold text-center mb-2">You haven't created any courses yet</h2>
                <p className="text-center text-gray-500 mb-6">
                  Share your knowledge and earn currency by creating your first course
                </p>
                <Button asChild>
                  <Link href="/create-course">Create Course</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">My Courses</h2>
                <Button asChild>
                  <Link href="/create-course">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Course
                  </Link>
                </Button>
              </div>
              
              <div className="space-y-4">
                {createdCourses.map(course => {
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
                              
                              <div className="hidden md:block mt-2">
                                <p className="text-neutral-500 line-clamp-2">{course.description}</p>
                              </div>
                            </div>
                            
                            <div>
                              {course.published ? (
                                <Badge className="bg-green-50 text-green-700">Published</Badge>
                              ) : (
                                <Badge variant="outline" className="bg-amber-50 text-amber-700">Draft</Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex md:flex-col justify-around border-t md:border-t-0 md:border-l border-neutral-200 p-4">
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/courses/${course.id}`}>
                              <Eye className="mr-2 h-4 w-4" />
                              View
                            </Link>
                          </Button>
                          <Separator className="hidden md:block my-2" />
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/courses/${course.id}/edit`}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Dashboard;
