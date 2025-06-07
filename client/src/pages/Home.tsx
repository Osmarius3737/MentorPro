import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import CategoryCard from '@/components/CategoryCard';
import CourseCard from '@/components/CourseCard';
import useCourseStore from '@/store/useCourseStore';
import { SparkTooltip, WisdomTooltip, RocketTooltip, CrystalTooltip } from '@/components/MascotTooltip';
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
} from 'lucide-react';

const Home = () => {
  const { 
    categories, 
    featuredCourses, 
    fetchCategories, 
    fetchFeaturedCourses,
    isLoading,
    error
  } = useCourseStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('trending');

  // Trending topics/hashtags for Gen Z vibe
  const trendingHashtags = [
    'coding', 'design', 'finance', 'ai', 'selfcare', 
    'productivity', 'dataScience', 'crypto', 'creativity'
  ];

  useEffect(() => {
    fetchCategories();
    fetchFeaturedCourses();
  }, [fetchCategories, fetchFeaturedCourses]);

  return (
    <div className="pt-4 pb-16">
      {/* Hero Section - Elegant and subtle */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-500/90 via-indigo-400/90 to-violet-400/90 shadow-xl">
          {/* Animated background elements for modern effect */}
          <div className="absolute inset-0 w-full h-full overflow-hidden opacity-15">
            <div className="absolute top-0 left-1/4 w-64 h-64 bg-white rounded-full mix-blend-overlay blur-3xl animate-blob"></div>
            <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-white rounded-full mix-blend-overlay blur-3xl animate-blob animation-delay-2000"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-white rounded-full mix-blend-overlay blur-3xl animate-blob animation-delay-4000"></div>
          </div>

          <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-8 p-8 lg:p-12">
            <div className="text-white space-y-6 lg:pr-12">
              {/* Modern badge - TikTok style */}
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-white text-sm font-medium">
                <Flame className="h-4 w-4 mr-2 text-blue-200" />
                <span>Learning reimagined</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                <span className="block">Level Up Your</span>
                <span className="block bg-clip-text text-transparent bg-gradient-to-r from-slate-100 to-white">
                  Skills & Knowledge
                </span>
              </h1>

              <p className="text-xl text-white/90">
                The platform where knowledge meets aesthetic. Learn, create, and share in your own unique style.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                {/* Trending hashtags - TikTok style */}
                {trendingHashtags.slice(0, 5).map((tag, index) => (
                  <SparkTooltip 
                    key={tag}
                    content={`Explore trending ${tag} courses and join the learning community!`}
                  >
                    <Badge 
                      variant="outline" 
                      className="bg-white/10 hover:bg-white/20 border-none text-white px-3 py-1 text-sm rounded-full transition-all cursor-pointer backdrop-blur-sm"
                    >
                      <Hash className="h-3.5 w-3.5 mr-1" />
                      {tag}
                    </Badge>
                  </SparkTooltip>
                ))}
              </div>

              {/* Mascot Demo Section */}
              <div className="pt-6 flex flex-wrap gap-3">
                <SparkTooltip content="Hi! I'm Spark ✨ - I love helping with exciting discoveries!">
                  <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-white/30">
                    Hover for Spark
                  </Button>
                </SparkTooltip>
                <WisdomTooltip content="Greetings! I'm Wisdom 🦉 - I guide you to knowledge and understanding.">
                  <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-white/30">
                    Hover for Wisdom
                  </Button>
                </WisdomTooltip>
                <RocketTooltip content="Hey there! I'm Rocket 🚀 - Let's blast off to new achievements!">
                  <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-white/30">
                    Hover for Rocket
                  </Button>
                </RocketTooltip>
              </div>

              {/* Search with modern styling */}
              <div className="pt-4 max-w-md">
                <CrystalTooltip content="Search through thousands of courses to find your perfect learning path!">
                  <div className="relative flex items-center">
                    <div className="absolute left-3 text-white/50">
                      <Search className="h-5 w-5" />
                    </div>
                    <Input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search courses, topics, skills..."
                      className="w-full bg-white/10 border-none pl-10 pr-16 py-6 text-white placeholder:text-white/50 focus:ring-2 focus:ring-white/30 rounded-full"
                    />
                    <RocketTooltip content="Launch your search and discover amazing learning opportunities!">
                      <Button className="absolute right-1.5 bg-white/90 hover:bg-white transition-opacity text-indigo-500 rounded-full px-4 py-5">
                        <Zap className="h-5 w-5" />
                      </Button>
                    </RocketTooltip>
                  </div>
                </CrystalTooltip>
              </div>

              {/* Stats with modern styling */}
              <div className="grid grid-cols-3 gap-4 pt-4">
                <div className="flex flex-col items-center p-3 rounded-xl bg-white/10 backdrop-blur-sm">
                  <div className="text-2xl font-bold">500+</div>
                  <div className="text-white/70 text-sm">Topics</div>
                </div>
                <div className="flex flex-col items-center p-3 rounded-xl bg-white/10 backdrop-blur-sm">
                  <div className="text-2xl font-bold">1000+</div>
                  <div className="text-white/70 text-sm">Courses</div>
                </div>
                <div className="flex flex-col items-center p-3 rounded-xl bg-white/10 backdrop-blur-sm">
                  <div className="text-2xl font-bold">50K+</div>
                  <div className="text-white/70 text-sm">Learners</div>
                </div>
              </div>
            </div>

            {/* Modern image collage - TikTok/Instagram inspired */}
            <div className="relative flex items-center justify-center p-4">
              <div className="relative w-full max-w-md aspect-[4/5] bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-3xl overflow-hidden shadow-2xl">
                {/* Floating elements for dynamic effect */}
                <div className="absolute top-6 right-6 bg-white/20 backdrop-blur-md rounded-xl p-2 shadow-lg animate-float">
                  <Sparkles className="h-5 w-5 text-amber-300" />
                </div>
                <div className="absolute bottom-24 left-4 bg-white/20 backdrop-blur-md rounded-xl p-2 shadow-lg animate-float animation-delay-1000">
                  <HeartPulse className="h-5 w-5 text-pink-300" />
                </div>
                <div className="absolute bottom-6 right-8 bg-white/20 backdrop-blur-md rounded-xl p-2 shadow-lg animate-float animation-delay-2000">
                  <Lightbulb className="h-5 w-5 text-amber-300" />
                </div>

                {/* Main image */}
                <img 
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=1000" 
                  alt="Students collaborating" 
                  className="absolute inset-0 w-full h-full object-cover opacity-90 mix-blend-overlay"
                />

                {/* Content overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-purple-900/80 via-fuchsia-900/30 to-transparent">
                  <div className="absolute bottom-8 left-0 right-0 p-6 text-white">
                    <div className="flex items-center mb-4">
                      <div className="h-10 w-10 rounded-full bg-pink-500 flex items-center justify-center mr-3">
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-lg font-semibold">Start learning</div>
                        <div className="text-white/70 text-sm">3-minute setup</div>
                      </div>
                    </div>

                    <RocketTooltip content="Begin your learning journey with thousands of expert-created courses!">
                      <Button className="w-full bg-white hover:bg-white/90 text-purple-800 font-medium py-6 rounded-xl flex items-center justify-center">
                        Get Started
                        <MoveRight className="ml-2 h-5 w-5" />
                      </Button>
                    </RocketTooltip>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Categories - Modern style tabs */}
      <div className="mt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Modern header with gradient text */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-indigo-800">
              Explore Categories
            </h2>
            <p className="mt-2 text-foreground/60 flex items-center">
              <TrendingUp className="h-4 w-4 mr-2 text-indigo-400" />
              Find your perfect learning path
            </p>
          </div>

          <WisdomTooltip content="Discover all learning categories and find your passion!">
            <Link href="/explore" className="mt-4 md:mt-0 group flex items-center text-base font-medium px-4 py-2 rounded-full bg-indigo-500/90 text-white hover:bg-indigo-600 transition-all">
              See all categories
              <MoveRight className="ml-2 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </WisdomTooltip>
        </div>

        {/* Scrollable category row - TikTok/IG style */}
        <div className="relative -mx-4 px-4 pb-4">
          <div className="flex overflow-x-auto py-2 px-2 -mx-2 space-x-4 no-scrollbar">
            {isLoading ? (
              Array(6).fill(0).map((_, i) => (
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
                  className="flex-none w-64 transition-transform hover:scale-105 duration-300"
                >
                  <Link href={`/explore?category=${category.id}`}>
                    <div className="relative h-28 rounded-2xl overflow-hidden group">
                      {/* Category card with hover effect */}
                      <div className={`absolute inset-0 bg-gradient-to-br opacity-90 ${
                        category.color === 'primary' ? 'from-violet-500 to-violet-700' :
                        category.color === 'secondary' ? 'from-blue-500 to-blue-700' :
                        category.color === 'accent' ? 'from-pink-500 to-pink-700' :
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
                            {category.icon === 'language' && <PenTool className="h-6 w-6 text-white" />}
                            {category.icon === 'code' && <Zap className="h-6 w-6 text-white" />}
                            {category.icon === 'brush' && <PenTool className="h-6 w-6 text-white" />}
                            {category.icon === 'science' && <Lightbulb className="h-6 w-6 text-white" />}
                            {category.icon === 'business' && <TrendingUp className="h-6 w-6 text-white" />}
                            {category.icon === 'health' && <HeartPulse className="h-6 w-6 text-white" />}
                            {category.icon === 'math' && <Hash className="h-6 w-6 text-white" />}
                            {category.icon === 'music' && <Sparkles className="h-6 w-6 text-white" />}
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
                  </Link>
                </div>
              ))
            )}
          </div>

          {/* Gradient fades on sides for scrolling effect */}
          <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-background to-transparent pointer-events-none"></div>
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-background to-transparent pointer-events-none"></div>
        </div>
      </div>

      {/* Featured Courses - Modern feed */}
      <div className="mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Trending header with tabs */}
        <div className="flex flex-col mb-8">
          <div className="flex justify-between items-center">
            <h2 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-indigo-800">
              Trending Now
            </h2>

            <Link 
              href="/explore" 
              className="group flex items-center text-base font-medium px-4 py-2 rounded-full bg-white/90 shadow-md hover:shadow-lg transition-all"
            >
              <span className="text-indigo-500 font-medium">
                See all courses
              </span>
              <MoveRight className="ml-2 h-4 w-4 text-indigo-400 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {/* Scrollable tabs - Modern style */}
          <div className="mt-6 flex space-x-3 overflow-x-auto no-scrollbar pb-2">
            <Button 
              variant={activeTab === 'trending' ? 'default' : 'outline'}
              className={`rounded-full ${activeTab === 'trending' ? 'bg-indigo-500/80' : ''}`}
              onClick={() => setActiveTab('trending')}
            >
              <Flame className={`h-4 w-4 mr-2 ${activeTab === 'trending' ? 'text-white' : 'text-indigo-400'}`} />
              For You
            </Button>
            <Button 
              variant={activeTab === 'new' ? 'default' : 'outline'}
              className={`rounded-full ${activeTab === 'new' ? 'bg-indigo-500/80' : ''}`}
              onClick={() => setActiveTab('new')}
            >
              <Sparkles className={`h-4 w-4 mr-2 ${activeTab === 'new' ? 'text-white' : 'text-blue-400'}`} />
              New & Fresh
            </Button>
            <Button 
              variant={activeTab === 'popular' ? 'default' : 'outline'}
              className={`rounded-full ${activeTab === 'popular' ? 'bg-indigo-500/80' : ''}`}
              onClick={() => setActiveTab('popular')}
            >
              <TrendingUp className={`h-4 w-4 mr-2 ${activeTab === 'popular' ? 'text-white' : 'text-slate-400'}`} />
              Most Popular
            </Button>
            <Button 
              variant={activeTab === 'top' ? 'default' : 'outline'}
              className={`rounded-full ${activeTab === 'top' ? 'bg-indigo-500/80' : ''}`}
              onClick={() => setActiveTab('top')}
            >
              <Star className={`h-4 w-4 mr-2 ${activeTab === 'top' ? 'text-white' : 'text-slate-400'}`} />
              Top Rated
            </Button>
          </div>
        </div>

        {/* Modern course grid with hover effects */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {isLoading ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="h-80 bg-secondary/40 animate-pulse rounded-2xl"></div>
            ))
          ) : error ? (
            <div className="col-span-full text-destructive font-medium flex items-center justify-center p-10 rounded-2xl bg-destructive/5">
              <span className="bg-destructive/10 p-2 rounded-full mr-3">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-destructive h-5 w-5">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
              </span>
              <span className="text-lg">Failed to load courses</span>
            </div>
          ) : featuredCourses.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center py-16 px-4 rounded-2xl bg-gradient-to-br from-fuchsia-50 to-pink-50 border border-pink-100">
              <Sparkles className="h-12 w-12 text-pink-300 mb-4" />
              <h3 className="text-xl font-semibold text-center mb-2">Courses coming soon!</h3>
              <p className="text-foreground/70 text-center max-w-md">
                We're crafting amazing learning experiences for you. Check back soon or create your own course!
              </p>
              <Button className="mt-6 bg-gradient-to-r from-violet-600 to-pink-600 hover:opacity-90">
                Create a Course
              </Button>
            </div>
          ) : (
            featuredCourses.slice(0, 8).map(course => {
              return (
              <div key={course.id} className="group relative overflow-hidden rounded-2xl transition-all duration-300 hover:shadow-xl">
                {/* Course card with modern styling */}
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl">
                  {/* Course thumbnail */}
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-400/90 to-indigo-600/90 opacity-80"></div>

                  {/* Course overlay with details */}
                  <div className="absolute inset-0 p-6 flex flex-col justify-between">
                    <div className="flex justify-between">
                      {/* Category badge */}
                      <Badge className="bg-white/20 backdrop-blur-sm border-none text-white">
                        {categories.find(c => c.id === course.categoryId)?.name || 'Course'}
                      </Badge>

                      {/* Rating */}
                      <div className="flex items-center bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full">
                        <Star className="h-3.5 w-3.5 text-slate-100 mr-1 fill-slate-100" />
                        <span className="text-white text-xs font-medium">{course.rating ? course.rating.toFixed(1) : 'N/A'}</span>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-white font-bold text-xl mb-2 line-clamp-2">{course.title}</h3>
                      <p className="text-white/80 text-sm line-clamp-2 mb-3">{course.description}</p>

                      <div className="flex justify-between items-center">
                        <div className="flex items-center">
                          <div className="bg-white/20 backdrop-blur-sm h-8 w-8 rounded-full flex items-center justify-center mr-2">
                            <Users className="h-4 w-4 text-white" />
                          </div>
                          <span className="text-white text-sm">{course.enrollmentCount || 0} enrolled</span>
                        </div>

                        <Link href={`/courses/${course.id}`}>
                          <Button size="sm" className="bg-white text-indigo-600 hover:bg-white/90 border-none">
                            View
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Hover effect overlay - more subtle */}
                  <div className="absolute inset-0 bg-gradient-to-t from-indigo-800/70 to-indigo-700/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
              </div>
              );
            })
          )}
        </div>
      </div>

      {/* Creator CTA - Modern style */}
      <div className="mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="relative rounded-3xl overflow-hidden shadow-2xl">
          {/* Background with animated gradient overlay */}
          <div className="absolute inset-0 bg-black">
            <img 
              src="https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=2000&h=1000&q=80" 
              alt="Creator background" 
              className="w-full h-full object-cover opacity-50"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-900/90 via-indigo-800/80 to-slate-900/80"></div>

            {/* Animated decorative elements */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 mix-blend-overlay blur-3xl opacity-20 animate-blob"></div>
              <div className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 mix-blend-overlay blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
              <div className="absolute top-1/2 right-1/3 w-72 h-72 rounded-full bg-gradient-to-r from-slate-500 to-blue-500 mix-blend-overlay blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
            </div>
          </div>

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-16 px-6 sm:px-12">
            {/* Content section */}
            <div className="lg:col-span-7 lg:pr-8">
              {/* Creator fund badge */}
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm text-white text-sm font-medium mb-6">
                <Sparkles className="h-4 w-4 mr-2 text-blue-300" />
                <span>Creator Program</span>
              </div>

              <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-6 leading-tight">
                Share Your <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-white">Skills</span> &<br />
                Earn <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-white">Recognition</span>
              </h2>

              <div className="space-y-6 text-white/90">
                <div className="flex items-start">
                  <div className="bg-white/10 backdrop-blur-sm p-2 rounded-lg mr-4 mt-1">
                    <Zap className="h-6 w-6 text-blue-300" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-1">Grow Your Audience</h3>
                    <p className="text-white/80">Build your brand while helping others learn new skills</p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="bg-white/10 backdrop-blur-sm p-2 rounded-lg mr-4 mt-1">
                    <Flame className="h-6 w-6 text-indigo-300" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-1">Earn Rewards</h3>
                    <p className="text-white/80">Get paid for your knowledge and expertise</p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="bg-white/10 backdrop-blur-sm p-2 rounded-lg mr-4 mt-1">
                    <Users className="h-6 w-6 text-slate-300" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-1">Join a Community</h3>
                    <p className="text-white/80">Connect with other creators and collaborate</p>
                  </div>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap gap-4">
                <Button 
                  size="lg"
                  className="bg-white hover:bg-white/90 transition-all group relative overflow-hidden px-8 py-6"
                  asChild
                >
                  <Link href="/create-course">
                    <span className="text-indigo-600 font-semibold text-lg">
                      Become a Creator
                    </span>
                    <span className="absolute inset-0 -translate-y-full group-hover:translate-y-0 bg-indigo-50 transition-transform duration-300"></span>
                  </Link>
                </Button>

                <Button 
                  variant="outline"
                  size="lg"
                  className="backdrop-blur-sm bg-white/5 border-white/20 text-white hover:bg-white/10 px-8 py-6" 
                  asChild
                >
                  <Link href="/games">
                    <span className="text-lg">Try Games</span>
                  </Link>
                </Button>
              </div>
            </div>

            {/* Phone mockup - TikTok style */}
            <div className="lg:col-span-5 mt-10 lg:mt-0">
              <div className="relative mx-auto max-w-[280px]">
                {/* Phone frame */}
                <div className="relative rounded-[3rem] overflow-hidden border-8 border-gray-900 aspect-[9/19.5] shadow-2xl">
                  {/* Phone content */}
                  <div className="absolute inset-0 bg-gray-900">
                    {/* App content */}
                    <div className="absolute inset-0 overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-violet-600"></div>

                      {/* Mockup content */}
                      <div className="relative h-full flex flex-col">
                        {/* Status bar */}
                        <div className="h-10 bg-black/30 backdrop-blur-sm flex items-center justify-between px-5">
                          <div className="text-white text-xs">9:41</div>
                          <div className="flex space-x-1">
                            <div className="w-4 h-2 bg-white rounded-sm"></div>
                            <div className="w-3 h-2 bg-white rounded-sm"></div>
                            <div className="w-2 h-2 bg-white rounded-sm"></div>
                          </div>
                        </div>

                        {/* Content area */}
                        <div className="flex-1 relative">
                          {/* Profile header */}
                          <div className="absolute top-0 left-0 right-0 p-4 flex items-center">
                            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                              <BookOpen className="h-6 w-6 text-white" />
                            </div>
                            <div className="ml-3">
                              <div className="text-white font-bold">TechTeacher</div>
                              <div className="text-white/70 text-xs">50K followers</div>
                            </div>
                            <Button size="sm" className="ml-auto rounded-full px-4 bg-indigo-600 text-white hover:bg-indigo-700">
                              Follow
                            </Button>
                          </div>

                          {/* Course preview */}
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-center text-white">
                              <Sparkles className="h-10 w-10 mx-auto mb-2 text-blue-200" />
                              <div className="font-bold text-xl">React Masterclass</div>
                              <div className="opacity-80 text-sm">20K enrolled</div>
                            </div>
                          </div>

                          {/* Bottom action bar */}
                          <div className="absolute bottom-0 left-0 right-0 p-4 flex justify-between items-end">
                            <div className="w-3/4">
                              <div className="text-white font-semibold">Learn React in 1 week! 🚀</div>
                              <div className="text-white/70 text-sm">#coding #react #webdev</div>
                            </div>
                            <div className="flex flex-col items-center space-y-4">
                              <div className="bg-white/20 backdrop-blur-sm p-2 rounded-full">
                                <HeartPulse className="h-6 w-6 text-white" />
                              </div>
                              <div className="bg-white/20 backdrop-blur-sm p-2 rounded-full">
                                <Star className="h-6 w-6 text-white" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Decorative elements around phone */}
                <div className="absolute -top-6 -right-6 w-12 h-12 bg-gradient-to-br from-amber-400 to-pink-400 rounded-full p-1">
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                    <Zap className="h-6 w-6 text-pink-500" />
                  </div>
                </div>
                <div className="absolute -bottom-4 -left-4 w-10 h-10 bg-gradient-to-br from-violet-400 to-fuchsia-400 rounded-full p-1">
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                    <Star className="h-5 w-5 text-violet-500" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;