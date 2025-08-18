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
    <div className="pt-8 pb-16">
      {/* Professional Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="hero-section rounded-lg border border-border shadow-sm overflow-hidden">
          <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-12 py-16 px-8 lg:px-16">
            <div className="space-y-8">
              {/* Professional badge */}
              <div className="badge-professional">
                <BookOpen className="h-4 w-4 mr-2" />
                <span>Professional Learning Platform</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight text-foreground">
                <span className="block">Master New Skills</span>
                <span className="block text-primary">
                  With Confidence
                </span>
              </h1>

              <p className="text-xl text-muted-foreground leading-relaxed max-w-lg">
                A trusted platform for professionals and learners to develop expertise through interactive courses, practical exercises, and real-world applications.
              </p>

              {/* Key features showcase */}
              <div className="flex flex-wrap gap-4 pt-4">
                <div className="flex items-center text-sm text-muted-foreground">
                  <Award className="h-4 w-4 mr-2 text-primary" />
                  <span>Industry-recognized certificates</span>
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Users className="h-4 w-4 mr-2 text-primary" />
                  <span>Expert instructors</span>
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Clock className="h-4 w-4 mr-2 text-primary" />
                  <span>Self-paced learning</span>
                </div>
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

            {/* Professional feature showcase */}
            <div className="relative lg:flex items-center justify-center hidden">
              <div className="grid grid-cols-2 gap-6 w-full max-w-lg">
                {/* Feature cards */}
                <div className="feature-card">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <BookOpen className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">Interactive Courses</h3>
                  <p className="text-sm text-muted-foreground">Hands-on learning with real-world projects and assignments.</p>
                </div>
                
                <div className="feature-card">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">Expert Instructors</h3>
                  <p className="text-sm text-muted-foreground">Learn from industry professionals and experienced educators.</p>
                </div>

                <div className="feature-card">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <Award className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">Certificates</h3>
                  <p className="text-sm text-muted-foreground">Earn recognized credentials to advance your career.</p>
                </div>

                <div className="feature-card">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <Clock className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">Self-paced</h3>
                  <p className="text-sm text-muted-foreground">Learn at your own speed with flexible scheduling.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Professional Topics Section */}
      <div className="mt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              Popular Topics
            </h2>
            <p className="mt-2 text-muted-foreground flex items-center">
              <TrendingUp className="h-4 w-4 mr-2 text-primary" />
              Explore courses by subject area
            </p>
          </div>

          {selectedHashtag && (
            <Button
              className="btn-secondary mt-4 md:mt-0"
              onClick={() => setSelectedHashtag(null)}
            >
              Clear filter: {selectedHashtag}
            </Button>
          )}
        </div>

        {/* Professional Topic Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
          {hashtagsLoading ? (
            Array(12).fill(0).map((_, i) => (
              <div key={i} className="h-20 bg-muted/40 animate-pulse rounded-lg"></div>
            ))
          ) : (
            hashtagsArray.slice(0, 12).map((item: any) => (
              <Card 
                key={item.tag}
                className={`feature-card cursor-pointer transition-all hover:shadow-md ${
                  selectedHashtag === item.tag ? 'ring-2 ring-primary bg-primary/5' : ''
                }`}
                onClick={() => setSelectedHashtag(selectedHashtag === item.tag ? null : item.tag)}
              >
                <CardContent className="p-4 text-center">
                  <div className="flex justify-center mb-3 text-primary">
                    {getHashtagIcon(item.tag)}
                  </div>
                  <div className="font-semibold text-sm text-foreground">{item.tag}</div>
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