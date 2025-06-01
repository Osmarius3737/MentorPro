import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Clock, Star, Trophy, Zap, Users, Brain } from 'lucide-react';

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

interface SideQuest {
  id: string;
  title: string;
  description: string;
  type: 'speed' | 'wisdom' | 'charisma' | 'luck' | 'intelligence';
  requiredAttribute: keyof CourseHero['attributes'];
  requiredValue: number;
  rewards: {
    xp: number;
    gold?: number;
    unlocks?: string[];
  };
  progress: number;
  maxProgress: number;
  completed: boolean;
  icon: string;
}

interface SideQuestPanelProps {
  hero: CourseHero;
  onQuestComplete: (questId: string, rewards: any) => void;
}

const availableSideQuests: SideQuest[] = [
  {
    id: 'speed_trial_1',
    title: 'Lightning Learner',
    description: 'Complete a lesson in under 5 minutes',
    type: 'speed',
    requiredAttribute: 'DEX',
    requiredValue: 3,
    rewards: { xp: 150, gold: 50 },
    progress: 0,
    maxProgress: 1,
    completed: false,
    icon: '⚡'
  },
  {
    id: 'wisdom_tower_1',
    title: 'Memory Master',
    description: 'Achieve 100% accuracy on flashcard review',
    type: 'wisdom',
    requiredAttribute: 'WIS',
    requiredValue: 4,
    rewards: { xp: 200, unlocks: ['memory_boost_skin'] },
    progress: 0,
    maxProgress: 1,
    completed: false,
    icon: '🧠'
  },
  {
    id: 'charisma_trial_1',
    title: 'Community Helper',
    description: 'Help 3 fellow learners in discussions',
    type: 'charisma',
    requiredAttribute: 'CHA',
    requiredValue: 3,
    rewards: { xp: 100, gold: 30 },
    progress: 0,
    maxProgress: 3,
    completed: false,
    icon: '💬'
  },
  {
    id: 'intelligence_puzzle_1',
    title: 'Logic Puzzle Master',
    description: 'Solve advanced logic challenges',
    type: 'intelligence',
    requiredAttribute: 'INT',
    requiredValue: 5,
    rewards: { xp: 250, unlocks: ['genius_badge'] },
    progress: 0,
    maxProgress: 5,
    completed: false,
    icon: '🧩'
  },
  {
    id: 'lucky_draw_1',
    title: 'Fortune\'s Favor',
    description: 'Discover hidden treasure in lessons',
    type: 'luck',
    requiredAttribute: 'LCK',
    requiredValue: 4,
    rewards: { xp: 100, gold: 100, unlocks: ['lucky_charm'] },
    progress: 0,
    maxProgress: 1,
    completed: false,
    icon: '🍀'
  }
];

export default function SideQuestPanel({ hero, onQuestComplete }: SideQuestPanelProps) {
  const [activeQuests, setActiveQuests] = useState<SideQuest[]>([]);

  const getAvailableQuests = () => {
    return availableSideQuests.filter(quest => {
      const hasRequiredAttribute = hero.attributes[quest.requiredAttribute] >= quest.requiredValue;
      const notCompleted = !hero.completedQuests.includes(quest.id);
      return hasRequiredAttribute && notCompleted;
    });
  };

  const getLockedQuests = () => {
    return availableSideQuests.filter(quest => {
      const lacksRequiredAttribute = hero.attributes[quest.requiredAttribute] < quest.requiredValue;
      const notCompleted = !hero.completedQuests.includes(quest.id);
      return lacksRequiredAttribute && notCompleted;
    });
  };

  const getCompletedQuests = () => {
    return availableSideQuests.filter(quest => 
      hero.completedQuests.includes(quest.id)
    );
  };

  const handleStartQuest = (quest: SideQuest) => {
    setActiveQuests(prev => [...prev, quest]);
  };

  const handleCompleteQuest = (questId: string) => {
    const quest = availableSideQuests.find(q => q.id === questId);
    if (quest) {
      onQuestComplete(questId, quest.rewards);
      setActiveQuests(prev => prev.filter(q => q.id !== questId));
    }
  };

  const getAttributeIcon = (attr: keyof CourseHero['attributes']) => {
    switch (attr) {
      case 'INT': return '🧠';
      case 'DEX': return '⚡';
      case 'CHA': return '💬';
      case 'WIS': return '📚';
      case 'LCK': return '🍀';
      default: return '⭐';
    }
  };

  const getQuestTypeColor = (type: SideQuest['type']) => {
    switch (type) {
      case 'speed': return 'from-yellow-600 to-orange-600';
      case 'wisdom': return 'from-blue-600 to-purple-600';
      case 'charisma': return 'from-pink-600 to-red-600';
      case 'intelligence': return 'from-green-600 to-emerald-600';
      case 'luck': return 'from-purple-600 to-indigo-600';
      default: return 'from-gray-600 to-gray-700';
    }
  };

  const availableQuests = getAvailableQuests();
  const lockedQuests = getLockedQuests();
  const completedQuests = getCompletedQuests();

  return (
    <Card className="bg-black/60 border-indigo-500/30 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-indigo-400 pixel-font flex items-center gap-2">
          <Star className="w-5 h-5" />
          Side Quests
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 max-h-96 overflow-y-auto">
        
        {/* Active Quests */}
        {activeQuests.length > 0 && (
          <div>
            <h4 className="text-yellow-400 pixel-font text-sm mb-2">🔥 Active Quests</h4>
            {activeQuests.map((quest) => (
              <motion.div
                key={quest.id}
                className="p-3 bg-yellow-900/30 border border-yellow-500/40 rounded-lg mb-2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{quest.icon}</span>
                    <div>
                      <h5 className="text-white pixel-font text-sm">{quest.title}</h5>
                      <p className="text-gray-300 text-xs">{quest.description}</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleCompleteQuest(quest.id)}
                    className="bg-green-600 hover:bg-green-700 text-white pixel-font text-xs"
                  >
                    Complete
                  </Button>
                </div>
                <Progress value={(quest.progress / quest.maxProgress) * 100} className="h-2" />
                <div className="flex justify-between items-center mt-1">
                  <span className="text-xs text-gray-400 pixel-font">
                    {quest.progress}/{quest.maxProgress}
                  </span>
                  <span className="text-xs text-yellow-400 pixel-font">
                    +{quest.rewards.xp} XP
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Available Quests */}
        {availableQuests.length > 0 && (
          <div>
            <h4 className="text-green-400 pixel-font text-sm mb-2">✅ Available Quests</h4>
            {availableQuests.map((quest) => (
              <motion.div
                key={quest.id}
                className={`p-3 bg-gradient-to-r ${getQuestTypeColor(quest.type)}/20 border border-green-500/40 rounded-lg mb-2 cursor-pointer hover:bg-green-500/10 transition-all`}
                onClick={() => handleStartQuest(quest)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{quest.icon}</span>
                    <div>
                      <h5 className="text-white pixel-font text-sm">{quest.title}</h5>
                      <p className="text-gray-300 text-xs">{quest.description}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="border-green-400/50 text-green-400 text-xs">
                          {getAttributeIcon(quest.requiredAttribute)} {quest.requiredAttribute} {quest.requiredValue}+
                        </Badge>
                        <span className="text-xs text-yellow-400 pixel-font">
                          +{quest.rewards.xp} XP
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    className="bg-green-600 hover:bg-green-700 text-white pixel-font text-xs"
                  >
                    Start
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Locked Quests */}
        {lockedQuests.length > 0 && (
          <div>
            <h4 className="text-gray-400 pixel-font text-sm mb-2">🔒 Locked Quests</h4>
            {lockedQuests.map((quest) => (
              <div
                key={quest.id}
                className="p-3 bg-gray-800/30 border border-gray-600/40 rounded-lg mb-2 opacity-60"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg grayscale">{quest.icon}</span>
                  <div>
                    <h5 className="text-gray-400 pixel-font text-sm">{quest.title}</h5>
                    <p className="text-gray-500 text-xs">{quest.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="border-red-400/50 text-red-400 text-xs">
                        Requires {getAttributeIcon(quest.requiredAttribute)} {quest.requiredAttribute} {quest.requiredValue}
                      </Badge>
                      <span className="text-xs text-gray-500 pixel-font">
                        +{quest.rewards.xp} XP
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Completed Quests */}
        {completedQuests.length > 0 && (
          <div>
            <h4 className="text-blue-400 pixel-font text-sm mb-2">🏆 Completed Quests</h4>
            {completedQuests.map((quest) => (
              <div
                key={quest.id}
                className="p-3 bg-blue-900/20 border border-blue-500/40 rounded-lg mb-2"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{quest.icon}</span>
                  <div>
                    <h5 className="text-blue-300 pixel-font text-sm">{quest.title}</h5>
                    <p className="text-blue-400 text-xs">Completed ✓</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {availableQuests.length === 0 && lockedQuests.length === 0 && activeQuests.length === 0 && completedQuests.length === 0 && (
          <div className="text-center py-6">
            <Trophy className="w-12 h-12 text-gray-500 mx-auto mb-2" />
            <p className="text-gray-400 pixel-font text-sm">No side quests available</p>
            <p className="text-gray-500 text-xs">Level up your attributes to unlock challenges!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}