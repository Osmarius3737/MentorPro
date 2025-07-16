import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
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
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
  Star,
  Trash2,
  CheckSquare,
  Square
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
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState('updated'); // 'updated', 'created', 'enrollments', 'rating'
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCourses, setSelectedCourses] = useState<Set<number>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);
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
    authoredCourses,
    coursesByCategory,
    fetchCategories, 
    fetchFeaturedCourses,
    fetchAuthoredCourses,
    fetchCoursesByCategory: fetchCoursesByCategoryFn,
    isLoading,
    error
  } = useCourseStore();

  // Fetch available languages
  const { data: languages = [] } = useQuery({
    queryKey: ['/api/languages'],
    retry: 3,
  });

  // Fetch course statistics
  useEffect(() => {
    fetchCourseStatistics();
  }, []);

  // Initialize data
  useEffect(() => {
    fetchCategories();
    fetchFeaturedCourses();
  }, [fetchCategories, fetchFeaturedCourses]);

  // Fetch authored courses when user is available
  useEffect(() => {
    // Import useAuth hook
    const getUser = async () => {
      try {
        const response = await fetch('/api/user');
        if (response.ok) {
          const user = await response.json();
          if (user?.id) {
            fetchAuthoredCourses(user.id);
          }
        }
      } catch (error) {
        console.log('User not authenticated');
      }
    };
    getUser();
  }, [fetchAuthoredCourses]);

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
    setLocation('/create-course');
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
    fetchCourseStatistics();
    setSelectedCourses(new Set());
    toast({
      title: "Refreshed",
      description: "Course data has been updated",
    });
  };

  // Handle course selection for bulk operations
  const handleCourseSelect = (courseId: number, selected: boolean) => {
    const newSelection = new Set(selectedCourses);
    if (selected) {
      newSelection.add(courseId);
    } else {
      newSelection.delete(courseId);
    }
    setSelectedCourses(newSelection);
  };

  const handleSelectAll = () => {
    if (selectedCourses.size === sortedCourses.length) {
      setSelectedCourses(new Set());
    } else {
      setSelectedCourses(new Set(sortedCourses.map(c => c.id)));
    }
  };

  // Bulk delete functionality
  const handleBulkDelete = async () => {
    if (selectedCourses.size === 0) return;

    setIsDeleting(true);
    try {
      const deletePromises = Array.from(selectedCourses).map(courseId =>
        fetch(`/api/courses/${courseId}`, { method: 'DELETE' })
      );

      const results = await Promise.allSettled(deletePromises);
      const successful = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.filter(r => r.status === 'rejected').length;

      if (successful > 0) {
        toast({
          title: "Courses deleted",
          description: `Successfully deleted ${successful} course${successful > 1 ? 's' : ''}${failed > 0 ? `, ${failed} failed` : ''}`,
        });
        
        fetchFeaturedCourses();
        fetchCourseStatistics();
        setSelectedCourses(new Set());
      }
    } catch (error) {
      toast({
        title: "Delete failed",
        description: "Could not delete selected courses. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Bulk publish/unpublish functionality
  const handleBulkPublish = async (publish: boolean) => {
    if (selectedCourses.size === 0) return;

    try {
      const updatePromises = Array.from(selectedCourses).map(courseId =>
        fetch(`/api/courses/${courseId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ published: publish })
        })
      );

      const results = await Promise.allSettled(updatePromises);
      const successful = results.filter(r => r.status === 'fulfilled').length;

      if (successful > 0) {
        toast({
          title: publish ? "Courses published" : "Courses unpublished",
          description: `Successfully ${publish ? 'published' : 'unpublished'} ${successful} course${successful > 1 ? 's' : ''}`,
        });
        
        fetchFeaturedCourses();
        setSelectedCourses(new Set());
      }
    } catch (error) {
      toast({
        title: "Update failed",
        description: "Could not update selected courses. Please try again.",
        variant: "destructive"
      });
    }
  };

  // Debug: Log the authored courses to see what's being fetched
  console.log('Authored courses in CourseManagement:', authoredCourses);
  console.log('Authored courses length:', authoredCourses.length);

  const filteredCourses = authoredCourses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'published' && course.published) ||
                         (statusFilter === 'draft' && !course.published);
    
    const matchesLanguage = languageFilter === 'all' || 
                           (course.languageId && course.languageId === languageFilter);
    
    return matchesSearch && matchesStatus && matchesLanguage;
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
                {sortedCourses.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={selectedCourses.size === sortedCourses.length && sortedCourses.length > 0}
                      onCheckedChange={handleSelectAll}
                      id="select-all"
                    />
                    <label htmlFor="select-all" className="text-sm font-medium cursor-pointer">
                      Select All ({sortedCourses.length})
                    </label>
                  </div>
                )}
                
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
                
                <Select value={languageFilter} onValueChange={setLanguageFilter}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Languages</SelectItem>
                    {Array.isArray(languages) && languages.map((language: any) => (
                      <SelectItem key={language.id} value={language.id}>
                        <div className="flex items-center space-x-2">
                          <span>{language.flag}</span>
                          <span>{language.name}</span>
                        </div>
                      </SelectItem>
                    ))}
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
                {selectedCourses.size > 0 && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleBulkPublish(true)}
                      className="text-green-600 border-green-600 hover:bg-green-50"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Publish ({selectedCourses.size})
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleBulkPublish(false)}
                      className="text-orange-600 border-orange-600 hover:bg-orange-50"
                    >
                      <EyeOff className="h-4 w-4 mr-1" />
                      Unpublish ({selectedCourses.size})
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isDeleting}
                          className="text-red-600 border-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete ({selectedCourses.size})
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Selected Courses</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete {selectedCourses.size} selected course{selectedCourses.size > 1 ? 's' : ''}? This action cannot be undone and will permanently remove the courses and all their lessons.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleBulkDelete}
                            className="bg-red-600 hover:bg-red-700"
                            disabled={isDeleting}
                          >
                            {isDeleting ? "Deleting..." : "Delete Courses"}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </>
                )}
                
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
                isSelected={selectedCourses.has(course.id)}
                onSelect={handleCourseSelect}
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