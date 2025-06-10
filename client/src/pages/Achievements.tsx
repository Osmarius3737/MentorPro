import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { 
  Trophy, Award, Crown, Star, Flame, Zap, BookOpen, Users, Clock, Target,
  Shield, Diamond, Sparkles, Rocket, Calendar, TrendingUp, Medal, Gift
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';

interface Achievement {
  id: number;
  name: string;
  description: string;
  icon: string;
  category: string;
  type: string;
  requirement: any;
  points: number;
  rarity: string;
  isActive: boolean;
  createdAt: string;
}

interface UserAchievement {
  id: number;
  userId: string;
  achievementId: number;
  unlockedAt: string;
  progress: any;
}

interface UserStats {
  id: number;
  userId: string;
  coursesCompleted: number;
  lessonsCompleted: number;
  currentStreak: number;
  longestStreak: number;
  totalStudyTime: number;
  achievementPoints: number;
  level: number;
  experience: number;
  lastActivityDate: string;
  createdAt: string;
  updatedAt: string;
}

const iconMap: Record<string, any> = {
  Trophy, Award, Crown, Star, Flame, Zap, BookOpen, Users, Clock, Target,
  Shield, Diamond, Sparkles, Rocket, Calendar, TrendingUp, Medal, Gift
};

const rarityColors = {
  common: 'bg-gray-100 text-gray-800 border-gray-200',
  rare: 'bg-blue-100 text-blue-800 border-blue-200',
  epic: 'bg-purple-100 text-purple-800 border-purple-200',
  legendary: 'bg-yellow-100 text-yellow-800 border-yellow-200'
};

const categoryColors = {
  learning: 'bg-green-50 border-green-200',
  social: 'bg-blue-50 border-blue-200',
  progress: 'bg-orange-50 border-orange-200',
  special: 'bg-purple-50 border-purple-200'
};

export default function Achievements() {
  const { user, isLoading: authLoading } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Initialize achievement system on component mount
  const initMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/achievements/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error('Failed to initialize');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/achievements'] });
    }
  });

  // Fetch all achievements
  const { data: achievements = [], isLoading: achievementsLoading } = useQuery({
    queryKey: ['/api/achievements'],
    enabled: !!user
  });

  // Fetch user achievements
  const { data: userAchievements = [], isLoading: userAchievementsLoading } = useQuery({
    queryKey: [`/api/users/${user?.id}/achievements`],
    enabled: !!user?.id
  });

  // Fetch user stats
  const { data: userStats, isLoading: userStatsLoading } = useQuery({
    queryKey: [`/api/users/${user?.id}/stats`],
    enabled: !!user?.id
  });

  // Initialize achievement system on first load
  useEffect(() => {
    if (user && achievements.length === 0 && !achievementsLoading) {
      initMutation.mutate();
    }
  }, [user, achievements.length, achievementsLoading]);

  const unlockedAchievementIds = userAchievements.map((ua: UserAchievement) => ua.achievementId);

  const getAchievementProgress = (achievement: Achievement) => {
    if (unlockedAchievementIds.includes(achievement.id)) {
      return 100;
    }

    if (!userStats) return 0;

    const requirement = achievement.requirement;
    let progress = 0;

    switch (achievement.type) {
      case 'lesson_completion':
        progress = (userStats.lessonsCompleted / requirement.count) * 100;
        break;
      case 'course_completion':
        progress = (userStats.coursesCompleted / requirement.count) * 100;
        break;
      case 'streak':
        progress = (userStats.currentStreak / requirement.count) * 100;
        break;
      case 'study_time':
        progress = (userStats.totalStudyTime / requirement.count) * 100;
        break;
      case 'course_creation':
        progress = 0; // Would need additional tracking
        break;
      default:
        progress = 0;
    }

    return Math.min(100, Math.max(0, progress));
  };

  const filteredAchievements = achievements.filter((achievement: Achievement) => {
    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'unlocked') return unlockedAchievementIds.includes(achievement.id);
    if (selectedCategory === 'locked') return !unlockedAchievementIds.includes(achievement.id);
    return achievement.category === selectedCategory;
  });

  const categories = [
    { id: 'all', name: 'All', count: achievements.length },
    { id: 'unlocked', name: 'Unlocked', count: userAchievements.length },
    { id: 'locked', name: 'Locked', count: achievements.length - userAchievements.length },
    { id: 'learning', name: 'Learning', count: achievements.filter((a: Achievement) => a.category === 'learning').length },
    { id: 'social', name: 'Social', count: achievements.filter((a: Achievement) => a.category === 'social').length },
    { id: 'progress', name: 'Progress', count: achievements.filter((a: Achievement) => a.category === 'progress').length },
    { id: 'special', name: 'Special', count: achievements.filter((a: Achievement) => a.category === 'special').length }
  ];

  const calculateLevel = (points: number) => {
    return Math.floor(Math.sqrt(points / 100)) + 1;
  };

  const getExperienceForNextLevel = (level: number) => {
    return Math.pow(level, 2) * 100;
  };

  if (authLoading || achievementsLoading || userAchievementsLoading || userStatsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading achievements...</p>
        </div>
      </div>
    );
  }

  const currentLevel = userStats ? calculateLevel(userStats.achievementPoints) : 1;
  const nextLevelExp = getExperienceForNextLevel(currentLevel);
  const levelProgress = userStats ? ((userStats.achievementPoints % nextLevelExp) / nextLevelExp) * 100 : 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with Stats */}
        <div className="mb-8">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Achievements</h1>
            <p className="text-gray-600 mt-2">Track your learning progress and unlock rewards</p>
          </div>

          {/* User Level and Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-500" />
                  Level {currentLevel}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress to Level {currentLevel + 1}</span>
                    <span>{Math.round(levelProgress)}%</span>
                  </div>
                  <Progress value={levelProgress} className="h-2" />
                  <p className="text-xs text-gray-600">
                    {userStats?.achievementPoints || 0} / {nextLevelExp} XP
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-blue-500" />
                  Achievement Points
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {userStats?.achievementPoints || 0}
                </div>
                <p className="text-sm text-gray-600">
                  {userAchievements.length} of {achievements.length} unlocked
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Flame className="h-5 w-5 text-orange-500" />
                  Current Streak
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">
                  {userStats?.currentStreak || 0} days
                </div>
                <p className="text-sm text-gray-600">
                  Best: {userStats?.longestStreak || 0} days
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Achievement Categories */}
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
          <TabsList className="grid w-full grid-cols-4 lg:grid-cols-7 mb-6">
            {categories.map((category) => (
              <TabsTrigger key={category.id} value={category.id} className="text-xs">
                {category.name}
                <Badge variant="secondary" className="ml-1 text-xs">
                  {category.count}
                </Badge>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={selectedCategory} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAchievements.map((achievement: Achievement) => {
                const IconComponent = iconMap[achievement.icon] || Trophy;
                const isUnlocked = unlockedAchievementIds.includes(achievement.id);
                const progress = getAchievementProgress(achievement);
                const userAchievement = userAchievements.find((ua: UserAchievement) => ua.achievementId === achievement.id);

                return (
                  <Card 
                    key={achievement.id} 
                    className={`${categoryColors[achievement.category as keyof typeof categoryColors]} transition-all duration-200 hover:shadow-md ${
                      isUnlocked ? 'ring-2 ring-green-200' : ''
                    }`}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${isUnlocked ? 'bg-green-100' : 'bg-gray-100'}`}>
                            <IconComponent 
                              className={`h-6 w-6 ${isUnlocked ? 'text-green-600' : 'text-gray-400'}`}
                            />
                          </div>
                          <div>
                            <CardTitle className={`text-lg ${isUnlocked ? 'text-gray-900' : 'text-gray-500'}`}>
                              {achievement.name}
                            </CardTitle>
                            <div className="flex gap-2 mt-1">
                              <Badge 
                                variant="outline" 
                                className={`text-xs ${rarityColors[achievement.rarity as keyof typeof rarityColors]}`}
                              >
                                {achievement.rarity}
                              </Badge>
                              <Badge variant="secondary" className="text-xs">
                                {achievement.points} XP
                              </Badge>
                            </div>
                          </div>
                        </div>
                        {isUnlocked && (
                          <div className="text-green-600">
                            <Medal className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="mb-3">
                        {achievement.description}
                      </CardDescription>
                      
                      {!isUnlocked && (
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Progress</span>
                            <span>{Math.round(progress)}%</span>
                          </div>
                          <Progress value={progress} className="h-2" />
                        </div>
                      )}
                      
                      {isUnlocked && userAchievement && (
                        <div className="text-sm text-green-600 font-medium">
                          Unlocked {new Date(userAchievement.unlockedAt).toLocaleDateString()}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {filteredAchievements.length === 0 && (
              <div className="text-center py-12">
                <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No achievements found</h3>
                <p className="text-gray-600">
                  {selectedCategory === 'unlocked' 
                    ? "You haven't unlocked any achievements yet. Keep learning to earn your first achievement!"
                    : `No achievements in the ${selectedCategory} category.`
                  }
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}