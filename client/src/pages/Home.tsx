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
      <div className="mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-heading font-semibold text-neutral-900 sm:text-3xl">Popular Categories</h2>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="h-20 bg-gray-100 animate-pulse rounded-lg"></div>
            ))
          ) : error ? (
            <p className="col-span-full text-red-500">Failed to load categories</p>
          ) : (
            categories.slice(0, 4).map(category => (
              <CategoryCard key={category.id} category={category} />
            ))
          )}
        </div>
      </div>

      {/* Featured Courses */}
      <div className="mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-heading font-semibold text-neutral-900 sm:text-3xl">Featured Courses</h2>
          <Link href="/explore" className="text-primary hover:text-primary-700 font-medium flex items-center">
            View all
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {isLoading ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="h-64 bg-gray-100 animate-pulse rounded-lg"></div>
            ))
          ) : error ? (
            <p className="col-span-full text-red-500">Failed to load courses</p>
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
      <div className="mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-primary rounded-xl shadow-xl overflow-hidden">
          <div className="pt-10 pb-12 px-6 sm:pt-16 sm:px-16 lg:py-16 lg:pr-0 xl:py-20 xl:px-20">
            <div className="lg:self-center lg:max-w-3xl">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                <span className="block">Ready to share your knowledge?</span>
                <span className="block">Become a mentor today.</span>
              </h2>
              <p className="mt-4 text-lg leading-6 text-white opacity-75">
                Help others learn while earning rewards. Create courses in your area of expertise and join our community of educators making a difference.
              </p>
              <Button 
                variant="secondary"
                className="mt-8 bg-white hover:bg-neutral-100 text-primary border border-transparent shadow" 
                asChild
              >
                <Link href="/create">
                  Start Creating
                </Link>
              </Button>
            </div>
          </div>
          <div className="relative mt-12 md:mt-0">
            <img 
              className="w-full sm:w-auto sm:max-w-none sm:h-64 md:h-96 lg:h-full rounded-md shadow-xl object-cover" 
              src="https://images.unsplash.com/photo-1544531585-9847b68c8c86?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=500" 
              alt="Person teaching a group of students" 
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
