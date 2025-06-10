import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Tag, TrendingUp, Clock, Users, Star, Filter, Grid, List, Sparkles, BookOpen, Play, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

// Custom scrollbar styles
const customScrollbarStyles = `
  .custom-scrollbar::-webkit-scrollbar {
    width: 6px;
  }
  .custom-scrollbar::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 3px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: linear-gradient(to bottom, #3b82f6, #8b5cf6);
    border-radius: 3px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: linear-gradient(to bottom, #2563eb, #7c3aed);
  }
`;

interface Course {
  id: number;
  title: string;
  description: string;
  hashtags: string[];
  authorId: string;
  published: boolean;
  lessonTheme: string;
  price: number;
  estimatedTime: string;
  thumbnail: string;
  enrollmentCount: number;
  rating: number;
  createdAt: string;
  updatedAt: string;
}

interface HashtagInfo {
  hashtag: string;
  count: number;
}

export default function HashtagExplore() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHashtags, setSelectedHashtags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Fetch all courses
  const { data: courses = [], isLoading: coursesLoading } = useQuery({
    queryKey: ['/api/courses'],
    retry: 3,
  });

  // Fetch popular hashtags
  const { data: popularHashtags = [], isLoading: hashtagsLoading } = useQuery({
    queryKey: ['/api/search/popular-hashtags'],
    retry: 3,
  });

  // Type-safe course filtering
  const typedCourses = courses as Course[];
  const typedHashtags = popularHashtags as string[];

  // Filter and sort courses
  const filteredCourses = typedCourses
    .filter((course: Course) => course.published)
    .filter((course: Course) => {
      // Text search
      const matchesSearch = !searchQuery || 
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.hashtags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      // Hashtag filter
      const matchesHashtags = selectedHashtags.length === 0 || 
        selectedHashtags.every(tag => course.hashtags.includes(tag));

      return matchesSearch && matchesHashtags;
    })
    .sort((a: Course, b: Course) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'popular':
          return b.enrollmentCount - a.enrollmentCount;
        case 'rating':
          return b.rating - a.rating;
        case 'title':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

  // Get all unique hashtags from filtered courses
  const allHashtags = Array.from(
    new Set(
      filteredCourses.flatMap((course: Course) => course.hashtags)
    )
  ).sort();

  const toggleHashtag = (hashtag: string) => {
    setSelectedHashtags(prev => 
      prev.includes(hashtag) 
        ? prev.filter(tag => tag !== hashtag)
        : [...prev, hashtag]
    );
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedHashtags([]);
    setSortBy('newest');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-950 dark:via-slate-900 dark:to-indigo-950">
      {/* Enhanced Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background with animated gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-pulse"></div>
        </div>
        
        <div className="relative container mx-auto px-4 py-16">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Sparkles className="h-8 w-8 text-yellow-300 animate-pulse" />
              <h1 className="text-5xl font-black text-white bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                Discover by Hashtags
              </h1>
              <Sparkles className="h-8 w-8 text-yellow-300 animate-pulse" />
            </div>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
              Find your perfect learning path through our intelligent hashtag-based discovery system
            </p>
          </div>

          {/* Enhanced Search Bar */}
          <div className="max-w-3xl mx-auto">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-pink-600 to-purple-600 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
              <div className="relative bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-2">
                <div className="flex items-center">
                  <Search className="absolute left-6 text-white/70 h-6 w-6 z-10" />
                  <Input
                    type="text"
                    placeholder="Search courses, topics, or hashtags..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-14 pr-28 py-6 text-lg bg-transparent border-0 text-white placeholder-white/60 focus:ring-0 focus:outline-none w-full"
                  />
                  <Button 
                    onClick={() => setSearchQuery('')}
                    variant="ghost" 
                    size="sm"
                    className="absolute right-3 text-white/70 hover:text-white hover:bg-white/20 px-4 py-2 rounded-xl"
                  >
                    Clear
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Enhanced Sidebar - Filters */}
          <div className="lg:w-1/4 space-y-6">
            {/* Popular Hashtags */}
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3 text-lg">
                  <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
                    <TrendingUp className="h-5 w-5 text-white" />
                  </div>
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-bold">
                    Trending Tags
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                {hashtagsLoading ? (
                  <div className="space-y-3">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="h-8 bg-gradient-to-r from-gray-200 to-gray-300 rounded-full animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {typedHashtags.slice(0, 12).map((hashtag: string, index: number) => (
                      <Badge
                        key={hashtag}
                        variant={selectedHashtags.includes(hashtag) ? "default" : "secondary"}
                        className={cn(
                          "cursor-pointer transition-all duration-200 hover:scale-110 hover:shadow-lg",
                          selectedHashtags.includes(hashtag) 
                            ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md" 
                            : "bg-gray-100 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 border-gray-200",
                          index < 3 && "animate-pulse"
                        )}
                        onClick={() => toggleHashtag(hashtag)}
                      >
                        #{hashtag}
                        {index < 3 && <Sparkles className="ml-1 h-3 w-3" />}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* All Hashtags Filter */}
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3 text-lg">
                  <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg">
                    <Tag className="h-5 w-5 text-white" />
                  </div>
                  <span className="bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent font-bold">
                    All Tags
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="max-h-72 overflow-y-auto custom-scrollbar">
                  <div className="flex flex-wrap gap-2">
                    {allHashtags.map((hashtag: string) => (
                      <Badge
                        key={hashtag}
                        variant={selectedHashtags.includes(hashtag) ? "default" : "outline"}
                        className={cn(
                          "cursor-pointer transition-all duration-200 hover:scale-105 text-xs",
                          selectedHashtags.includes(hashtag)
                            ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-md"
                            : "bg-white hover:bg-green-50 border-green-200 hover:border-green-300"
                        )}
                        onClick={() => toggleHashtag(hashtag)}
                      >
                        #{hashtag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Active Filters */}
            {(selectedHashtags.length > 0 || searchQuery) && (
              <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm border-l-4 border-l-orange-500">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 justify-between">
                    <span className="flex items-center gap-3">
                      <div className="p-2 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg">
                        <Filter className="h-5 w-5 text-white" />
                      </div>
                      <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent font-bold">
                        Active Filters
                      </span>
                    </span>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={clearAllFilters}
                      className="hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                      Clear All
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    {searchQuery && (
                      <div className="flex items-center gap-2 p-2 bg-red-50 rounded-lg">
                        <Badge variant="destructive" className="bg-gradient-to-r from-red-500 to-pink-600">
                          Search: {searchQuery}
                        </Badge>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setSearchQuery('')}
                          className="hover:bg-red-100 h-6 w-6 p-0 rounded-full"
                        >
                          ×
                        </Button>
                      </div>
                    )}
                    {selectedHashtags.map(hashtag => (
                      <div key={hashtag} className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
                        <Badge className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                          #{hashtag}
                        </Badge>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => toggleHashtag(hashtag)}
                          className="hover:bg-blue-100 h-6 w-6 p-0 rounded-full"
                        >
                          ×
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Main Content */}
          <div className="lg:w-3/4">
            {/* Enhanced Controls */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-8">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  {filteredCourses.length} Course{filteredCourses.length !== 1 ? 's' : ''} Found
                </h2>
                {selectedHashtags.length > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Filtered by:</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedHashtags.map(tag => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-4">
                {/* Enhanced Sort */}
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-44 bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">📅 Newest</SelectItem>
                    <SelectItem value="popular">🔥 Most Popular</SelectItem>
                    <SelectItem value="rating">⭐ Highest Rated</SelectItem>
                    <SelectItem value="title">🔤 A-Z</SelectItem>
                  </SelectContent>
                </Select>

                {/* Enhanced View Mode */}
                <div className="flex rounded-xl bg-white/80 backdrop-blur-sm p-1 shadow-lg">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      "rounded-lg transition-all duration-200",
                      viewMode === 'grid' 
                        ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md" 
                        : "hover:bg-gray-100"
                    )}
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                    className={cn(
                      "rounded-lg transition-all duration-200",
                      viewMode === 'list' 
                        ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md" 
                        : "hover:bg-gray-100"
                    )}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Course Grid/List */}
            {coursesLoading ? (
              <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'}`}>
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader>
                      <div className="h-6 bg-gray-200 rounded"></div>
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-200 rounded"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredCourses.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <Tag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    No courses found
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-4">
                    Try adjusting your search terms or removing some filters
                  </p>
                  <Button onClick={clearAllFilters}>Clear All Filters</Button>
                </CardContent>
              </Card>
            ) : (
              <div className={`grid gap-8 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'}`}>
                {filteredCourses.map((course: Course) => (
                  <Card key={course.id} className="group relative bg-white/80 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-500 cursor-pointer overflow-hidden hover:-translate-y-2">
                    {/* Course Theme Indicator */}
                    <div className={cn(
                      "absolute top-0 left-0 w-full h-2 bg-gradient-to-r",
                      course.lessonTheme === 'pixel-rpg' && "from-green-400 to-emerald-600",
                      course.lessonTheme === 'galaxy' && "from-purple-400 to-indigo-600", 
                      course.lessonTheme === 'dna' && "from-blue-400 to-cyan-600",
                      course.lessonTheme === 'standard' && "from-gray-400 to-slate-600"
                    )}></div>

                    <CardHeader className="pb-4">
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1 space-y-3">
                          <div className="flex items-center gap-2">
                            <BookOpen className="h-5 w-5 text-blue-600" />
                            <CardTitle className="group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-purple-600 group-hover:bg-clip-text group-hover:text-transparent transition-all duration-300 line-clamp-2 text-lg font-bold">
                              {course.title}
                            </CardTitle>
                          </div>
                          <CardDescription className="text-gray-600 line-clamp-3 leading-relaxed">
                            {course.description}
                          </CardDescription>
                        </div>
                        {course.price > 0 ? (
                          <Badge className="bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg">
                            ${course.price}
                          </Badge>
                        ) : (
                          <Badge className="bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg">
                            FREE
                          </Badge>
                        )}
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-6">
                      {/* Enhanced Hashtags */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Tag className="h-4 w-4 text-gray-500" />
                          <span className="text-sm font-medium text-gray-700">Topics</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {course.hashtags.slice(0, 3).map((hashtag: string) => (
                            <Badge 
                              key={hashtag} 
                              variant="outline" 
                              className="text-xs cursor-pointer hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 hover:border-blue-300 transition-all duration-200 hover:scale-105"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleHashtag(hashtag);
                              }}
                            >
                              #{hashtag}
                            </Badge>
                          ))}
                          {course.hashtags.length > 3 && (
                            <Badge variant="outline" className="text-xs bg-gray-50">
                              +{course.hashtags.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Enhanced Course Stats */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-6">
                          <div className="flex items-center gap-2">
                            <div className="p-1 bg-blue-100 rounded-full">
                              <Clock className="h-3 w-3 text-blue-600" />
                            </div>
                            <span className="text-sm text-gray-600 font-medium">{course.estimatedTime}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="p-1 bg-green-100 rounded-full">
                              <Users className="h-3 w-3 text-green-600" />
                            </div>
                            <span className="text-sm text-gray-600 font-medium">{course.enrollmentCount}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="p-1 bg-yellow-100 rounded-full">
                              <Star className="h-3 w-3 text-yellow-600 fill-current" />
                            </div>
                            <span className="text-sm text-gray-600 font-medium">{course.rating}</span>
                          </div>
                        </div>
                        
                        {/* Action Button */}
                        <Button 
                          size="sm" 
                          className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 group-hover:scale-105"
                        >
                          <Play className="h-4 w-4 mr-1" />
                          Start
                          <ArrowRight className="h-4 w-4 ml-1 transition-transform group-hover:translate-x-1" />
                        </Button>
                      </div>
                    </CardContent>

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}