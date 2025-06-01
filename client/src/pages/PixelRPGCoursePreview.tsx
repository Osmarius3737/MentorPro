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
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* Hero Panel */}
            <motion.div
              className="lg:col-span-1"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
            >
              {courseHero && (
                <Card className="bg-black/60 border-yellow-500/30 backdrop-blur-sm mb-4">
                  <CardHeader>
                    <CardTitle className="text-yellow-400 pixel-font">Your Hero</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center">
                      <div className="text-4xl mb-2">{courseHero.avatar.sprite}</div>
                      <h3 className="text-white font-bold pixel-font">{courseHero.name}</h3>
                      <p className="text-gray-300 text-sm pixel-font">{courseHero.class.name}</p>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-300 pixel-font">Level</span>
                        <Badge className="bg-yellow-600 text-white pixel-font">
                          {heroLevel}
                        </Badge>
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-300 pixel-font">XP</span>
                          <span className="text-blue-400 pixel-font">{xpProgress}/100</span>
                        </div>
                        <Progress value={xpProgress} className="h-2 bg-gray-800" />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="text-center p-2 bg-gray-800/50 rounded">
                          <div className="text-green-400 pixel-font">Quests</div>
                          <div className="text-white pixel-font">{completedQuests}/{totalQuests}</div>
                        </div>
                        <div className="text-center p-2 bg-gray-800/50 rounded">
                          <div className="text-blue-400 pixel-font">Score</div>
                          <div className="text-white pixel-font">{heroXP}</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </motion.div>

            {/* Adventure Map */}
            <motion.div
              className="lg:col-span-3"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="bg-black/60 border-purple-500/30 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-purple-400 pixel-font flex items-center gap-2">
                    <Star className="w-5 h-5" />
                    Adventure Map
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="relative h-96 bg-gradient-to-b from-blue-900/20 via-green-900/20 to-brown-900/20 rounded-lg overflow-hidden border-2 border-gray-700">
                    {/* Quest Path */}
                    <svg className="absolute inset-0 w-full h-full">
                      {questNodes.slice(0, -1).map((node, index) => {
                        const nextNode = questNodes[index + 1];
                        if (!nextNode) return null;
                        
                        return (
                          <motion.line
                            key={`path-${node.id}`}
                            x1={node.position.x}
                            y1={node.position.y}
                            x2={nextNode.position.x}
                            y2={nextNode.position.y}
                            stroke={node.completed ? "#10b981" : "#6b7280"}
                            strokeWidth="3"
                            strokeDasharray={node.completed ? "0" : "5,5"}
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                          />
                        );
                      })}
                    </svg>

                    {/* Quest Nodes */}
                    {questNodes.map((node, index) => (
                      <motion.div
                        key={node.id}
                        className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer`}
                        style={{ left: node.position.x, top: node.position.y }}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ scale: 1.1 }}
                        onClick={() => handleLessonClick(node.id)}
                      >
                        <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${getBiomeColor(node.biome)} border-2 ${
                          node.completed 
                            ? 'border-green-400 shadow-lg shadow-green-400/50' 
                            : completedQuests === index
                            ? 'border-yellow-400 shadow-lg shadow-yellow-400/50 animate-pulse'
                            : 'border-gray-500'
                        } flex items-center justify-center`}>
                          <div className="text-lg">
                            {node.completed ? '✓' : getBiomeIcon(node.biome)}
                          </div>
                        </div>
                        
                        <div className="absolute top-14 left-1/2 transform -translate-x-1/2 text-center">
                          <div className="text-white text-xs pixel-font bg-black/80 px-2 py-1 rounded whitespace-nowrap">
                            {node.title}
                          </div>
                          {node.difficulty === 'boss' && (
                            <Badge className="bg-red-600 text-white text-xs pixel-font mt-1">
                              BOSS
                            </Badge>
                          )}
                        </div>
                      </motion.div>
                    ))}

                    {/* Hero Position */}
                    {courseHero && completedQuests < questNodes.length && (
                      <motion.div
                        className="absolute transform -translate-x-1/2 -translate-y-1/2"
                        style={{ 
                          left: questNodes[completedQuests]?.position.x || 50, 
                          top: questNodes[completedQuests]?.position.y || 50 
                        }}
                        animate={{ 
                          y: [0, -5, 0],
                        }}
                        transition={{ 
                          duration: 2, 
                          repeat: Infinity 
                        }}
                      >
                        <div className="text-2xl">{courseHero.avatar.sprite}</div>
                      </motion.div>
                    )}
                  </div>

                  <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div>
                      <div className="text-lg font-bold text-green-400 pixel-font">{completedQuests}</div>
                      <div className="text-xs text-gray-400 pixel-font">Completed</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-yellow-400 pixel-font">{totalQuests - completedQuests}</div>
                      <div className="text-xs text-gray-400 pixel-font">Remaining</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-purple-400 pixel-font">{heroLevel}</div>
                      <div className="text-xs text-gray-400 pixel-font">Hero Level</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-blue-400 pixel-font">{heroXP}</div>
                      <div className="text-xs text-gray-400 pixel-font">Total XP</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
}