import { useRoute, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Rocket, Telescope, BarChart3, Zap, Target, Sparkles } from 'lucide-react';
import GalaxyMap from '@/components/GalaxyMap';

interface Course {
  id: number;
  title: string;
  description: string;
  categoryId: number;
  lessonTheme?: string;
}

interface Lesson {
  id: number;
  title: string;
  courseId: number;
  lessonOrder: number;
  content: any;
  icon?: string;
}

// Space Station Progress Tracker
const SpaceProgressTracker = ({ currentMissions, totalMissions, course }: { currentMissions: number, totalMissions: number, course: Course }) => {
  const progressPercentage = (currentMissions / totalMissions) * 100;
  const stars = ['⭐', '🌟', '✨', '💫', '🌠', '⭐', '🌟', '✨'];
  
  return (
    <Card className="bg-black/60 border-purple-500/30 backdrop-blur-sm">
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <Sparkles className="w-5 h-5 text-purple-400" />
          <h3 className="text-white font-semibold">Mission Progress</h3>
        </div>
        
        <div className="relative mb-4">
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 1.5, ease: "easeOut" }}
            />
          </div>
          
          <div className="flex justify-between mt-2">
            {stars.slice(0, Math.min(totalMissions, 8)).map((star, i) => (
              <motion.div
                key={i}
                className={`w-6 h-6 rounded-full flex items-center justify-center text-sm border-2 ${
                  i < currentMissions 
                    ? 'bg-purple-400 text-black border-purple-400 shadow-lg shadow-purple-400/50' 
                    : 'bg-gray-700 text-gray-400 border-gray-600'
                }`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                {star}
              </motion.div>
            ))}
          </div>
        </div>
        
        <div className="flex justify-between items-center text-sm">
          <span className="text-purple-400">🚀 {currentMissions}/{totalMissions} Missions Complete</span>
          <span className="text-gray-400">{progressPercentage.toFixed(0)}% Progress</span>
        </div>
      </CardContent>
    </Card>
  );
};

// Space Station Stats Panel
const SpaceStatsPanel = ({ course, lessons }: { course: Course, lessons: Lesson[] }) => {
  return (
    <Card className="bg-black/60 border-blue-500/30 backdrop-blur-sm">
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-4">
          <BarChart3 className="w-5 h-5 text-blue-400" />
          <h3 className="text-white font-semibold">Space Station Stats</h3>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-400" />
              <span className="text-gray-300 text-sm">Mission Streak</span>
            </div>
            <Badge variant="outline" className="border-yellow-400/50 text-yellow-400">
              🔥 5-day streak
            </Badge>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Telescope className="w-4 h-4 text-cyan-400" />
              <span className="text-gray-300 text-sm">Discoveries</span>
            </div>
            <Badge variant="outline" className="border-cyan-400/50 text-cyan-400">
              🔭 3/{lessons.length} Found
            </Badge>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-purple-400" />
              <span className="text-gray-300 text-sm">Navigation</span>
            </div>
            <Badge variant="outline" className="border-purple-400/50 text-purple-400">
              🎯 92% Accuracy
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Space Station Command Center
const SpaceCommandCenter = ({ onNavigate, courseId }: { onNavigate: (route: string) => void, courseId: number }) => {
  const navItems = [
    { icon: Rocket, label: 'Mission Control', route: `/galaxy/${courseId}`, color: 'text-purple-400', description: 'Return to galaxy map' },
    { icon: Telescope, label: "Captain's Log", route: `/galaxy/${courseId}/log`, color: 'text-blue-400', description: 'Personal mission notes' },
    { icon: BarChart3, label: 'Stellar Dashboard', route: `/galaxy/${courseId}/stellar`, color: 'text-cyan-400', description: 'Mission analytics' },
    { icon: Sparkles, label: 'Space Experiments', route: `/galaxy/${courseId}/experiments`, color: 'text-yellow-400', description: 'Create training modules' },
  ];

  return (
    <Card className="bg-black/60 border-indigo-500/30 backdrop-blur-sm">
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-4">
          <Rocket className="w-5 h-5 text-indigo-400" />
          <h3 className="text-white font-semibold">Command Center</h3>
        </div>
        
        <div className="space-y-2">
          {navItems.map((item, index) => (
            <motion.button
              key={item.route}
              onClick={() => onNavigate(item.route)}
              className="w-full flex flex-col gap-1 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 transition-colors group text-left"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="flex items-center gap-3">
                <item.icon className={`w-5 h-5 ${item.color} group-hover:scale-110 transition-transform`} />
                <span className="text-gray-300 group-hover:text-white transition-colors font-medium">{item.label}</span>
              </div>
              <span className="text-xs text-gray-500 ml-8">{item.description}</span>
            </motion.button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default function GalaxyCoursePreview() {
  const [, params] = useRoute('/galaxy/:courseId');
  const [, setLocation] = useLocation();
  const courseId = params?.courseId ? parseInt(params.courseId) : null;
  
  console.log('Galaxy page loaded with courseId:', courseId, 'params:', params);

  const { data: course, isLoading: courseLoading } = useQuery<Course>({
    queryKey: [`/api/courses/${courseId}`],
    enabled: !!courseId,
  });

  const { data: lessons = [], isLoading: lessonsLoading } = useQuery<Lesson[]>({
    queryKey: [`/api/courses/${courseId}/lessons`],
    enabled: !!courseId,
  });

  // Debug logging
  console.log('Galaxy Course Preview - Course:', course);
  console.log('Galaxy Course Preview - Course lessonTheme:', course?.lessonTheme);
  console.log('Galaxy Course Preview - Lessons:', lessons);
  console.log('Galaxy Course Preview - Course ID:', courseId);

  const handleLessonClick = (lessonId: number) => {
    setLocation(`/galaxy-lesson/${lessonId}`);
  };

  const handleNavigation = (route: string) => {
    setLocation(route);
  };

  const completedMissions = 0; // Real user progress data
  const totalMissions = lessons.length;

  if (courseLoading || lessonsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-950 via-purple-900 to-black flex items-center justify-center">
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="relative mb-4">
            <motion.div
              className="w-16 h-16 border-4 border-purple-400 border-t-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
            <Sparkles className="w-6 h-6 text-purple-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <motion.div
            className="text-white text-xl font-semibold"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            Initializing Space Mission...
          </motion.div>
          <p className="text-purple-300 mt-2">Connecting to command center</p>
        </motion.div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-950 via-purple-900 to-black flex items-center justify-center">
        <div className="text-white text-center">
          <Rocket className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">Mission Not Found</h2>
          <p className="text-gray-300 mb-6">This cosmic learning mission doesn't exist in our galaxy.</p>
          <Button onClick={() => setLocation('/explore')} variant="outline" className="border-white/20 text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Return to Space Station
          </Button>
        </div>
      </div>
    );
  }

  if (course.lessonTheme !== 'galaxy') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-950 via-purple-900 to-black flex items-center justify-center">
        <div className="text-white text-center">
          <Telescope className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">Access Restricted</h2>
          <p className="text-gray-300 mb-6">This course requires space mission clearance for galaxy view.</p>
          <Button onClick={() => setLocation(`/courses/${courseId}`)} variant="outline" className="border-white/20 text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            View Standard Course
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-950 via-purple-900 to-black">
      {/* Space Mission Header */}
      <motion.div
        className="relative overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-cyan-500/10" />
        
        <div className="relative z-10 container mx-auto px-6 py-8">
          <div className="flex items-center justify-between mb-6">
            <Button
              onClick={() => setLocation('/explore')}
              variant="outline"
              className="bg-black/50 border-purple-400/30 text-purple-400 hover:bg-purple-400/10"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Exit Galaxy
            </Button>
            
            <Badge variant="outline" className="border-blue-400/50 text-blue-400 px-4 py-2">
              🚀 Space Mission Control
            </Badge>
          </div>
          
          <div className="text-center mb-8">
            <motion.div
              className="relative inline-block"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-4xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400 mb-2">
                {course.title}
              </h1>
              <div className="absolute -top-2 -left-2 w-full h-full">
                <motion.div
                  className="w-full h-1 bg-gradient-to-r from-purple-400/30 to-cyan-400/30 rounded-full"
                  animate={{ 
                    boxShadow: [
                      '0 0 10px rgba(147, 51, 234, 0.5)',
                      '0 0 20px rgba(147, 51, 234, 0.8)',
                      '0 0 10px rgba(147, 51, 234, 0.5)'
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </div>
            </motion.div>
            <p className="text-purple-300 text-lg italic">Navigate through the cosmic learning journey!</p>
          </div>
        </div>
      </motion.div>

      {/* 3-Column Space Station Layout */}
      <div className="container mx-auto px-6 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[600px]">
          
          {/* Left: Command Center */}
          <motion.div
            className="lg:col-span-3 space-y-4"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <SpaceCommandCenter onNavigate={handleNavigation} courseId={courseId || 0} />
          </motion.div>

          {/* Center: Galaxy Map */}
          <motion.div
            className="lg:col-span-6"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            {course && (
              <GalaxyMap
                course={course}
                lessons={lessons}
                onLessonClick={handleLessonClick}
              />
            )}
          </motion.div>

          {/* Right: Mission Progress & Stats */}
          <motion.div
            className="lg:col-span-3 space-y-4"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7 }}
          >
            <SpaceProgressTracker 
              currentMissions={completedMissions} 
              totalMissions={totalMissions} 
              course={course} 
            />
            <SpaceStatsPanel course={course} lessons={lessons} />
          </motion.div>
          
        </div>
      </div>
    </div>
  );
}