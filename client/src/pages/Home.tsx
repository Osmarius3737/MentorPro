import { useEffect } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import CategoryCard from '@/components/CategoryCard';
import CourseCard from '@/components/CourseCard';
import useCourseStore from '@/store/useCourseStore';
import { School, SquareMenu, SunMedium, Users } from 'lucide-react';

const Home = () => {
  const { 
    categories, 
    featuredCourses, 
    fetchCategories, 
    fetchFeaturedCourses,
    isLoading,
    error
  } = useCourseStore();

  useEffect(() => {
    fetchCategories();
    fetchFeaturedCourses();
  }, [fetchCategories, fetchFeaturedCourses]);

  return (
    <div className="pt-10 pb-16">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-12 lg:gap-12">
          <div className="sm:text-center md:max-w-2xl md:mx-auto lg:col-span-6 lg:text-left">
            <h1 className="text-4xl tracking-tight font-bold sm:text-5xl md:text-6xl">
              <span className="block xl:inline">Learn and teach</span>{' '}
              <span className="block text-primary xl:inline bg-clip-text bg-gradient-to-r from-primary to-accent">with Mentor</span>
            </h1>
            <p className="mt-4 text-base text-foreground/70 sm:mt-6 sm:text-xl lg:text-lg xl:text-xl">
              A community-powered platform where knowledge flows freely. Learn from experts, then share your own skills to help others grow.
            </p>
            <div className="mt-8 sm:max-w-lg sm:mx-auto sm:text-center lg:text-left lg:mx-0">
              <form className="mt-4 sm:flex shadow-lg rounded-lg overflow-hidden">
                <label htmlFor="search" className="sr-only">Search for topics, courses or skills</label>
                <Input
                  type="text"
                  name="search"
                  id="search"
                  className="block w-full sm:flex-1 border-0 focus:ring-2 focus:ring-primary/40 input-clean"
                  placeholder="Search for topics, courses or skills"
                />
                <Button type="submit" className="mt-3 w-full sm:mt-0 sm:flex-shrink-0 btn-pulse">
                  Search
                </Button>
              </form>
            </div>
            <div className="mt-10 flex justify-center lg:justify-start space-x-8">
              <div className="flex flex-col items-center lg:items-start">
                <div className="flex items-center">
                  <div className="bg-primary/10 p-2 rounded-full mr-3">
                    <SunMedium className="text-primary h-5 w-5" />
                  </div>
                  <span className="text-xl font-bold">500+</span>
                </div>
                <p className="mt-1 text-sm text-foreground/60">Topics</p>
              </div>
              <div className="flex flex-col items-center lg:items-start">
                <div className="flex items-center">
                  <div className="bg-primary/10 p-2 rounded-full mr-3">
                    <SquareMenu className="text-primary h-5 w-5" />
                  </div>
                  <span className="text-xl font-bold">1,000+</span>
                </div>
                <p className="mt-1 text-sm text-foreground/60">Courses</p>
              </div>
              <div className="flex flex-col items-center lg:items-start">
                <div className="flex items-center">
                  <div className="bg-primary/10 p-2 rounded-full mr-3">
                    <Users className="text-primary h-5 w-5" />
                  </div>
                  <span className="text-xl font-bold">50,000+</span>
                </div>
                <p className="mt-1 text-sm text-foreground/60">Learners</p>
              </div>
            </div>
          </div>
          <div className="mt-12 relative sm:max-w-lg sm:mx-auto lg:mt-0 lg:max-w-none lg:mx-0 lg:col-span-6 lg:flex lg:items-center">
            <div className="relative w-full">
              <div className="absolute -top-4 -right-4 w-72 h-72 bg-primary/10 rounded-full blur-3xl opacity-70"></div>
              <div className="absolute -bottom-8 -left-8 w-72 h-72 bg-accent/10 rounded-full blur-3xl opacity-70"></div>
              <img 
                src="https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1000&h=800" 
                alt="Users learning together" 
                className="relative w-full rounded-2xl shadow-xl border border-border/10" 
              />
            </div>
          </div>
        </div>
      </div>

      {/* Featured Categories */}
      <div className="mt-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Popular Categories</h2>
            <p className="mt-2 text-foreground/60">Explore our most popular learning topics</p>
          </div>
          <Link href="/explore" className="text-primary hover:text-primary/80 font-medium flex items-center transition-colors duration-200">
            Explore all
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="h-24 bg-secondary/40 animate-pulse rounded-xl"></div>
            ))
          ) : error ? (
            <p className="col-span-full text-destructive font-medium flex items-center">
              <span className="bg-destructive/10 p-1.5 rounded-full mr-2">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-destructive h-4 w-4">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
              </span>
              Failed to load categories
            </p>
          ) : (
            categories.slice(0, 4).map(category => (
              <CategoryCard key={category.id} category={category} />
            ))
          )}
        </div>
      </div>

      {/* Featured Courses */}
      <div className="mt-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Featured Courses</h2>
            <p className="mt-2 text-foreground/60">Curated content to boost your learning journey</p>
          </div>
          <Link 
            href="/explore" 
            className="text-primary hover:text-primary/80 font-medium flex items-center transition-colors duration-200 mt-4 sm:mt-0"
          >
            Browse all courses
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-1 h-4 w-4">
              <path d="M5 12h14"></path>
              <path d="m12 5 7 7-7 7"></path>
            </svg>
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {isLoading ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="h-64 bg-secondary/40 animate-pulse rounded-xl"></div>
            ))
          ) : error ? (
            <p className="col-span-full text-destructive font-medium flex items-center">
              <span className="bg-destructive/10 p-1.5 rounded-full mr-2">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-destructive h-4 w-4">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
              </span>
              Failed to load courses
            </p>
          ) : featuredCourses.length === 0 ? (
            <p className="col-span-full text-foreground/70 flex items-center justify-center py-12">
              No courses available yet. Check back soon!
            </p>
          ) : (
            featuredCourses.slice(0, 4).map(course => (
              <CourseCard 
                key={course.id} 
                course={course} 
                authorName="Author Name" // In a real app, you'd fetch this
                lessonCount={5} // In a real app, you'd fetch this
              />
            ))
          )}
        </div>
      </div>

      {/* Become a Mentor CTA */}
      <div className="mt-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-primary via-primary to-accent shadow-lg">
          {/* Decorative elements */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-2xl"></div>
            <div className="absolute top-1/2 -left-24 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-12 right-1/3 w-48 h-48 bg-white/10 rounded-full blur-2xl"></div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
            <div className="pt-12 pb-12 px-6 sm:pt-16 sm:px-16 lg:py-20">
              <div className="max-w-lg">
                <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  <span className="block">Ready to share your knowledge?</span>
                  <span className="block">Become a mentor today.</span>
                </h2>
                <p className="mt-5 text-lg leading-7 text-white/90">
                  Help others learn while earning rewards. Create courses in your area of expertise and join our community of educators making a difference.
                </p>
                <div className="mt-8 flex flex-col sm:flex-row gap-4">
                  <Button 
                    size="lg"
                    className="bg-white hover:bg-white/90 text-primary font-medium shadow-lg hover:shadow-xl transition-all duration-200" 
                    asChild
                  >
                    <Link href="/create-course">
                      Start Creating
                    </Link>
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg"
                    className="bg-transparent border-white text-white hover:bg-white/10 transition-colors duration-200" 
                    asChild
                  >
                    <Link href="/games">
                      Try Educational Games
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
            <div className="relative hidden lg:block">
              <img 
                className="absolute inset-0 w-full h-full object-cover" 
                src="https://images.unsplash.com/photo-1544531585-9847b68c8c86?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=800" 
                alt="Person teaching a group of students" 
              />
              <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-transparent"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
