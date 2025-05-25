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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip';
import CourseCard from '@/components/CourseCard';
import CategoryCard from '@/components/CategoryCard';
import useCourseStore from '@/store/useCourseStore';
import { useToast } from '@/hooks/use-toast';
import { 
  Search, 
  SlidersHorizontal, 
  Filter, 
  TrendingUp, 
  Sparkles, 
  Star, 
  Clock, 
  ArrowUpDown,
  Grid2X2, 
  List,
  Info
} from 'lucide-react';

const CourseDiscovery = () => {
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState('popular'); // 'popular', 'newest', 'rating'
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<string | null>(null);
  
  const { toast } = useToast();
  
  const { 
    categories, 
    featuredCourses, 
    coursesByCategory,
    fetchCategories, 
    fetchFeaturedCourses,
    fetchCoursesByCategory,
    isLoading,
    error
  } = useCourseStore();

  // Extract category from URL if present
  useEffect(() => {
    const params = new URLSearchParams(location.split('?')[1]);
    const categoryId = params.get('category');
    if (categoryId) {
      setSelectedCategory(Number(categoryId));
    }
  }, [location]);

  // Fetch data
  useEffect(() => {
    fetchCategories();
    fetchFeaturedCourses();
  }, [fetchCategories, fetchFeaturedCourses]);

  // Fetch courses for selected category
  useEffect(() => {
    if (selectedCategory !== null) {
      fetchCoursesByCategory(selectedCategory);
    }
  }, [selectedCategory, fetchCoursesByCategory]);

  // Apply difficulty filter
  const filterByDifficulty = (course: any) => {
    if (!selectedDifficulty) return true;
    return course.difficulty === selectedDifficulty;
  };

  // Apply duration filter
  const filterByDuration = (course: any) => {
    if (!selectedDuration) return true;
    
    const duration = course.estimatedDuration || 0;
    
    switch (selectedDuration) {
      case 'short':
        return duration <= 3; // 0-3 hours
      case 'medium':
        return duration > 3 && duration <= 10; // 3-10 hours
      case 'long':
        return duration > 10; // 10+ hours
      default:
        return true;
    }
  };

  // Filter and sort courses
  const getDisplayCourses = () => {
    let courses = selectedCategory !== null && coursesByCategory[selectedCategory]
      ? coursesByCategory[selectedCategory]
      : featuredCourses;
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      courses = courses.filter(course => 
        course.title.toLowerCase().includes(query) || 
        course.description.toLowerCase().includes(query)
      );
    }
    
    // Apply additional filters
    courses = courses.filter(course => filterByDifficulty(course) && filterByDuration(course));
    
    // Sort courses
    return [...courses].sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      } else if (sortBy === 'rating') {
        return b.rating - a.rating;
      } else { // popular
        return b.enrollmentCount - a.enrollmentCount;
      }
    });
  };

  const displayCourses = getDisplayCourses();

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold font-heading mb-6">Discover Courses</h1>
      
      {/* Search and Filter Section */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row gap-4 mb-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <Input
              type="text"
              placeholder="Search for courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Tabs defaultValue={sortBy} className="w-full sm:w-auto" onValueChange={setSortBy}>
              <TabsList>
                <TabsTrigger value="popular" className="flex items-center gap-1">
                  <TrendingUp className="h-3.5 w-3.5" />
                  <span>Popular</span>
                </TabsTrigger>
                <TabsTrigger value="newest" className="flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Newest</span>
                </TabsTrigger>
                <TabsTrigger value="rating" className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5" />
                  <span>Top Rated</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={() => setShowFilters(!showFilters)}
                    className={showFilters ? "bg-primary/10" : ""}
                  >
                    <Filter className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Toggle advanced filters</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="icon"
                    onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                  >
                    {viewMode === 'grid' ? (
                      <List className="h-4 w-4" />
                    ) : (
                      <Grid2X2 className="h-4 w-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Toggle view mode</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
        
        {/* Advanced Filters */}
        {showFilters && (
          <Card className="mb-4">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <h3 className="text-sm font-medium mb-2">Difficulty Level</h3>
                  <div className="flex flex-wrap gap-2">
                    {['beginner', 'intermediate', 'advanced'].map(difficulty => (
                      <Badge 
                        key={difficulty}
                        variant={selectedDifficulty === difficulty ? "default" : "outline"}
                        className="cursor-pointer capitalize"
                        onClick={() => setSelectedDifficulty(selectedDifficulty === difficulty ? null : difficulty)}
                      >
                        {difficulty}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-medium mb-2">Course Duration</h3>
                  <div className="flex flex-wrap gap-2">
                    <Badge 
                      variant={selectedDuration === 'short' ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => setSelectedDuration(selectedDuration === 'short' ? null : 'short')}
                    >
                      Short (0-3h)
                    </Badge>
                    <Badge 
                      variant={selectedDuration === 'medium' ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => setSelectedDuration(selectedDuration === 'medium' ? null : 'medium')}
                    >
                      Medium (3-10h)
                    </Badge>
                    <Badge 
                      variant={selectedDuration === 'long' ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => setSelectedDuration(selectedDuration === 'long' ? null : 'long')}
                    >
                      Long (10h+)
                    </Badge>
                  </div>
                </div>
                <div className="flex items-end">
                  <Button 
                    variant="outline" 
                    className="text-xs"
                    onClick={() => {
                      setSelectedDifficulty(null);
                      setSelectedDuration(null);
                      toast({
                        title: "Filters cleared",
                        description: "All filters have been reset",
                      });
                    }}
                  >
                    Clear filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      
      {/* Categories Section */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center">
            <span>Categories</span>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-6 w-6 ml-2">
                    <Info className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Explore courses by category</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </CardTitle>
          <CardDescription>Explore courses across {categories.length} specialized subjects</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array(8).fill(0).map((_, i) => (
                <div key={i} className="h-24 bg-gray-100 animate-pulse rounded-lg"></div>
              ))
            ) : error ? (
              <p className="col-span-full text-red-500">Failed to load categories</p>
            ) : (
              categories.map(category => (
                <div 
                  key={category.id} 
                  onClick={() => {
                    setSelectedCategory(selectedCategory === category.id ? null : category.id);
                    if (selectedCategory !== category.id) {
                      toast({
                        title: `${category.name} selected`,
                        description: `Showing courses in ${category.name}`,
                        duration: 1500,
                      });
                    }
                  }}
                  className={`cursor-pointer transition-all duration-200 hover:scale-105 ${
                    selectedCategory === category.id 
                      ? 'ring-2 ring-primary shadow-md transform scale-105' 
                      : 'hover:shadow-md'
                  }`}
                >
                  <CategoryCard category={category} />
                  {category.courseCount > 0 && (
                    <div className="text-center mt-1">
                      <Badge variant="secondary" className="text-xs">
                        {category.courseCount} {category.courseCount === 1 ? 'course' : 'courses'}
                      </Badge>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
      
      {/* Courses Section */}
      <div>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
          <div>
            <h2 className="text-2xl font-heading font-semibold flex items-center">
              {selectedCategory !== null 
                ? (
                  <>
                    <span>{categories.find(c => c.id === selectedCategory)?.name || 'Category'} Courses</span>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="ml-2 h-7 text-xs"
                      onClick={() => {
                        setSelectedCategory(null);
                        toast({
                          title: "Filter cleared",
                          description: "Showing all available courses",
                        });
                      }}
                    >
                      Clear
                    </Button>
                  </>
                ) 
                : 'All Courses'}
            </h2>
            <p className="text-muted-foreground mt-1">
              {displayCourses.length} {displayCourses.length === 1 ? 'course' : 'courses'} available
            </p>
          </div>
          
          <div className="flex items-center mt-2 sm:mt-0">
            {selectedDifficulty && (
              <Badge variant="outline" className="mr-2 capitalize">
                {selectedDifficulty}
              </Badge>
            )}
            {selectedDuration && (
              <Badge variant="outline" className="mr-2 capitalize">
                {selectedDuration === 'short' ? 'Short duration' : 
                 selectedDuration === 'medium' ? 'Medium duration' : 'Long duration'}
              </Badge>
            )}
            {(selectedDifficulty || selectedDuration) && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7"
                      onClick={() => {
                        setSelectedDifficulty(null);
                        setSelectedDuration(null);
                        toast({
                          title: "Filters cleared",
                          description: "All filters have been reset",
                        });
                      }}
                    >
                      <ArrowUpDown className="h-3.5 w-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Clear active filters</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        </div>
        
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array(8).fill(0).map((_, i) => (
              <div key={i} className="h-64 bg-gray-100 animate-pulse rounded-lg"></div>
            ))}
          </div>
        ) : error ? (
          <p className="text-red-500">Failed to load courses</p>
        ) : displayCourses.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-medium text-gray-900">No courses found</h3>
            <p className="mt-2 text-gray-500 max-w-md mx-auto">
              {selectedCategory !== null 
                ? `There are no courses available in the ${categories.find(c => c.id === selectedCategory)?.name} category yet.`
                : "Try adjusting your search or filters to find what you're looking for."}
            </p>
            {selectedCategory !== null && (
              <Button 
                variant="outline" 
                className="mt-4"
                onClick={() => setSelectedCategory(null)}
              >
                View all courses
              </Button>
            )}
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayCourses.map(course => (
              <CourseCard 
                key={course.id} 
                course={course} 
                authorName={course.authorName || "Author Name"} 
                lessonCount={course.lessonCount || 5}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {displayCourses.map(course => (
              <Card key={course.id} className="overflow-hidden">
                <div className="flex flex-col md:flex-row">
                  <div className="w-full md:w-1/4 h-48 md:h-auto bg-gray-100 relative">
                    {course.imageUrl ? (
                      <img 
                        src={course.imageUrl} 
                        alt={course.title} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary/10">
                        <span className="text-lg font-medium text-primary">{course.title.substring(0, 2).toUpperCase()}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-6 flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-semibold mb-2">{course.title}</h3>
                        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{course.description}</p>
                      </div>
                      <div className="flex flex-col items-end">
                        <div className="flex items-center text-amber-500 mb-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i} 
                              className={`h-4 w-4 ${i < Math.floor(course.rating) ? 'fill-current' : 'fill-none'}`} 
                            />
                          ))}
                          <span className="ml-1 text-sm text-muted-foreground">{course.rating.toFixed(1)}</span>
                        </div>
                        <span className="text-sm text-muted-foreground mb-4">{course.enrollmentCount} enrolled</span>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mb-4">
                      {course.difficulty && (
                        <Badge variant="outline" className="capitalize">{course.difficulty}</Badge>
                      )}
                      {course.estimatedDuration && (
                        <Badge variant="outline">{course.estimatedDuration} hours</Badge>
                      )}
                      {course.isFeatured && (
                        <Badge variant="secondary">Featured</Badge>
                      )}
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        <div className="text-sm text-muted-foreground">
                          By <span className="font-medium">{course.authorName || "Author Name"}</span> • 
                          <span className="ml-1">{course.lessonCount || 5} lessons</span>
                        </div>
                      </div>
                      <Button 
                        className="ml-auto"
                        onClick={() => window.location.href = `/courses/${course.id}`}
                      >
                        View Course
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseDiscovery;
