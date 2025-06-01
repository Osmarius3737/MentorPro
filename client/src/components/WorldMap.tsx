import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Users, Crown, Star, Lock, Unlock } from 'lucide-react';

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
  biome?: string;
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

interface Biome {
  id: string;
  name: string;
  description: string;
  theme: string;
  icon: string;
  color: string;
  unlocked: boolean;
  progress: number;
  maxProgress: number;
  lessons: Lesson[];
  lore?: string;
  npcs?: string[];
  treasures?: string[];
}

interface WorldMapProps {
  course: Course;
  lessons: Lesson[];
  hero: CourseHero;
  onLessonClick: (lessonId: number) => void;
  onBiomeExplore: (biomeId: string) => void;
}

const biomeTemplates = {
  'forest': {
    name: 'Forest of Foundations',
    description: 'Where every learning journey begins',
    theme: 'Introduction and basic concepts',
    icon: '🌲',
    color: 'from-green-600 to-emerald-800',
    lore: 'Ancient trees whisper the fundamental truths that support all knowledge.',
    npcs: ['Wise Oak Guardian', 'Forest Guide']
  },
  'caverns': {
    name: 'Caverns of Challenge',
    description: 'Deep knowledge lies within',
    theme: 'Intermediate concepts and problem-solving',
    icon: '🕳️',
    color: 'from-gray-600 to-slate-800',
    lore: 'In the depths below, complex mysteries await those brave enough to venture forth.',
    npcs: ['Crystal Keeper', 'Echo Oracle']
  },
  'mountains': {
    name: 'Peaks of Mastery',
    description: 'Climb to new heights of understanding',
    theme: 'Advanced topics and expertise',
    icon: '⛰️',
    color: 'from-blue-600 to-indigo-800',
    lore: 'Only the most dedicated learners reach these snow-capped summits of wisdom.',
    npcs: ['Mountain Sage', 'Wind Spirit']
  },
  'castle': {
    name: 'Citadel of Completion',
    description: 'The final fortress of knowledge',
    theme: 'Final assessments and mastery',
    icon: '🏰',
    color: 'from-purple-600 to-violet-800',
    lore: 'Here stands the ultimate test, where true masters prove their worth.',
    npcs: ['Royal Examiner', 'Master Scholar']
  },
  'skylands': {
    name: 'Sky Islands of Theory',
    description: 'Abstract concepts float above',
    theme: 'Theoretical and conceptual understanding',
    icon: '☁️',
    color: 'from-cyan-400 to-blue-600',
    lore: 'Ideas take flight in these ethereal realms above the clouds.',
    npcs: ['Cloud Walker', 'Theory Weaver']
  },
  'swamp': {
    name: 'Swamp of Common Mistakes',
    description: 'Navigate through common pitfalls',
    theme: 'Error correction and misconceptions',
    icon: '🐸',
    color: 'from-yellow-700 to-green-700',
    lore: 'Beware the treacherous paths where many have stumbled before.',
    npcs: ['Swamp Sage', 'Error Guide']
  }
};

export default function WorldMap({ course, lessons, hero, onLessonClick, onBiomeExplore }: WorldMapProps) {
  const [selectedBiome, setSelectedBiome] = useState<string | null>(null);
  const [biomes, setBiomes] = useState<Biome[]>([]);

  useEffect(() => {
    // Group lessons by their biome field
    const generateBiomes = () => {
      // Group lessons by biome
      const lessonsByBiome = lessons.reduce((acc, lesson) => {
        const biomeKey = lesson.biome || 'forest'; // Default to forest if no biome specified
        if (!acc[biomeKey]) {
          acc[biomeKey] = [];
        }
        acc[biomeKey].push(lesson);
        return acc;
      }, {} as Record<string, Lesson[]>);

      // Create biome objects from grouped lessons
      const generatedBiomes: Biome[] = Object.entries(lessonsByBiome).map(([biomeKey, biomeLessons]) => {
        const template = biomeTemplates[biomeKey as keyof typeof biomeTemplates] || biomeTemplates.forest;
        const completedLessons = 0; // This would come from actual progress data
        const isUnlocked = biomeKey === 'forest' || completedLessons > 0; // Forest biome always unlocked
        
        return {
          id: biomeKey,
          name: template.name,
          description: template.description,
          theme: template.theme,
          icon: template.icon,
          color: template.color,
          unlocked: isUnlocked,
          progress: completedLessons,
          maxProgress: biomeLessons.length,
          lessons: biomeLessons.sort((a, b) => a.lessonOrder - b.lessonOrder),
          lore: template.lore,
          npcs: template.npcs
        };
      });

      // Sort biomes by a predefined order for consistent positioning
      const biomeOrder = ['forest', 'caverns', 'mountains', 'castle', 'skylands', 'swamp'];
      return generatedBiomes.sort((a, b) => {
        const indexA = biomeOrder.indexOf(a.id);
        const indexB = biomeOrder.indexOf(b.id);
        return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
      });
    };

    setBiomes(generateBiomes());
  }, [lessons]);

  const handleBiomeClick = (biome: Biome) => {
    if (!biome.unlocked) return;
    setSelectedBiome(biome.id);
    onBiomeExplore(biome.id);
  };

  const getBiomePosition = (index: number) => {
    // Arrange biomes in a path-like formation
    const positions = [
      { x: 10, y: 80 },  // Start bottom left
      { x: 30, y: 60 },  // Forest
      { x: 50, y: 40 },  // Caverns  
      { x: 70, y: 30 },  // Mountains
      { x: 85, y: 50 },  // Sky Islands
      { x: 90, y: 20 }   // Castle
    ];
    return positions[index] || { x: 50, y: 50 };
  };

  return (
    <Card className="bg-black/60 border-amber-500/30 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-amber-400 pixel-font flex items-center gap-2">
          🗺️ Adventure World Map
        </CardTitle>
        <div className="text-sm text-gray-300 pixel-font">
          {course.title} - Explore themed learning biomes
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative h-96 bg-gradient-to-b from-blue-900/30 via-green-900/20 to-brown-900/30 rounded-lg overflow-hidden border-2 border-amber-600/50">
          
          {/* World Background */}
          <div className="absolute inset-0">
            <div className="absolute top-0 left-0 w-1/4 h-1/3 bg-gradient-to-br from-green-600/20 to-emerald-700/20 rounded-full blur-3xl"></div>
            <div className="absolute top-1/4 right-1/4 w-1/3 h-1/4 bg-gradient-to-bl from-gray-500/20 to-slate-600/20 rounded-full blur-3xl"></div>
            <div className="absolute bottom-1/4 left-1/3 w-1/4 h-1/3 bg-gradient-to-tr from-blue-500/20 to-indigo-600/20 rounded-full blur-3xl"></div>
            <div className="absolute top-0 right-0 w-1/5 h-1/4 bg-gradient-to-bl from-purple-500/20 to-violet-600/20 rounded-full blur-3xl"></div>
          </div>

          {/* Biome Paths */}
          <svg className="absolute inset-0 w-full h-full">
            {biomes.slice(0, -1).map((biome, index) => {
              const currentPos = getBiomePosition(index);
              const nextPos = getBiomePosition(index + 1);
              const isPathUnlocked = biome.unlocked && biomes[index + 1]?.unlocked;
              
              return (
                <motion.path
                  key={`path-${biome.id}`}
                  d={`M ${currentPos.x}% ${currentPos.y}% Q ${(currentPos.x + nextPos.x) / 2}% ${Math.min(currentPos.y, nextPos.y) - 10}% ${nextPos.x}% ${nextPos.y}%`}
                  stroke={isPathUnlocked ? "#fbbf24" : "#6b7280"}
                  strokeWidth="4"
                  strokeDasharray={isPathUnlocked ? "0" : "8,4"}
                  fill="none"
                  strokeLinecap="round"
                  filter={isPathUnlocked ? "drop-shadow(0 0 4px #fbbf24)" : "none"}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: index * 0.2, duration: 0.8 }}
                />
              );
            })}
          </svg>

          {/* Hero Position */}
          <motion.div
            className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20"
            style={{ 
              left: `${getBiomePosition(0).x}%`, 
              top: `${getBiomePosition(0).y}%` 
            }}
            animate={{ 
              y: [0, -8, 0],
              rotate: [0, 5, -5, 0]
            }}
            transition={{ 
              duration: 3, 
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <div className="relative">
              <div className="text-3xl drop-shadow-lg">{hero.avatar.sprite}</div>
              <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-6 h-1 bg-black/40 rounded-full blur-sm"></div>
            </div>
          </motion.div>

          {/* Biomes */}
          {biomes.map((biome, index) => {
            const position = getBiomePosition(index);
            const progressPercent = biome.maxProgress > 0 ? (biome.progress / biome.maxProgress) * 100 : 0;
            
            return (
              <motion.div
                key={biome.id}
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group`}
                style={{ left: `${position.x}%`, top: `${position.y}%` }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: index * 0.2 }}
                whileHover={{ scale: biome.unlocked ? 1.1 : 1 }}
                onClick={() => handleBiomeClick(biome)}
              >
                <div className={`relative w-20 h-20 rounded-full bg-gradient-to-br ${biome.color} border-3 ${
                  biome.unlocked 
                    ? 'border-amber-400 shadow-lg shadow-amber-400/50' 
                    : 'border-gray-500 opacity-60'
                } flex items-center justify-center`}>
                  
                  {!biome.unlocked && (
                    <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center">
                      <Lock className="w-6 h-6 text-gray-400" />
                    </div>
                  )}
                  
                  <div className="text-2xl">{biome.icon}</div>
                  
                  {biome.unlocked && progressPercent > 0 && (
                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-16 h-2 bg-gray-800 rounded-full">
                      <div 
                        className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  )}
                  
                  {progressPercent === 100 && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center border-2 border-white">
                      <Star className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
                
                {/* Biome Info Tooltip */}
                <div className="absolute top-24 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-30 pointer-events-none">
                  <div className="bg-black/90 text-white rounded-lg p-3 border border-amber-500/50 min-w-48">
                    <h4 className="text-amber-400 font-bold pixel-font text-sm">{biome.name}</h4>
                    <p className="text-gray-300 text-xs mb-2">{biome.description}</p>
                    <div className="flex items-center gap-2 text-xs">
                      {biome.unlocked ? (
                        <>
                          <Unlock className="w-3 h-3 text-green-400" />
                          <span className="text-green-400 pixel-font">Unlocked</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3 h-3 text-gray-400" />
                          <span className="text-gray-400 pixel-font">Locked</span>
                        </>
                      )}
                      <span className="text-gray-400 pixel-font ml-2">
                        {biome.progress}/{biome.maxProgress} complete
                      </span>
                    </div>
                    {biome.lore && (
                      <div className="mt-2 text-xs text-gray-400 italic">
                        "{biome.lore}"
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* World Map Legend */}
        <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3">
          {biomes.slice(0, 6).map((biome) => (
            <div key={biome.id} className={`flex items-center gap-2 p-2 rounded-lg border ${
              biome.unlocked ? 'bg-amber-900/20 border-amber-500/30' : 'bg-gray-800/20 border-gray-600/30'
            }`}>
              <span className="text-lg">{biome.icon}</span>
              <div>
                <div className={`text-xs pixel-font ${biome.unlocked ? 'text-amber-300' : 'text-gray-400'}`}>
                  {biome.name}
                </div>
                <div className={`text-xs ${biome.unlocked ? 'text-gray-300' : 'text-gray-500'}`}>
                  {biome.progress}/{biome.maxProgress} lessons
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}