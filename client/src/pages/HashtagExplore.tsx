import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Tag, TrendingUp, Clock, Users, Star, Filter, Grid, List } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4">Explore Courses by Hashtags</h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Discover learning paths through our hashtag-based discovery system
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              type="text"
              placeholder="Search courses, topics, or hashtags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-20 py-4 text-lg bg-white/10 border-white/20 text-white placeholder-blue-200 focus:bg-white/20"
            />
            <Button 
              onClick={() => setSearchQuery('')}
              variant="ghost" 
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-blue-200 hover:text-white hover:bg-white/20"
            >
              Clear
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar - Filters */}
          <div className="lg:w-1/4 space-y-6">
            {/* Popular Hashtags */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  Popular Hashtags
                </CardTitle>
              </CardHeader>
              <CardContent>
                {hashtagsLoading ? (
                  <div className="space-y-2">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="h-6 bg-gray-200 rounded animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {typedHashtags.slice(0, 12).map((hashtag: string) => (
                      <Badge
                        key={hashtag}
                        variant={selectedHashtags.includes(hashtag) ? "default" : "secondary"}
                        className="cursor-pointer hover:scale-105 transition-transform"
                        onClick={() => toggleHashtag(hashtag)}
                      >
                        #{hashtag}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* All Hashtags Filter */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="h-5 w-5 text-green-600" />
                  All Hashtags
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="max-h-64 overflow-y-auto">
                  <div className="flex flex-wrap gap-2">
                    {allHashtags.map((hashtag: string) => (
                      <Badge
                        key={hashtag}
                        variant={selectedHashtags.includes(hashtag) ? "default" : "outline"}
                        className="cursor-pointer hover:scale-105 transition-transform text-xs"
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
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 justify-between">
                    <span className="flex items-center gap-2">
                      <Filter className="h-5 w-5 text-orange-600" />
                      Active Filters
                    </span>
                    <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                      Clear All
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {searchQuery && (
                      <div className="flex items-center gap-2">
                        <Badge variant="destructive">Search: {searchQuery}</Badge>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setSearchQuery('')}
                        >
                          ×
                        </Button>
                      </div>
                    )}
                    {selectedHashtags.map(hashtag => (
                      <div key={hashtag} className="flex items-center gap-2">
                        <Badge variant="default">#{hashtag}</Badge>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => toggleHashtag(hashtag)}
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
            {/* Controls */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {filteredCourses.length} Course{filteredCourses.length !== 1 ? 's' : ''} Found
                </h2>
                <p className="text-gray-600 dark:text-gray-300">
                  {selectedHashtags.length > 0 && `Filtered by: ${selectedHashtags.map(tag => `#${tag}`).join(', ')}`}
                </p>
              </div>

              <div className="flex items-center gap-4">
                {/* Sort */}
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="popular">Most Popular</SelectItem>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                    <SelectItem value="title">A-Z</SelectItem>
                  </SelectContent>
                </Select>

                {/* View Mode */}
                <div className="flex rounded-lg border">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('list')}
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
              <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'}`}>
                {filteredCourses.map((course: Course) => (
                  <Card key={course.id} className="group hover:shadow-lg transition-all duration-300 cursor-pointer">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <CardTitle className="group-hover:text-blue-600 transition-colors line-clamp-2">
                            {course.title}
                          </CardTitle>
                          <CardDescription className="mt-2 line-clamp-3">
                            {course.description}
                          </CardDescription>
                        </div>
                        {course.price > 0 && (
                          <Badge variant="secondary" className="ml-2">
                            ${course.price}
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      {/* Hashtags */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        {course.hashtags.slice(0, 3).map((hashtag: string) => (
                          <Badge 
                            key={hashtag} 
                            variant="outline" 
                            className="text-xs cursor-pointer hover:bg-blue-50"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleHashtag(hashtag);
                            }}
                          >
                            #{hashtag}
                          </Badge>
                        ))}
                        {course.hashtags.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{course.hashtags.length - 3} more
                          </Badge>
                        )}
                      </div>

                      {/* Course Stats */}
                      <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {course.estimatedTime}
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {course.enrollmentCount}
                          </div>
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            {course.rating}
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {course.lessonTheme}
                        </Badge>
                      </div>
                    </CardContent>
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