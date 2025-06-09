import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import CourseCard from '@/components/CourseCard';
import useCourseStore from '@/store/useCourseStore';
import { useAuth } from '@/components/AuthProvider';
import { 
  TrendingUp, 
  Sparkles, 
  Star, 
  Flame, 
  HeartPulse, 
  Zap, 
  PenTool, 
  BookOpen, 
  Lightbulb,
  MoveRight,
  Users,
  Search,
  Hash,
  Play,
  Clock,
  Award,
  ChevronRight,
  Brain,
  Target,
  Rocket
} from 'lucide-react';
import tigerMentorImage from '@assets/ChatGPT Image 9.06.2025 o 21_35_35_1749498904620.png';

const NewHome = () => {
  const { user, isAuthenticated } = useAuth();
  const { 
    categories, 
    featuredCourses, 
    fetchCategories, 
    fetchFeaturedCourses,
    isLoading,
    error
  } = useCourseStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [popularHashtags, setPopularHashtags] = useState<string[]>([]);
  const [trendingCourses, setTrendingCourses] = useState<any[]>([]);

  // Fetch popular hashtags from API
  useEffect(() => {
    const fetchPopularHashtags = async () => {
      try {
        const response = await fetch('/api/search/popular-hashtags');
        if (response.ok) {
          const hashtags = await response.json();
          setPopularHashtags(hashtags.slice(0, 8));
        }
      } catch (error) {
        console.warn('Failed to fetch popular hashtags');
        setPopularHashtags(['javascript', 'python', 'webdev', 'ai', 'design', 'data-science']);
      }
    };

    fetchPopularHashtags();
  }, []);

  useEffect(() => {
    fetchCategories();
    fetchFeaturedCourses();
  }, [fetchCategories, fetchFeaturedCourses]);

  useEffect(() => {
    if (featuredCourses.length > 0) {
      // Sort by enrollment count and rating for trending
      const trending = [...featuredCourses]
        .sort((a, b) => (b.enrollmentCount || 0) * (b.rating || 0) - (a.enrollmentCount || 0) * (a.rating || 0))
        .slice(0, 6);
      setTrendingCourses(trending);
    }
  }, [featuredCourses]);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      window.location.href = `/explore?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 opacity-90"></div>
        <div className="absolute inset-0 opacity-20" style={{backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='7' cy='7' r='7'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`}}></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center text-white">
            {/* Welcome badge */}
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm text-white text-sm font-medium mb-8">
              <Sparkles className="h-4 w-4 mr-2 text-yellow-300" />
              {isAuthenticated ? `Welcome back, ${user?.firstName || 'Learner'}!` : 'Welcome to the learning revolution'}
            </div>

            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
              <span className="block">Learn</span>
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-yellow-300 via-pink-300 to-blue-300">
                Without Limits
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto">
              Discover courses, connect with mentors, and master new skills with our AI-powered learning platform
            </p>

            {/* Search bar */}
            <div className="max-w-2xl mx-auto mb-12">
              <div className="relative flex items-center">
                <div className="absolute left-4 text-white/60">
                  <Search className="h-6 w-6" />
                </div>
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="What do you want to learn today?"
                  className="w-full bg-white/10 backdrop-blur-md border-white/20 pl-12 pr-20 py-6 text-lg text-white placeholder:text-white/60 focus:ring-2 focus:ring-white/30 rounded-2xl"
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
                <Button 
                  onClick={handleSearch}
                  className="absolute right-2 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-xl px-6 py-3"
                >
                  <Rocket className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Popular hashtags */}
            <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
              <span className="text-white/80 text-sm font-medium">Trending:</span>
              {popularHashtags.map(tag => (
                <Link key={tag} href={`/explore?hashtag=${tag}`}>
                  <Badge 
                    variant="secondary" 
                    className="bg-white/10 hover:bg-white/20 border-white/20 text-white px-4 py-2 text-sm rounded-full transition-all cursor-pointer backdrop-blur-sm"
                  >
                    <Hash className="h-3.5 w-3.5 mr-1" />
                    {tag}
                  </Badge>
                </Link>
              ))}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold mb-2">10K+</div>
                <div className="text-white/80">Active Learners</div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold mb-2">500+</div>
                <div className="text-white/80">Expert Courses</div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold mb-2">50+</div>
                <div className="text-white/80">Skill Categories</div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold mb-2">24/7</div>
                <div className="text-white/80">AI Mentor Support</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Mentor Section */}
      <div className="py-20 bg-gradient-to-r from-orange-100 to-yellow-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-orange-200 text-orange-800 text-sm font-medium mb-6">
                <Brain className="h-4 w-4 mr-2" />
                Meet Your AI Mentor
              </div>
              
              <h2 className="text-4xl font-extrabold text-gray-900 mb-6">
                Learn with Your Personal 
                <span className="text-orange-600"> Tiger Mentor</span>
              </h2>
              
              <p className="text-xl text-gray-600 mb-8">
                Our AI-powered mentor adapts to your learning style, provides instant feedback, 
                and guides you through every step of your learning journey.
              </p>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-center">
                  <div className="bg-orange-100 p-2 rounded-lg mr-4">
                    <Target className="h-5 w-5 text-orange-600" />
                  </div>
                  <span className="text-gray-700">Personalized learning paths</span>
                </div>
                <div className="flex items-center">
                  <div className="bg-orange-100 p-2 rounded-lg mr-4">
                    <Zap className="h-5 w-5 text-orange-600" />
                  </div>
                  <span className="text-gray-700">Instant doubt resolution</span>
                </div>
                <div className="flex items-center">
                  <div className="bg-orange-100 p-2 rounded-lg mr-4">
                    <Award className="h-5 w-5 text-orange-600" />
                  </div>
                  <span className="text-gray-700">Progress tracking & rewards</span>
                </div>
              </div>
              
              <Button className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-4 rounded-xl text-lg font-medium">
                Start Learning with Mentor
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
            
            <div className="flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-yellow-400 rounded-3xl blur-2xl opacity-30 scale-110"></div>
                <img 
                  src={tigerMentorImage} 
                  alt="AI Tiger Mentor" 
                  className="relative w-80 h-80 object-cover rounded-3xl shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trending Courses */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-4xl font-extrabold text-gray-900 mb-4">
                Trending Courses
              </h2>
              <p className="text-xl text-gray-600 flex items-center">
                <Flame className="h-5 w-5 mr-2 text-red-500" />
                Most popular courses this week
              </p>
            </div>
            
            <Link href="/explore">
              <Button variant="outline" className="rounded-xl px-6 py-3">
                View All Courses
                <MoveRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading ? (
              Array(6).fill(0).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <div className="h-48 bg-gray-200 animate-pulse"></div>
                  <CardContent className="p-6">
                    <div className="h-4 bg-gray-200 rounded animate-pulse mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                  </CardContent>
                </Card>
              ))
            ) : (
              trendingCourses.map(course => (
                <CourseCard key={course.id} course={course} />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Categories Section */}
      <div className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-extrabold text-gray-900 mb-4">
              Explore Categories
            </h2>
            <p className="text-xl text-gray-600">
              Choose from our wide range of learning categories
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {categories.slice(0, 12).map(category => (
              <Link key={category.id} href={`/explore?category=${category.id}`}>
                <Card className="group hover:shadow-lg transition-all duration-300 cursor-pointer border-0 bg-white">
                  <CardContent className="p-6 text-center">
                    <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${
                      category.color === 'blue' ? 'from-blue-400 to-blue-600' :
                      category.color === 'green' ? 'from-green-400 to-green-600' :
                      category.color === 'purple' ? 'from-purple-400 to-purple-600' :
                      category.color === 'red' ? 'from-red-400 to-red-600' :
                      category.color === 'yellow' ? 'from-yellow-400 to-yellow-600' :
                      'from-gray-400 to-gray-600'
                    } flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      {category.icon === 'code' && <Zap className="h-8 w-8 text-white" />}
                      {category.icon === 'design' && <PenTool className="h-8 w-8 text-white" />}
                      {category.icon === 'business' && <TrendingUp className="h-8 w-8 text-white" />}
                      {category.icon === 'science' && <Lightbulb className="h-8 w-8 text-white" />}
                      {category.icon === 'health' && <HeartPulse className="h-8 w-8 text-white" />}
                      {category.icon === 'language' && <BookOpen className="h-8 w-8 text-white" />}
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">{category.name}</h3>
                    <p className="text-sm text-gray-500">
                      {category.courseCount || 0} courses
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 bg-gradient-to-r from-indigo-600 to-purple-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-extrabold text-white mb-6">
            Ready to Start Your Learning Journey?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Join thousands of learners who are already transforming their careers
          </p>
          
          {!isAuthenticated ? (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth">
                <Button className="bg-white text-indigo-600 hover:bg-gray-100 px-8 py-4 rounded-xl text-lg font-medium">
                  Get Started Free
                </Button>
              </Link>
              <Link href="/explore">
                <Button variant="outline" className="border-white text-white hover:bg-white hover:text-indigo-600 px-8 py-4 rounded-xl text-lg font-medium">
                  Browse Courses
                </Button>
              </Link>
            </div>
          ) : (
            <Link href="/dashboard">
              <Button className="bg-white text-indigo-600 hover:bg-gray-100 px-8 py-4 rounded-xl text-lg font-medium">
                Continue Learning
                <Play className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewHome;