import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription,
  CardFooter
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
  Info,
  Flame,
  Zap,
  Hash,
  BookOpen,
  MoveRight,
  Users,
  HeartPulse,
  Lightbulb
} from 'lucide-react';

const CourseDiscovery = () => {
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHashtags, setSelectedHashtags] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState('popular'); // 'popular', 'newest', 'rating'
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<string | null>(null);
  const [popularHashtags, setPopularHashtags] = useState<string[]>([]);
  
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

  // Extract hashtags from URL if present
  useEffect(() => {
    const params = new URLSearchParams(location.split('?')[1]);
    const hashtag = params.get('hashtag');
    if (hashtag) {
      setSelectedHashtags([hashtag]);
    }
  }, [location]);

  // Fetch popular hashtags
  useEffect(() => {
    const fetchPopularHashtags = async () => {
      try {
        const response = await fetch('/api/search/popular-hashtags');
        if (response.ok) {
          const hashtags = await response.json();
          setPopularHashtags(hashtags);
        }
      } catch (error) {
        console.warn('Failed to fetch popular hashtags');
      }
    };

    fetchPopularHashtags();
  }, []);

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
    <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Hero Banner - more subtle */}
      <div className="relative mb-10 rounded-2xl overflow-hidden bg-gradient-to-r from-indigo-500/90 to-indigo-600/90 shadow-lg">
        <div className="absolute inset-0 overflow-hidden opacity-15">
          <div className="absolute top-0 left-1/4 w-64 h-64 bg-white rounded-full mix-blend-overlay blur-3xl animate-blob"></div>
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-white rounded-full mix-blend-overlay blur-3xl animate-blob animation-delay-2000"></div>
        </div>
        
        <div className="relative px-6 py-12 sm:px-12 md:py-20 text-white">
          <div className="max-w-2xl">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm text-white text-sm font-medium mb-4">
              <Flame className="h-4 w-4 mr-2 text-blue-200" />
              <span>Browse & discover</span>
            </div>
            
            <h1 className="text-4xl font-extrabold tracking-tight mb-4">
              Find Your Next <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-white">Learning Adventure</span>
            </h1>
            
            <p className="text-lg text-white/90 mb-6">
              Explore courses across various categories, tailored to your learning goals and interests.
            </p>
            
            <div className="relative max-w-xl">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50">
                <Search className="h-5 w-5" />
              </div>
              <Input
                type="text"
                placeholder="Search for courses, topics, skills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-16 py-6 bg-white/10 border-none text-white placeholder:text-white/50 focus:ring-2 focus:ring-white/30 rounded-xl"
              />
              <Button className="absolute right-1.5 top-1/2 transform -translate-y-1/2 bg-white hover:bg-white/90 transition-opacity text-indigo-600 rounded-lg">
                Search
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Search and Filter Section */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-grow">
            <Tabs defaultValue={sortBy} className="w-full" onValueChange={setSortBy}>
              <TabsList className="w-full sm:w-auto justify-start p-1 rounded-xl bg-secondary/20">
                <TabsTrigger value="popular" className="flex items-center gap-1 rounded-lg">
                  <TrendingUp className="h-4 w-4" />
                  <span>For You</span>
                </TabsTrigger>
                <TabsTrigger value="newest" className="flex items-center gap-1 rounded-lg">
                  <Sparkles className="h-4 w-4" />
                  <span>New & Fresh</span>
                </TabsTrigger>
                <TabsTrigger value="rating" className="flex items-center gap-1 rounded-lg">
                  <Star className="h-4 w-4" />
                  <span>Top Rated</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <div className="flex gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant={showFilters ? "default" : "outline"}
                    size="icon" 
                    onClick={() => setShowFilters(!showFilters)}
                    className={`rounded-lg ${showFilters ? "bg-indigo-600 text-white" : ""}`}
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
                    className="rounded-lg"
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
          <Card className="mb-4 border-0 bg-gradient-to-r from-slate-50 to-indigo-50 shadow-md overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-100 rounded-full blur-2xl opacity-50 transform translate-x-20 -translate-y-20"></div>
            <CardContent className="pt-6 relative">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                <div className="backdrop-blur-sm bg-white/70 p-4 rounded-xl shadow-sm">
                  <h3 className="text-sm font-medium mb-3 flex items-center">
                    <Zap className="h-4 w-4 mr-2 text-indigo-500" />
                    Difficulty Level
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {['beginner', 'intermediate', 'advanced'].map(difficulty => (
                      <Badge 
                        key={difficulty}
                        variant={selectedDifficulty === difficulty ? "default" : "outline"}
                        className={`cursor-pointer capitalize rounded-full px-3 py-1 ${
                          selectedDifficulty === difficulty ? 'bg-indigo-600' : 'hover:bg-indigo-100'
                        }`}
                        onClick={() => setSelectedDifficulty(selectedDifficulty === difficulty ? null : difficulty)}
                      >
                        {difficulty}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="backdrop-blur-sm bg-white/70 p-4 rounded-xl shadow-sm">
                  <h3 className="text-sm font-medium mb-3 flex items-center">
                    <Clock className="h-4 w-4 mr-2 text-indigo-500" />
                    Course Duration
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <Badge 
                      variant={selectedDuration === 'short' ? "default" : "outline"}
                      className={`cursor-pointer rounded-full px-3 py-1 ${
                        selectedDuration === 'short' ? 'bg-indigo-600' : 'hover:bg-indigo-100'
                      }`}
                      onClick={() => setSelectedDuration(selectedDuration === 'short' ? null : 'short')}
                    >
                      Short (0-3h)
                    </Badge>
                    <Badge 
                      variant={selectedDuration === 'medium' ? "default" : "outline"}
                      className={`cursor-pointer rounded-full px-3 py-1 ${
                        selectedDuration === 'medium' ? 'bg-indigo-600' : 'hover:bg-indigo-100'
                      }`}
                      onClick={() => setSelectedDuration(selectedDuration === 'medium' ? null : 'medium')}
                    >
                      Medium (3-10h)
                    </Badge>
                    <Badge 
                      variant={selectedDuration === 'long' ? "default" : "outline"}
                      className={`cursor-pointer rounded-full px-3 py-1 ${
                        selectedDuration === 'long' ? 'bg-indigo-600' : 'hover:bg-indigo-100'
                      }`}
                      onClick={() => setSelectedDuration(selectedDuration === 'long' ? null : 'long')}
                    >
                      Long (10h+)
                    </Badge>
                  </div>
                </div>
                <div className="flex items-end md:justify-center">
                  <Button 
                    variant="outline" 
                    className="text-xs rounded-full px-4 border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                    onClick={() => {
                      setSelectedDifficulty(null);
                      setSelectedDuration(null);
                      toast({
                        title: "Filters cleared",
                        description: "All filters have been reset",
                      });
                    }}
                  >
                    Clear all filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      
      {/* Categories Section - Modern scroll style */}
      <div className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 to-violet-700">
              Explore Categories
            </h2>
            <p className="mt-1 text-foreground/60 flex items-center">
              <Hash className="h-4 w-4 mr-2 text-indigo-500" />
              {categories.length} specialized learning paths
            </p>
          </div>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-indigo-600 hover:text-indigo-700 flex items-center gap-1 rounded-full"
                >
                  <Info className="h-4 w-4" />
                  <span>Help</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Click a category to filter courses</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        
        <div className="relative -mx-4 px-4">
          <div className="flex overflow-x-auto py-2 px-2 -mx-2 space-x-4 no-scrollbar">
            {isLoading ? (
              Array(8).fill(0).map((_, i) => (
                <div key={i} className="flex-none w-60 h-28 bg-secondary/40 animate-pulse rounded-2xl"></div>
              ))
            ) : error ? (
              <div className="flex-none w-full text-destructive font-medium flex items-center justify-center p-8 rounded-2xl bg-destructive/5">
                <span className="bg-destructive/10 p-1.5 rounded-full mr-2">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-destructive h-4 w-4">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                </span>
                Failed to load categories
              </div>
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
                  className="flex-none w-64 transition-transform hover:scale-105 duration-300"
                >
                  <div className="relative h-28 rounded-2xl overflow-hidden group">
                    {/* Category card with hover effect */}
                    <div className={`absolute inset-0 bg-gradient-to-br opacity-90 ${
                      selectedCategory === category.id 
                        ? 'from-indigo-600 to-indigo-800 ring-2 ring-indigo-400' 
                        : category.color === 'primary' ? 'from-indigo-500 to-indigo-700' :
                        category.color === 'secondary' ? 'from-blue-500 to-blue-700' :
                        category.color === 'accent' ? 'from-violet-500 to-violet-700' :
                        category.color === 'amber' ? 'from-amber-500 to-amber-700' :
                        category.color === 'emerald' ? 'from-emerald-500 to-emerald-700' :
                        category.color === 'red' ? 'from-red-500 to-red-700' :
                        category.color === 'purple' ? 'from-purple-500 to-purple-700' :
                        category.color === 'rose' ? 'from-rose-500 to-rose-700' :
                        'from-gray-500 to-gray-700'
                    }`}></div>
                    
                    {/* Blob decoration */}
                    <div className="absolute top-0 right-0 w-20 h-20 rounded-full bg-white/10 blur-xl transform translate-x-1/3 -translate-y-1/3"></div>
                    
                    {/* Content */}
                    <div className="absolute inset-0 p-4 flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
                          {category.icon === 'language' && <BookOpen className="h-6 w-6 text-white" />}
                          {category.icon === 'code' && <Zap className="h-6 w-6 text-white" />}
                          {category.icon === 'brush' && <Sparkles className="h-6 w-6 text-white" />}
                          {category.icon === 'science' && <Lightbulb className="h-6 w-6 text-white" />}
                          {category.icon === 'business' && <TrendingUp className="h-6 w-6 text-white" />}
                          {category.icon === 'health' && <HeartPulse className="h-6 w-6 text-white" />}
                          {category.icon === 'math' && <Hash className="h-6 w-6 text-white" />}
                          {category.icon === 'music' && <Sparkles className="h-6 w-6 text-white" />}
                          {!category.icon && <BookOpen className="h-6 w-6 text-white" />}
                        </div>
                        
                        <Badge className="bg-white/20 backdrop-blur-sm border-none text-white">
                          {category.courseCount} {category.courseCount === 1 ? 'course' : 'courses'}
                        </Badge>
                      </div>
                      
                      <div>
                        <h3 className="text-white font-bold text-lg">{category.name}</h3>
                        <div className="w-1/4 h-1 bg-white/50 rounded-full mt-1 group-hover:w-1/2 transition-all"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          
          {/* Gradient fades on sides for scrolling effect */}
          <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-background to-transparent pointer-events-none"></div>
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-background to-transparent pointer-events-none"></div>
        </div>
      </div>
      
      {/* Courses Section - Modern style */}
      <div>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight flex items-center bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-indigo-800">
              {selectedCategory !== null 
                ? (
                  <>
                    <span>{categories.find(c => c.id === selectedCategory)?.name || 'Category'} Courses</span>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="ml-3 h-8 text-xs text-indigo-600 hover:text-indigo-700 rounded-full"
                      onClick={() => {
                        setSelectedCategory(null);
                        toast({
                          title: "Filter cleared",
                          description: "Showing all available courses",
                        });
                      }}
                    >
                      <ArrowUpDown className="h-3.5 w-3.5 mr-1" />
                      Clear
                    </Button>
                  </>
                ) 
                : 'Featured Courses'}
            </h2>
            <p className="text-indigo-600/70 mt-1 font-medium flex items-center">
              <Sparkles className="h-4 w-4 mr-2 text-indigo-400" />
              {displayCourses.length} {displayCourses.length === 1 ? 'course' : 'courses'} available
            </p>
          </div>
          
          <div className="flex items-center mt-4 sm:mt-0 space-x-2">
            {selectedDifficulty && (
              <Badge 
                variant="outline" 
                className="rounded-full px-3 py-1 border-indigo-200 bg-indigo-50 text-indigo-700 capitalize"
              >
                <Zap className="h-3.5 w-3.5 mr-1 text-indigo-500" />
                {selectedDifficulty}
              </Badge>
            )}
            {selectedDuration && (
              <Badge 
                variant="outline" 
                className="rounded-full px-3 py-1 border-indigo-200 bg-indigo-50 text-indigo-700 capitalize"
              >
                <Clock className="h-3.5 w-3.5 mr-1 text-indigo-500" />
                {selectedDuration === 'short' ? 'Short duration' : 
                 selectedDuration === 'medium' ? 'Medium duration' : 'Long duration'}
              </Badge>
            )}
            {(selectedDifficulty || selectedDuration) && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="h-8 w-8 rounded-full border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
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
