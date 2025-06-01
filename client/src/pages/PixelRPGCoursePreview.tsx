import React, { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Sword, Star, Trophy, Zap } from 'lucide-react';
import CourseHeroCreator from '@/components/CourseHeroCreator';
import LevelUpModal from '@/components/LevelUpModal';
import SideQuestPanel from '@/components/SideQuestPanel';
import WorldMap from '@/components/WorldMap';
import GuildSystem from '@/components/GuildSystem';
import DynamicEvents from '@/components/DynamicEvents';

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

interface CourseHero {
  name: string;
  class: {
    id: string;
    name: string;
    description: string;
    icon: React.ReactNode;
    color: string;
  };
  avatar: {
    id: string;
    name: string;
    sprite: string;
  };
  level: number;
  xp: number;
  attributePoints: number;
  attributes: {
    INT: number;
    DEX: number;
    CHA: number;
    WIS: number;
    LCK: number;
  };
  completedQuests: string[];
  unlockedPerks: string[];
}

interface QuestNode {
  id: number;
  title: string;
  position: { x: number; y: number };
  completed: boolean;
  biome: 'forest' | 'mountain' | 'desert' | 'castle' | 'dungeon';
  difficulty: 'easy' | 'medium' | 'hard' | 'boss';
}

export default function PixelRPGCoursePreview() {
  const [, params] = useRoute('/pixel/:courseId');
  const [, setLocation] = useLocation();
  const [showHeroCreator, setShowHeroCreator] = useState(false);
  const [courseHero, setCourseHero] = useState<CourseHero | null>(null);
  const [showLevelUpModal, setShowLevelUpModal] = useState(false);
  const [pendingLevel, setPendingLevel] = useState(0);
  const [currentGuild, setCurrentGuild] = useState(null);
  const [selectedBiome, setSelectedBiome] = useState<string | null>(null);
  
  const courseId = params?.courseId ? parseInt(params.courseId) : null;

  const { data: course, isLoading: courseLoading } = useQuery<Course>({
    queryKey: [`/api/courses/${courseId}`],
    enabled: !!courseId,
  });

  const { data: lessons = [], isLoading: lessonsLoading } = useQuery<Lesson[]>({
    queryKey: [`/api/courses/${courseId}/lessons`],
    enabled: !!courseId,
  });

  useEffect(() => {
    // Check if hero exists for this course
    const savedHero = localStorage.getItem(`courseHero_${courseId}`);
    if (savedHero) {
      setCourseHero(JSON.parse(savedHero));
    } else {
      setShowHeroCreator(true);
    }
  }, [courseId]);

  const handleHeroCreated = (hero: CourseHero) => {
    setCourseHero(hero);
    localStorage.setItem(`courseHero_${courseId}`, JSON.stringify(hero));
    setShowHeroCreator(false);
  };

  const handleLevelUpComplete = (updatedHero: CourseHero) => {
    setCourseHero(updatedHero);
    localStorage.setItem(`courseHero_${courseId}`, JSON.stringify(updatedHero));
    setShowLevelUpModal(false);
    setPendingLevel(0);
  };

  const handleQuestComplete = (questId: string, rewards: any) => {
    if (!courseHero) return;
    
    const updatedHero = {
      ...courseHero,
      xp: courseHero.xp + rewards.xp,
      completedQuests: [...courseHero.completedQuests, questId]
    };
    
    // Check for level up
    const newLevel = Math.floor(updatedHero.xp / 100) + 1;
    if (newLevel > updatedHero.level) {
      updatedHero.attributePoints += 1;
      setPendingLevel(newLevel);
      setShowLevelUpModal(true);
    }
    
    setCourseHero(updatedHero);
    localStorage.setItem(`courseHero_${courseId}`, JSON.stringify(updatedHero));
  };

  const handleBiomeExplore = (biomeId: string) => {
    setSelectedBiome(biomeId);
  };

  const handleJoinGuild = (guildId: string) => {
    // This would integrate with a real guild system
    console.log('Joining guild:', guildId);
  };

  const handleCreateGuild = (guildData: any) => {
    // This would integrate with a real guild creation system
    console.log('Creating guild:', guildData);
  };

  const handleLeaveGuild = () => {
    setCurrentGuild(null);
  };

  const handleEventParticipate = (eventId: string) => {
    // This would integrate with the dynamic events system
    console.log('Participating in event:', eventId);
  };

  const handleLessonClick = (lessonId: number) => {
    setLocation(`/pixel-lesson/${lessonId}`);
  };

  const completedQuests = 0;
  const totalQuests = lessons.length;
  const heroXP = courseHero?.xp || 0;
  const heroLevel = courseHero?.level || 1;
  const xpToNextLevel = heroLevel * 100;
  const xpProgress = (heroXP % 100);

  // Generate quest nodes based on lessons
  const questNodes: QuestNode[] = lessons.map((lesson, index) => {
    const biomes: QuestNode['biome'][] = ['forest', 'mountain', 'desert', 'castle', 'dungeon'];
    const difficulties: QuestNode['difficulty'][] = ['easy', 'medium', 'hard'];
    
    return {
      id: lesson.id,
      title: lesson.title,
      position: {
        x: 50 + (index % 3) * 150 + Math.random() * 50,
        y: 50 + Math.floor(index / 3) * 120 + Math.random() * 30
      },
      completed: completedQuests > index,
      biome: biomes[index % biomes.length],
      difficulty: index === lessons.length - 1 ? 'boss' : difficulties[index % difficulties.length]
    };
  });

  const getBiomeColor = (biome: QuestNode['biome']) => {
    switch (biome) {
      case 'forest': return 'from-green-600 to-green-800';
      case 'mountain': return 'from-gray-600 to-gray-800';
      case 'desert': return 'from-yellow-600 to-orange-800';
      case 'castle': return 'from-purple-600 to-blue-800';
      case 'dungeon': return 'from-red-600 to-black';
      default: return 'from-gray-600 to-gray-800';
    }
  };

  const getBiomeIcon = (biome: QuestNode['biome']) => {
    switch (biome) {
      case 'forest': return '🌲';
      case 'mountain': return '⛰️';
      case 'desert': return '🏜️';
      case 'castle': return '🏰';
      case 'dungeon': return '🕳️';
      default: return '🗺️';
    }
  };

  if (courseLoading || lessonsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="relative mb-4">
            <motion.div
              className="w-16 h-16 border-4 border-yellow-400 border-t-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
            <Sword className="w-6 h-6 text-yellow-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <motion.div
            className="text-white text-xl font-semibold pixel-font"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            Loading Adventure...
          </motion.div>
          <p className="text-yellow-300 mt-2 pixel-font">Preparing your quest</p>
        </motion.div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <div className="text-white text-center">
          <Sword className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4 pixel-font">Quest Not Found</h2>
          <p className="text-gray-300 mb-6">This adventure doesn't exist in our realm.</p>
          <Button onClick={() => setLocation('/explore')} variant="outline" className="border-white/20 text-white pixel-font">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Return to Town
          </Button>
        </div>
      </div>
    );
  }

  if (course.lessonTheme !== 'pixelrpg') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <div className="text-white text-center">
          <Trophy className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4 pixel-font">Access Denied</h2>
          <p className="text-gray-300 mb-6">This course requires RPG adventure mode.</p>
          <Button onClick={() => setLocation(`/courses/${courseId}`)} variant="outline" className="border-white/20 text-white pixel-font">
            <ArrowLeft className="w-4 h-4 mr-2" />
            View Standard Course
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      {showHeroCreator && (
        <CourseHeroCreator
          onHeroCreated={handleHeroCreated}
          onCancel={() => setLocation('/explore')}
        />
      )}
      
      {showLevelUpModal && courseHero && (
        <LevelUpModal
          hero={courseHero}
          newLevel={pendingLevel}
          onLevelUpComplete={handleLevelUpComplete}
        />
      )}
      
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black">
        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-yellow-900/20 via-orange-900/20 to-red-900/20">
          <div className="container mx-auto px-6 py-6">
            <div className="flex items-center justify-between mb-4">
              <Button
                onClick={() => setLocation('/explore')}
                variant="outline"
                className="bg-black/50 border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 pixel-font"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Leave Adventure
              </Button>
              
              <Badge variant="outline" className="border-red-400/50 text-red-400 px-4 py-2 pixel-font">
                ⚔️ RPG Quest Mode
              </Badge>
            </div>

            <motion.div
              className="text-center"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 mb-2 pixel-font">
                {course.title}
              </h1>
              <p className="text-gray-300 text-lg pixel-font">Epic Learning Adventure</p>
            </motion.div>
          </div>
        </div>

        <div className="container mx-auto px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            
            {/* Hero Panel */}
            <motion.div
              className="lg:col-span-1"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
            >
              {courseHero && (
                <div className="relative mb-4">
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-600/20 to-orange-600/20 rounded-lg blur-xl"></div>
                  <Card className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-black border-2 border-yellow-500/50 backdrop-blur-sm overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500"></div>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-yellow-400 pixel-font text-center flex items-center justify-center gap-2">
                        ⚔️ Hero Status
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-center relative">
                        <div className="relative inline-block">
                          <div className="absolute inset-0 bg-yellow-400/20 rounded-full blur-lg animate-pulse"></div>
                          <div className="relative bg-gradient-to-br from-yellow-600 to-orange-700 rounded-full p-3 border-2 border-yellow-400/70">
                            <div className="text-3xl">{courseHero.avatar.sprite}</div>
                          </div>
                        </div>
                        <h3 className="text-white font-bold pixel-font mt-3 text-lg">{courseHero.name}</h3>
                        <p className="text-yellow-300 text-sm pixel-font">{courseHero.class.name}</p>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-2 bg-gray-800/70 rounded border border-yellow-600/30">
                          <span className="text-gray-300 pixel-font flex items-center gap-1">
                            👑 Level
                          </span>
                          <Badge className="bg-gradient-to-r from-yellow-600 to-orange-600 text-white pixel-font border border-yellow-400/50">
                            {heroLevel}
                          </Badge>
                        </div>
                        
                        <div className="p-2 bg-gray-800/70 rounded border border-blue-600/30">
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-300 pixel-font flex items-center gap-1">
                              ⚡ Experience
                            </span>
                            <span className="text-blue-400 pixel-font">{xpProgress}/100</span>
                          </div>
                          <div className="relative">
                            <Progress value={xpProgress} className="h-3 bg-gray-900 border border-gray-700" />
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-full blur-sm"></div>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          <div className="p-3 bg-gray-800/70 rounded border border-gray-600/40">
                            <div className="text-orange-400 pixel-font text-xs mb-2 text-center">⚡ Attributes</div>
                            <div className="grid grid-cols-5 gap-1">
                              {courseHero.attributes && Object.entries(courseHero.attributes).map(([attr, value]) => (
                                <div key={attr} className="text-center">
                                  <div className="text-xs text-gray-400 pixel-font">{attr}</div>
                                  <div className="text-white font-bold pixel-font">{value}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2">
                            <div className="text-center p-3 bg-gradient-to-br from-green-900/50 to-emerald-900/50 rounded border border-green-600/40">
                              <div className="text-green-400 pixel-font text-xs">🏆 Quests</div>
                              <div className="text-white pixel-font text-lg font-bold">{completedQuests}/{totalQuests}</div>
                            </div>
                            <div className="text-center p-3 bg-gradient-to-br from-purple-900/50 to-indigo-900/50 rounded border border-purple-600/40">
                              <div className="text-purple-400 pixel-font text-xs">💎 Score</div>
                              <div className="text-white pixel-font text-lg font-bold">{heroXP}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
              
              {/* Side Quest Panel */}
              {courseHero && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <SideQuestPanel hero={courseHero} onQuestComplete={handleQuestComplete} />
                </motion.div>
              )}
            </motion.div>

            {/* World Map System */}
            <motion.div
              className="lg:col-span-2"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {courseHero && course && (
                <WorldMap
                  course={course}
                  lessons={lessons}
                  hero={courseHero}
                  onLessonClick={handleLessonClick}
                  onBiomeExplore={handleBiomeExplore}
                />
              )}
            </motion.div>

            {/* Guild & Events Panel */}
            <motion.div
              className="lg:col-span-2 space-y-6"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              {courseHero && (
                <>
                  <GuildSystem
                    currentGuild={currentGuild}
                    onJoinGuild={handleJoinGuild}
                    onCreateGuild={handleCreateGuild}
                    onLeaveGuild={handleLeaveGuild}
                  />
                  
                  <DynamicEvents
                    onEventParticipate={handleEventParticipate}
                    playerLevel={courseHero.level}
                    playerAttributes={courseHero.attributes}
                  />
                </>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
}