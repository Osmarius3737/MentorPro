import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import CourseManagementCard from '@/components/CourseManagementCard';
import useCourseStore from '@/store/useCourseStore';
import { useToast } from '@/hooks/use-toast';
import { 
  Search, 
  Plus, 
  Filter, 
  Grid2X2, 
  List,
  BarChart3,
  BookOpen,
  Users,
  TrendingUp,
  Eye,
  EyeOff,
  RefreshCw,
  Download,
  Upload,
  Settings,
  Sparkles,
  Star
} from 'lucide-react';

interface CourseStats {
  totalCourses: number;
  publishedCourses: number;
  draftCourses: number;
  totalEnrollments: number;
  averageRating: number;
  totalLessons: number;
}

const CourseManagement = () => {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [sortBy, setSortBy] = useState('updated'); // 'updated', 'created', 'enrollments', 'rating'
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [courseStats, setCourseStats] = useState<CourseStats>({
    totalCourses: 0,
    publishedCourses: 0,
    draftCourses: 0,
    totalEnrollments: 0,
    averageRating: 0,
    totalLessons: 0
  });
  
  const { toast } = useToast();
  
  const { 
    categories, 
    featuredCourses, 
    coursesByCategory,
    fetchCategories, 
    fetchFeaturedCourses,
    fetchCoursesByCategory: fetchCoursesByCategoryFn,
    isLoading,
    error
  } = useCourseStore();

  // Fetch course statistics
  useEffect(() => {
    fetchCourseStatistics();
  }, []);

  // Initialize data
  useEffect(() => {
    fetchCategories();
    fetchFeaturedCourses();
    fetchCoursesByCategoryFn(null);
  }, [fetchCategories, fetchFeaturedCourses, fetchCoursesByCategoryFn]);

  const fetchCourseStatistics = async () => {
    try {
      const response = await fetch('/api/courses/statistics');
      if (response.ok) {
        const stats = await response.json();
        setCourseStats(stats);
      }
    } catch (error) {
      console.warn('Failed to fetch course statistics');
    }
  };

  const handleCreateCourse = () => {
    setLocation('/courses/create');
  };

  const handleImportCourse = () => {
    // TODO: Implement course import functionality
    toast({
      title: "Import Course",
      description: "Course import feature coming soon",
    });
  };

  const handleExportAll = async () => {
    try {
      const response = await fetch('/api/courses/export', {
        method: 'GET',
      });
      
      if (!response.ok) {
        throw new Error('Export failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `courses-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Export completed",
        description: "Your courses have been exported successfully",
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Could not export courses. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleRefresh = () => {
    fetchCategories();
    fetchFeaturedCourses();
    fetchCoursesByCategoryFn(null);
    fetchCourseStatistics();
    toast({
      title: "Refreshed",
      description: "Course data has been updated",
    });
  };

  const filteredCourses = featuredCourses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'published' && course.published) ||
                         (statusFilter === 'draft' && !course.published);
    
    return matchesSearch && matchesStatus;
  });

  const sortedCourses = [...filteredCourses].sort((a, b) => {
    switch (sortBy) {
      case 'created':
        return new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime();
      case 'updated':
        return new Date(b.updatedAt || '').getTime() - new Date(a.updatedAt || '').getTime();
      case 'enrollments':
        return (b.enrollmentCount || 0) - (a.enrollmentCount || 0);
      case 'rating':
        return (b.averageRating || 0) - (a.averageRating || 0);
      default:
        return 0;
    }
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Course Management</h1>
              <p className="text-gray-600">Manage your courses, track performance, and create new content</p>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button variant="outline" onClick={handleRefresh}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              
              <Button variant="outline" onClick={handleImportCourse}>
                <Upload className="h-4 w-4 mr-2" />
                Import
              </Button>
              
              <Button variant="outline" onClick={handleExportAll}>
                <Download className="h-4 w-4 mr-2" />
                Export All
              </Button>
              
              <Button onClick={handleCreateCourse} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                <Plus className="h-4 w-4 mr-2" />
                Create Course
              </Button>
            </div>
          </div>

          {/* Statistics Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
            <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm">Total Courses</p>
                    <p className="text-2xl font-bold">{courseStats.totalCourses}</p>
                  </div>
                  <BookOpen className="h-8 w-8 text-blue-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm">Published</p>
                    <p className="text-2xl font-bold">{courseStats.publishedCourses}</p>
                  </div>
                  <Eye className="h-8 w-8 text-green-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white border-0">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-yellow-100 text-sm">Drafts</p>
                    <p className="text-2xl font-bold">{courseStats.draftCourses}</p>
                  </div>
                  <EyeOff className="h-8 w-8 text-yellow-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100 text-sm">Enrollments</p>
                    <p className="text-2xl font-bold">{courseStats.totalEnrollments}</p>
                  </div>
                  <Users className="h-8 w-8 text-purple-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-orange-100 text-sm">Avg Rating</p>
                    <p className="text-2xl font-bold">{courseStats.averageRating.toFixed(1)}</p>
                  </div>
                  <Star className="h-8 w-8 text-orange-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white border-0">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-indigo-100 text-sm">Total Lessons</p>
                    <p className="text-2xl font-bold">{courseStats.totalLessons}</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-indigo-200" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Filters and Controls */}
        <Card className="mb-6 border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
              <div className="flex flex-col sm:flex-row gap-4 flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search courses..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Courses</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="draft">Drafts</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="updated">Last Updated</SelectItem>
                    <SelectItem value="created">Date Created</SelectItem>
                    <SelectItem value="enrollments">Enrollments</SelectItem>
                    <SelectItem value="rating">Rating</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-center space-x-2">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid2X2 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Courses Grid/List */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 mt-4">Loading courses...</p>
          </div>
        ) : sortedCourses.length === 0 ? (
          <Card className="border-0 shadow-lg">
            <CardContent className="p-12 text-center">
              <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No courses found</h3>
              <p className="text-gray-600 mb-6">
                {searchQuery ? 'No courses match your search criteria.' : 'You haven\'t created any courses yet.'}
              </p>
              <Button onClick={handleCreateCourse} className="bg-gradient-to-r from-blue-600 to-purple-600">
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Course
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className={`grid gap-6 ${
            viewMode === 'grid' 
              ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
              : 'grid-cols-1'
          }`}>
            {sortedCourses.map((course) => (
              <CourseManagementCard
                key={course.id}
                course={course}
                authorName="You" // Since this is management view, assume user owns courses
                lessonCount={course.lessonCount || 0}
                enrollmentCount={course.enrollmentCount || 0}
                isOwner={true}
                onUpdate={() => {
                  fetchFeaturedCourses();
                  fetchCourseStatistics();
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseManagement;