import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import CourseCard from '@/components/CourseCard';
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
  Clock,
  Award,
  Code,
  Palette,
  Calculator,
  Music,
  Globe,
  Briefcase,
  Heart,
  Coffee
} from 'lucide-react';

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHashtag, setSelectedHashtag] = useState<string | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null);

  // Fetch trending hashtags
  const { data: trendingHashtags = [], isLoading: hashtagsLoading } = useQuery({
    queryKey: ['/api/hashtags/trending'],
  });

  // Fetch all courses
  const { data: allCourses = [], isLoading: coursesLoading } = useQuery({
    queryKey: ['/api/courses'],
  });

  // Type-safe data arrays
  const hashtagsArray = Array.isArray(trendingHashtags) ? trendingHashtags : [];
  const coursesArray = Array.isArray(allCourses) ? allCourses : [];

  // Filter courses based on selected hashtag, theme, or search query
  const filteredCourses = coursesArray.filter((course: any) => {
    const matchesSearch = !searchQuery || 
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesHashtag = !selectedHashtag || 
      (course.hashtags && course.hashtags.includes(selectedHashtag));
    
    const matchesTheme = !selectedTheme || course.lessonTheme === selectedTheme;
    
    return matchesSearch && matchesHashtag && matchesTheme;
  });

  // Get featured courses (published and highly rated)
  const featuredCourses = coursesArray
    .filter((course: any) => course.published)
    .slice(0, 6);

  // Get hashtag icon
  const getHashtagIcon = (hashtag: string) => {
    const iconMap: { [key: string]: any } = {
      'javascript': Code,
      'webdev': Globe,
      'html': Code,
      'css': Palette,
      'react': Code,
      'nodejs': Code,
      'python': Code,
      'design': Palette,
      'ui': Palette,
      'ux': Users,
      'business': Briefcase,
      'marketing': TrendingUp,
      'finance': Calculator,
      'math': Calculator,
      'science': Lightbulb,
      'art': Palette,
      'music': Music,
      'health': Heart,
      'fitness': HeartPulse,
      'productivity': Zap,
      'ai': Lightbulb,
      'machinelearning': Lightbulb,
      'data': Calculator,
      'mobile': Code,
      'gaming': Coffee,
      'photography': Palette,
      'writing': PenTool,
      'language': Globe,
    };
    
    const IconComponent = iconMap[hashtag.toLowerCase()] || Hash;
    return <IconComponent className="h-4 w-4" />;
  };

  return (
    <div className="pt-4 pb-16">
      {/* Hero Section with Hashtag Theme */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-500/90 via-indigo-400/90 to-violet-400/90 shadow-xl">
          {/* Animated background elements */}
          <div className="absolute inset-0 w-full h-full overflow-hidden opacity-15">
            <div className="absolute top-0 left-1/4 w-64 h-64 bg-white rounded-full mix-blend-overlay blur-3xl animate-blob"></div>
            <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-white rounded-full mix-blend-overlay blur-3xl animate-blob animation-delay-2000"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-white rounded-full mix-blend-overlay blur-3xl animate-blob animation-delay-4000"></div>
          </div>

          <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-8 p-8 lg:p-12">
            <div className="text-white space-y-6 lg:pr-12">
              {/* Modern badge */}
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-white text-sm font-medium">
                <Hash className="h-4 w-4 mr-2 text-blue-200" />
                <span>Discover by hashtags</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                <span className="block">Learn What's</span>
                <span className="block bg-clip-text text-transparent bg-gradient-to-r from-slate-100 to-white">
                  Trending Now
                </span>
              </h1>

              <p className="text-xl text-white/90">
                Explore courses through trending hashtags. Find exactly what you're looking for in seconds.
              </p>

              {/* Trending hashtags preview */}
              <div className="flex flex-wrap gap-3 pt-2">
                {hashtagsLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <div key={i} className="h-8 w-20 bg-white/10 rounded-full animate-pulse"></div>
                  ))
                ) : (
                  hashtagsArray.slice(0, 5).map((item: any) => (
                    <Badge 
                      key={item.tag}
                      variant="outline" 
                      className="bg-white/10 hover:bg-white/20 border-none text-white px-3 py-1 text-sm rounded-full transition-all cursor-pointer backdrop-blur-sm"
                      onClick={() => setSelectedHashtag(item.tag)}
                    >
                      <Hash className="h-3.5 w-3.5 mr-1" />
                      {item.tag}
                      <span className="ml-1 text-white/70">({item.count})</span>
                    </Badge>
                  ))
                )}
              </div>

              {/* Theme Filters */}
              <div className="flex flex-wrap gap-2 pt-4">
                <Badge 
                  variant="outline" 
                  className={`${selectedTheme === null ? 'bg-white/20 border-white' : 'bg-white/10 hover:bg-white/20'} border-none text-white px-3 py-1 text-sm rounded-full transition-all cursor-pointer backdrop-blur-sm`}
                  onClick={() => setSelectedTheme(null)}
                >
                  All Themes
                </Badge>
                <Badge 
                  variant="outline" 
                  className={`${selectedTheme === 'language-learning' ? 'bg-white/20 border-white' : 'bg-white/10 hover:bg-white/20'} border-none text-white px-3 py-1 text-sm rounded-full transition-all cursor-pointer backdrop-blur-sm`}
                  onClick={() => setSelectedTheme('language-learning')}
                >
                  🌍 Language Learning
                </Badge>
                <Badge 
                  variant="outline" 
                  className={`${selectedTheme === 'standard' ? 'bg-white/20 border-white' : 'bg-white/10 hover:bg-white/20'} border-none text-white px-3 py-1 text-sm rounded-full transition-all cursor-pointer backdrop-blur-sm`}
                  onClick={() => setSelectedTheme('standard')}
                >
                  📚 Standard
                </Badge>
                <Badge 
                  variant="outline" 
                  className={`${selectedTheme === 'pixel-rpg' ? 'bg-white/20 border-white' : 'bg-white/10 hover:bg-white/20'} border-none text-white px-3 py-1 text-sm rounded-full transition-all cursor-pointer backdrop-blur-sm`}
                  onClick={() => setSelectedTheme('pixel-rpg')}
                >
                  🎮 Pixel RPG
                </Badge>
                <Badge 
                  variant="outline" 
                  className={`${selectedTheme === 'galaxy' ? 'bg-white/20 border-white' : 'bg-white/10 hover:bg-white/20'} border-none text-white px-3 py-1 text-sm rounded-full transition-all cursor-pointer backdrop-blur-sm`}
                  onClick={() => setSelectedTheme('galaxy')}
                >
                  🌌 Galaxy
                </Badge>
                <Badge 
                  variant="outline" 
                  className={`${selectedTheme === 'dna' ? 'bg-white/20 border-white' : 'bg-white/10 hover:bg-white/20'} border-none text-white px-3 py-1 text-sm rounded-full transition-all cursor-pointer backdrop-blur-sm`}
                  onClick={() => setSelectedTheme('dna')}
                >
                  🧬 DNA
                </Badge>
              </div>

              {/* Search with modern styling */}
              <div className="pt-4 max-w-md">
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
                  <Button className="absolute right-1.5 bg-white/90 hover:bg-white transition-opacity text-indigo-500 rounded-full px-4 py-5">
                    <Zap className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 pt-4">
                <div className="flex flex-col items-center p-3 rounded-xl bg-white/10 backdrop-blur-sm">
                  <div className="text-2xl font-bold">{hashtagsArray.length}+</div>
                  <div className="text-white/70 text-sm">Topics</div>
                </div>
                <div className="flex flex-col items-center p-3 rounded-xl bg-white/10 backdrop-blur-sm">
                  <div className="text-2xl font-bold">{coursesArray.length}+</div>
                  <div className="text-white/70 text-sm">Courses</div>
                </div>
                <div className="flex flex-col items-center p-3 rounded-xl bg-white/10 backdrop-blur-sm">
                  <div className="text-2xl font-bold">50K+</div>
                  <div className="text-white/70 text-sm">Learners</div>
                </div>
              </div>
            </div>

            {/* Modern visual element */}
            <div className="relative flex items-center justify-center p-4">
              <div className="relative w-full max-w-md aspect-[4/5] bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-3xl overflow-hidden shadow-2xl">
                {/* Floating hashtag elements */}
                <div className="absolute top-6 right-6 bg-white/20 backdrop-blur-md rounded-xl p-2 shadow-lg animate-float">
                  <Hash className="h-5 w-5 text-amber-300" />
                </div>
                <div className="absolute bottom-24 left-4 bg-white/20 backdrop-blur-md rounded-xl p-2 shadow-lg animate-float animation-delay-1000">
                  <TrendingUp className="h-5 w-5 text-pink-300" />
                </div>
                <div className="absolute bottom-6 right-8 bg-white/20 backdrop-blur-md rounded-xl p-2 shadow-lg animate-float animation-delay-2000">
                  <Sparkles className="h-5 w-5 text-amber-300" />
                </div>

                {/* Content overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-purple-900/80 via-fuchsia-900/30 to-transparent">
                  <div className="absolute bottom-8 left-0 right-0 p-6 text-white">
                    <div className="flex items-center mb-4">
                      <div className="h-10 w-10 rounded-full bg-pink-500 flex items-center justify-center mr-3">
                        <Hash className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-lg font-semibold">Browse by hashtags</div>
                        <div className="text-white/70 text-sm">Find your perfect course</div>
                      </div>
                    </div>

                    <Link href="/explore">
                      <Button className="w-full bg-white hover:bg-white/90 text-purple-800 font-medium py-6 rounded-xl flex items-center justify-center">
                        Explore All Hashtags
                        <MoveRight className="ml-2 h-5 w-5" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trending Hashtags Section */}
      <div className="mt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-indigo-800">
              Trending Hashtags
            </h2>
            <p className="mt-2 text-foreground/60 flex items-center">
              <TrendingUp className="h-4 w-4 mr-2 text-indigo-400" />
              Discover courses by popular topics
            </p>
          </div>

          {selectedHashtag && (
            <Button
              variant="outline"
              onClick={() => setSelectedHashtag(null)}
              className="mt-4 md:mt-0"
            >
              Clear filter: #{selectedHashtag}
            </Button>
          )}
        </div>

        {/* Hashtag Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
          {hashtagsLoading ? (
            Array(12).fill(0).map((_, i) => (
              <div key={i} className="h-20 bg-secondary/40 animate-pulse rounded-xl"></div>
            ))
          ) : (
            hashtagsArray.slice(0, 12).map((item: any) => (
              <Card 
                key={item.tag}
                className={`cursor-pointer transition-all hover:scale-105 hover:shadow-lg ${
                  selectedHashtag === item.tag ? 'ring-2 ring-indigo-500 bg-indigo-50' : ''
                }`}
                onClick={() => setSelectedHashtag(selectedHashtag === item.tag ? null : item.tag)}
              >
                <CardContent className="p-4 text-center">
                  <div className="flex justify-center mb-2 text-indigo-500">
                    {getHashtagIcon(item.tag)}
                  </div>
                  <div className="font-medium text-sm">#{item.tag}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {item.count} course{item.count !== 1 ? 's' : ''}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Courses Section */}
      <div className="mt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-indigo-800">
              {selectedHashtag ? `#${selectedHashtag} Courses` : 'Featured Courses'}
            </h2>
            <p className="mt-2 text-foreground/60 flex items-center">
              <Flame className="h-4 w-4 mr-2 text-indigo-400" />
              {selectedHashtag ? `Courses tagged with #${selectedHashtag}` : 'Popular courses right now'}
            </p>
          </div>

          <Link 
            href="/explore" 
            className="group flex items-center text-base font-medium px-4 py-2 rounded-full bg-indigo-500/90 text-white hover:bg-indigo-600 transition-all"
          >
            See all courses
            <MoveRight className="ml-2 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* Courses Grid */}
        {coursesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="h-80 bg-secondary/40 animate-pulse rounded-xl"></div>
            ))}
          </div>
        ) : filteredCourses.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="text-muted-foreground">
              <Hash className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">
                {selectedHashtag ? `No courses found for #${selectedHashtag}` : 'No courses found'}
              </h3>
              <p className="text-sm">
                {selectedHashtag 
                  ? 'Try selecting a different hashtag or clearing the filter.'
                  : 'Try adjusting your search query.'
                }
              </p>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.slice(0, 6).map((course: any) => (
              <CourseCard key={course.id} course={course} authorName={course.authorName || 'Unknown Author'} />
            ))}
          </div>
        )}
      </div>

      {/* Quick Stats Section */}
      <div className="mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Learning Made Simple</h2>
            <p className="text-gray-600">Join thousands of learners discovering new skills every day</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-white rounded-xl p-4 shadow-sm mb-3">
                <BookOpen className="h-8 w-8 text-indigo-500 mx-auto" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{coursesArray.length}+</div>
              <div className="text-sm text-gray-600">Courses Available</div>
            </div>
            
            <div className="text-center">
              <div className="bg-white rounded-xl p-4 shadow-sm mb-3">
                <Hash className="h-8 w-8 text-purple-500 mx-auto" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{hashtagsArray.length}+</div>
              <div className="text-sm text-gray-600">Trending Topics</div>
            </div>
            
            <div className="text-center">
              <div className="bg-white rounded-xl p-4 shadow-sm mb-3">
                <Users className="h-8 w-8 text-pink-500 mx-auto" />
              </div>
              <div className="text-2xl font-bold text-gray-900">50K+</div>
              <div className="text-sm text-gray-600">Active Learners</div>
            </div>
            
            <div className="text-center">
              <div className="bg-white rounded-xl p-4 shadow-sm mb-3">
                <Award className="h-8 w-8 text-amber-500 mx-auto" />
              </div>
              <div className="text-2xl font-bold text-gray-900">95%</div>
              <div className="text-sm text-gray-600">Completion Rate</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;