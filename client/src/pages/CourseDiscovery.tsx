import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import CourseCard from '@/components/CourseCard';
import CategoryCard from '@/components/CategoryCard';
import useCourseStore from '@/store/useCourseStore';
import { Search, SlidersHorizontal } from 'lucide-react';

const CourseDiscovery = () => {
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState('popular'); // 'popular', 'newest', 'rating'
  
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
        <div className="flex flex-col sm:flex-row gap-4">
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
                <TabsTrigger value="popular">Popular</TabsTrigger>
                <TabsTrigger value="newest">Newest</TabsTrigger>
                <TabsTrigger value="rating">Top Rated</TabsTrigger>
              </TabsList>
            </Tabs>
            <Button variant="outline" size="icon">
              <SlidersHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
      
      {/* Categories Section */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array(8).fill(0).map((_, i) => (
                <div key={i} className="h-20 bg-gray-100 animate-pulse rounded-lg"></div>
              ))
            ) : error ? (
              <p className="col-span-full text-red-500">Failed to load categories</p>
            ) : (
              categories.map(category => (
                <div 
                  key={category.id} 
                  onClick={() => setSelectedCategory(selectedCategory === category.id ? null : category.id)}
                  className={`cursor-pointer ${selectedCategory === category.id ? 'ring-2 ring-primary' : ''}`}
                >
                  <CategoryCard category={category} />
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
      
      {/* Courses Section */}
      <div>
        <div className="flex justify-between mb-4">
          <h2 className="text-2xl font-heading font-semibold">
            {selectedCategory !== null 
              ? `${categories.find(c => c.id === selectedCategory)?.name || 'Category'} Courses` 
              : 'All Courses'}
          </h2>
          <p className="text-neutral-500">{displayCourses.length} courses</p>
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
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-medium text-gray-900">No courses found</h3>
            <p className="mt-2 text-gray-500">
              Try adjusting your search or filter to find what you're looking for
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayCourses.map(course => (
              <CourseCard 
                key={course.id} 
                course={course} 
                authorName="Author Name" // In a real app, you'd fetch author data
                lessonCount={5} // In a real app, you'd fetch lesson count
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseDiscovery;
