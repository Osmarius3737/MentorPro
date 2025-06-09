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
  Lightbulb,
  PenTool,
  X,
  ChevronRight,
  Brain,
  Target,
  Award,
  Play
} from 'lucide-react';
import tigerMentorAvatar from '@assets/ChatGPT Image 9.06.2025 o 21_54_48_1749498904620.png';

const NewExplore = () => {
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHashtags, setSelectedHashtags] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState('trending'); 
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<string | null>(null);
  const [popularHashtags, setPopularHashtags] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState('all');
  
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

  // Extract search parameters from URL
  useEffect(() => {
    const params = new URLSearchParams(location.split('?')[1]);
    const hashtag = params.get('hashtag');
    const category = params.get('category');
    const search = params.get('search');
    
    if (hashtag) {
      setSelectedHashtags([hashtag]);
      setActiveTab('hashtags');
    }
    if (category) {
      setSelectedCategory(parseInt(category));
      setActiveTab('categories');
    }
    if (search) {
      setSearchQuery(search);
      setActiveTab('search');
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
        setPopularHashtags(['javascript', 'python', 'webdev', 'ai', 'design', 'data-science']);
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
        course.description.toLowerCase().includes(query) ||
        (course.hashtags && course.hashtags.some((tag: string) => tag.toLowerCase().includes(query)))
      );
    }
    
    // Filter by hashtags
    if (selectedHashtags.length > 0) {
      courses = courses.filter(course => 
        course.hashtags && course.hashtags.length > 0 && selectedHashtags.some(tag => 
          (course.hashtags || []).includes(tag)
        )
      );
    }
    
    // Apply additional filters
    if (selectedDifficulty) {
      courses = courses.filter(course => course.difficulty === selectedDifficulty);
    }
    
    if (selectedDuration) {
      courses = courses.filter(course => {
        const duration = typeof course.estimatedDuration === 'string' 
          ? parseInt(course.estimatedDuration) || 0 
          : course.estimatedDuration || 0;
        switch (selectedDuration) {
          case 'short': return duration <= 3;
          case 'medium': return duration > 3 && duration <= 10;
          case 'long': return duration > 10;
          default: return true;
        }
      });
    }
    
    // Sort courses
    return [...courses].sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      } else if (sortBy === 'rating') {
        return (b.rating || 0) - (a.rating || 0);
      } else if (sortBy === 'trending') {
        return (b.enrollmentCount || 0) * (b.rating || 1) - (a.enrollmentCount || 0) * (a.rating || 1);
      } else { // popular
        return (b.enrollmentCount || 0) - (a.enrollmentCount || 0);
      }
    });
  };

  const displayCourses = getDisplayCourses();

  const toggleHashtag = (hashtag: string) => {
    setSelectedHashtags(prev => 
      prev.includes(hashtag) 
        ? prev.filter(h => h !== hashtag)
        : [...prev, hashtag]
    );
  };

  const clearAllFilters = () => {
    setSelectedHashtags([]);
    setSelectedCategory(null);
    setSelectedDifficulty(null);
    setSelectedDuration(null);
    setSearchQuery('');
    setActiveTab('all');
    toast({
      title: "Filters cleared",
      description: "All filters have been reset",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Hero Section with Search */}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
        <div className="absolute inset-0 opacity-20" style={{backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='7' cy='7' r='7'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`}}></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center text-white mb-12">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm text-white text-sm font-medium mb-6">
              <Search className="h-4 w-4 mr-2 text-blue-200" />
              Explore & Discover
            </div>
            
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
              Find Your Perfect 
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-yellow-300 to-pink-300">
                Learning Path
              </span>
            </h1>
            
            <p className="text-xl text-white/90 mb-8 max-w-3xl mx-auto">
              Discover courses, explore topics, and learn with our AI-powered mentor system
            </p>
            
            {/* Enhanced Search Bar */}
            <div className="max-w-3xl mx-auto">
              <div className="relative flex items-center mb-6">
                <div className="absolute left-4 text-white/60">
                  <Search className="h-6 w-6" />
                </div>
                <Input
                  type="text"
                  placeholder="Search courses, topics, or skills..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white/10 backdrop-blur-md border-white/20 pl-12 pr-20 py-6 text-lg text-white placeholder:text-white/60 focus:ring-2 focus:ring-white/30 rounded-2xl"
                  onKeyPress={(e) => e.key === 'Enter' && setActiveTab('search')}
                />
                <Button 
                  onClick={() => setActiveTab('search')}
                  className="absolute right-2 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-xl px-6 py-3"
                >
                  Search
                </Button>
              </div>

              {/* Popular Hashtags */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <span className="text-white/80 text-sm font-medium">Popular:</span>
                {popularHashtags.slice(0, 8).map(tag => (
                  <Badge 
                    key={tag}
                    variant={selectedHashtags.includes(tag) ? "default" : "secondary"}
                    className={`cursor-pointer px-4 py-2 text-sm rounded-full transition-all backdrop-blur-sm ${
                      selectedHashtags.includes(tag) 
                        ? 'bg-white text-purple-600' 
                        : 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
                    }`}
                    onClick={() => {
                      toggleHashtag(tag);
                      setActiveTab('hashtags');
                    }}
                  >
                    <Hash className="h-3.5 w-3.5 mr-1" />
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs and Filters */}
        <div className="mb-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <TabsList className="bg-white shadow-sm border rounded-xl p-1">
                <TabsTrigger value="all" className="rounded-lg px-4 py-2">
                  <BookOpen className="h-4 w-4 mr-2" />
                  All Courses
                </TabsTrigger>
                <TabsTrigger value="trending" className="rounded-lg px-4 py-2">
                  <Flame className="h-4 w-4 mr-2" />
                  Trending
                </TabsTrigger>
                <TabsTrigger value="categories" className="rounded-lg px-4 py-2">
                  <Target className="h-4 w-4 mr-2" />
                  Categories
                </TabsTrigger>
                <TabsTrigger value="hashtags" className="rounded-lg px-4 py-2">
                  <Hash className="h-4 w-4 mr-2" />
                  Hashtags
                </TabsTrigger>
              </TabsList>

              <div className="flex gap-3">
                <Button 
                  variant={showFilters ? "default" : "outline"}
                  onClick={() => setShowFilters(!showFilters)}
                  className="rounded-lg"
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                </Button>
                
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 border border-gray-200 rounded-lg bg-white"
                >
                  <option value="trending">Trending</option>
                  <option value="popular">Most Popular</option>
                  <option value="newest">Newest</option>
                  <option value="rating">Highest Rated</option>
                </select>

                <Button 
                  variant="outline"
                  size="icon"
                  onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                  className="rounded-lg"
                >
                  {viewMode === 'grid' ? <List className="h-4 w-4" /> : <Grid2X2 className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <Card className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-0 shadow-md">
                <CardContent className="pt-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white/70 backdrop-blur-sm p-4 rounded-xl">
                      <h3 className="font-medium mb-3 flex items-center">
                        <Zap className="h-4 w-4 mr-2 text-indigo-500" />
                        Difficulty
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

                    <div className="bg-white/70 backdrop-blur-sm p-4 rounded-xl">
                      <h3 className="font-medium mb-3 flex items-center">
                        <Clock className="h-4 w-4 mr-2 text-indigo-500" />
                        Duration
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

                    <div className="flex items-end">
                      <Button 
                        variant="outline" 
                        onClick={clearAllFilters}
                        className="w-full rounded-lg"
                      >
                        Clear All Filters
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Active Filters Display */}
            {(selectedHashtags.length > 0 || selectedCategory || selectedDifficulty || selectedDuration) && (
              <div className="flex flex-wrap gap-2 mb-6">
                <span className="text-sm font-medium text-gray-600">Active filters:</span>
                {selectedHashtags.map(tag => (
                  <Badge key={tag} variant="secondary" className="rounded-full">
                    <Hash className="h-3 w-3 mr-1" />
                    {tag}
                    <X 
                      className="h-3 w-3 ml-1 cursor-pointer" 
                      onClick={() => toggleHashtag(tag)}
                    />
                  </Badge>
                ))}
                {selectedCategory && (
                  <Badge variant="secondary" className="rounded-full">
                    Category: {categories.find(c => c.id === selectedCategory)?.name}
                    <X 
                      className="h-3 w-3 ml-1 cursor-pointer" 
                      onClick={() => setSelectedCategory(null)}
                    />
                  </Badge>
                )}
                {selectedDifficulty && (
                  <Badge variant="secondary" className="rounded-full capitalize">
                    {selectedDifficulty}
                    <X 
                      className="h-3 w-3 ml-1 cursor-pointer" 
                      onClick={() => setSelectedDifficulty(null)}
                    />
                  </Badge>
                )}
                {selectedDuration && (
                  <Badge variant="secondary" className="rounded-full">
                    {selectedDuration === 'short' ? 'Short (0-3h)' : 
                     selectedDuration === 'medium' ? 'Medium (3-10h)' : 'Long (10h+)'}
                    <X 
                      className="h-3 w-3 ml-1 cursor-pointer" 
                      onClick={() => setSelectedDuration(null)}
                    />
                  </Badge>
                )}
              </div>
            )}

            {/* Tab Contents */}
            <TabsContent value="categories" className="mt-0">
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
                {categories.map(category => (
                  <Card 
                    key={category.id} 
                    className={`cursor-pointer transition-all hover:shadow-lg ${
                      selectedCategory === category.id ? 'ring-2 ring-indigo-500' : ''
                    }`}
                    onClick={() => setSelectedCategory(selectedCategory === category.id ? null : category.id)}
                  >
                    <CardContent className="p-4 text-center">
                      <div className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br ${
                        category.color === 'blue' ? 'from-blue-400 to-blue-600' :
                        category.color === 'green' ? 'from-green-400 to-green-600' :
                        category.color === 'purple' ? 'from-purple-400 to-purple-600' :
                        category.color === 'red' ? 'from-red-400 to-red-600' :
                        category.color === 'yellow' ? 'from-yellow-400 to-yellow-600' :
                        'from-gray-400 to-gray-600'
                      } flex items-center justify-center`}>
                        {category.icon === 'code' && <Zap className="h-6 w-6 text-white" />}
                        {category.icon === 'design' && <PenTool className="h-6 w-6 text-white" />}
                        {category.icon === 'business' && <TrendingUp className="h-6 w-6 text-white" />}
                        {category.icon === 'science' && <Lightbulb className="h-6 w-6 text-white" />}
                        {category.icon === 'health' && <HeartPulse className="h-6 w-6 text-white" />}
                        {category.icon === 'language' && <BookOpen className="h-6 w-6 text-white" />}
                      </div>
                      <h3 className="font-medium text-sm">{category.name}</h3>
                      <p className="text-xs text-gray-500">{category.courseCount || 0} courses</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="hashtags" className="mt-0">
              <div className="flex flex-wrap gap-3 mb-8">
                {popularHashtags.map(tag => (
                  <Badge 
                    key={tag}
                    variant={selectedHashtags.includes(tag) ? "default" : "outline"}
                    className={`cursor-pointer px-4 py-2 rounded-full transition-all ${
                      selectedHashtags.includes(tag) 
                        ? 'bg-indigo-600 text-white' 
                        : 'hover:bg-indigo-100'
                    }`}
                    onClick={() => toggleHashtag(tag)}
                  >
                    <Hash className="h-4 w-4 mr-1" />
                    {tag}
                  </Badge>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* AI Mentor Suggestion */}
        {displayCourses.length > 0 && (
          <Card className="mb-8 bg-gradient-to-r from-orange-50 to-yellow-50 border-orange-200">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <img 
                  src={tigerMentorAvatar} 
                  alt="AI Mentor" 
                  className="w-16 h-16 rounded-xl object-cover"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                    <Brain className="h-5 w-5 mr-2 text-orange-600" />
                    AI Mentor Recommendation
                  </h3>
                  <p className="text-gray-600 mb-3">
                    Based on your interests, I recommend starting with "{displayCourses[0]?.title}". 
                    It matches your learning style and current skill level perfectly!
                  </p>
                  <Button className="bg-orange-600 hover:bg-orange-700 text-white rounded-lg">
                    Get Personalized Path
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {searchQuery ? `Search Results for "${searchQuery}"` : 
               selectedCategory ? `${categories.find(c => c.id === selectedCategory)?.name} Courses` :
               selectedHashtags.length > 0 ? `Courses tagged with ${selectedHashtags.join(', ')}` :
               'All Courses'}
            </h2>
            <p className="text-gray-600 mt-1">
              {displayCourses.length} course{displayCourses.length !== 1 ? 's' : ''} found
            </p>
          </div>
        </div>

        {/* Course Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(6).fill(0).map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <div className="h-48 bg-gray-200 animate-pulse"></div>
                <CardContent className="p-6">
                  <div className="h-4 bg-gray-200 rounded animate-pulse mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : displayCourses.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="text-gray-400 mb-4">
              <Search className="h-16 w-16 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No courses found</h3>
            <p className="text-gray-600 mb-6">
              Try adjusting your search criteria or filters to find more courses.
            </p>
            <Button onClick={clearAllFilters} variant="outline">
              Clear all filters
            </Button>
          </Card>
        ) : (
          <div className={
            viewMode === 'grid' 
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              : "space-y-4"
          }>
            {displayCourses.map(course => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}

        {/* Load More Button */}
        {displayCourses.length > 0 && displayCourses.length >= 12 && (
          <div className="text-center mt-12">
            <Button variant="outline" className="px-8 py-3 rounded-xl">
              Load More Courses
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewExplore;