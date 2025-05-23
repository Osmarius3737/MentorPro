import { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/components/AuthProvider';
import LearningPathVisualizer from '@/components/LearningPathVisualizer';
import SkillTree from '@/components/SkillTree';
import { 
  ArrowLeft,
  Loader2, 
  BookOpen, 
  Edit,
  Eye,
  Map,
  Settings
} from 'lucide-react';

const LearningPathPage = () => {
  const [matchRoute, params] = useRoute('/courses/:courseId/learning-path');
  const courseId = matchRoute ? parseInt(params.courseId) : null;
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('view');
  const [isAuthor, setIsAuthor] = useState(false);

  // Fetch course data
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

  // Check if user is the course author
  useEffect(() => {
    if (course && user) {
      setIsAuthor(course.authorId === user.id.toString());
    }
  }, [course, user]);

  // Handle node click in the visualizer
  const handleNodeClick = (nodeId: string) => {
    // In a real implementation, this would navigate to the appropriate lesson or content
    toast({
      title: "Node Selected",
      description: `You selected learning node: ${nodeId}`,
    });
  };

  // Handle saving path changes
  const handlePathChange = (updatedPath: any) => {
    // In a real implementation, this would save the updated path to the backend
    toast({
      title: "Path Updated",
      description: "Learning path changes have been saved.",
    });
  };

  if (isCourseLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="mr-2 h-6 w-6 animate-spin" />
          <span>Loading course details...</span>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-2">Course Not Found</h1>
              <p className="text-gray-500 mb-4">
                The course you're looking for doesn't exist or you don't have access to it.
              </p>
              <Button asChild>
                <a href="/courses">Browse Courses</a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Learning Path</h1>
          <p className="text-gray-500">
            {course.title}
          </p>
        </div>
        <Button variant="outline" asChild>
          <a href={`/courses/${courseId}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Course
          </a>
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="view" className="flex items-center">
            <Eye className="mr-2 h-4 w-4" />
            View Path
          </TabsTrigger>
          {isAuthor && (
            <TabsTrigger value="edit" className="flex items-center">
              <Edit className="mr-2 h-4 w-4" />
              Edit Path
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="view">
          <div className="space-y-6">
            <Tabs defaultValue="skill-tree">
              <TabsList className="mb-4">
                <TabsTrigger value="skill-tree">Skill Tree</TabsTrigger>
                <TabsTrigger value="path-view">Path View</TabsTrigger>
              </TabsList>
              
              <TabsContent value="skill-tree">
                <Card>
                  <CardHeader>
                    <CardTitle>Course Skill Tree</CardTitle>
                    <CardDescription>
                      Interactive visualization of skills and learning objectives
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <SkillTree 
                      courseId={courseId || 0}
                      onNodeClick={handleNodeClick}
                    />
                  </CardContent>
                  <CardFooter>
                    <p className="text-sm text-gray-500">
                      Click on any unlocked node to navigate to that content
                    </p>
                  </CardFooter>
                </Card>
              </TabsContent>
              
              <TabsContent value="path-view">
                <Card>
                  <CardHeader>
                    <CardTitle>Course Learning Path</CardTitle>
                    <CardDescription>
                      Visualize your learning journey through this course
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <LearningPathVisualizer 
                      courseId={courseId || 0}
                      onNodeClick={handleNodeClick}
                    />
                  </CardContent>
                  <CardFooter>
                    <p className="text-sm text-gray-500">
                      Click on any unlocked node to navigate to that content
                    </p>
                  </CardFooter>
                </Card>
              </TabsContent>
            </Tabs>

            <Card>
              <CardHeader>
                <CardTitle>About Learning Paths</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="bg-blue-100 p-2 rounded-full">
                      <Map className="h-5 w-5 text-blue-700" />
                    </div>
                    <div>
                      <h3 className="font-medium">Visual Learning Journey</h3>
                      <p className="text-gray-600 text-sm">
                        The learning path shows you how different lessons and activities connect, 
                        helping you understand your progress and what's coming next.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="bg-purple-100 p-2 rounded-full">
                      <BookOpen className="h-5 w-5 text-purple-700" />
                    </div>
                    <div>
                      <h3 className="font-medium">Multiple Learning Paths</h3>
                      <p className="text-gray-600 text-sm">
                        Some nodes offer branching paths, allowing you to choose specializations
                        or focus areas that align with your interests and goals.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="bg-green-100 p-2 rounded-full">
                      <Settings className="h-5 w-5 text-green-700" />
                    </div>
                    <div>
                      <h3 className="font-medium">Track Your Progress</h3>
                      <p className="text-gray-600 text-sm">
                        Completed nodes are marked in green, your current progress in yellow,
                        available nodes in blue, and locked nodes in gray.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {isAuthor && (
          <TabsContent value="edit">
            <Card>
              <CardHeader>
                <CardTitle>Edit Learning Path</CardTitle>
                <CardDescription>
                  Customize the learning path for your students
                </CardDescription>
              </CardHeader>
              <CardContent>
                <LearningPathVisualizer 
                  courseId={courseId || 0}
                  editable={true}
                  onPathChange={handlePathChange}
                />
              </CardContent>
              <CardFooter>
                <p className="text-sm text-gray-500">
                  Drag nodes to rearrange them, then click Save Changes to update the path
                </p>
              </CardFooter>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
};

export default LearningPathPage;